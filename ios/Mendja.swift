import SwiftUI
import StoreKit
import LocalAuthentication
import UserNotifications

struct JournalEntry: Codable, Identifiable {
    var id = UUID().uuidString
    var date: Date? = Date()
    var text = ""
}

struct Personal: Codable {
    var hearts = Set<String>()
    var note = ""
    var entries: [JournalEntry]?
    var journalEntries: [JournalEntry] {
        // Older installations stored one undated note. Keep it until a successful edit.
        entries ?? (note.isEmpty ? [] : [JournalEntry(id:"legacy",date:nil,text:note)])
    }
    var reminder = false
    var musicMuted: Bool?
    var reminderMinute: Int?
    var skipReminderDay: Int?
    var voice: String { "Shqiponja" }
}

@MainActor final class Library: ObservableObject {
    @Published var personal = Personal() { didSet { if !alreadyStored { _ = save(personal) } } }
    private var alreadyStored = false
    @Published var message = ""
    let all: [Track]
    let topics: [Track]
    var images = [String:UIImage]()
    private let folder = URL.applicationSupportDirectory.appendingPathComponent("Private", isDirectory: true)
    private var file: URL { folder.appendingPathComponent("state.json") }
    private var readable = true

    init() {
        all = (try? JSONDecoder().decode([Track].self, from: Data(contentsOf: content.appendingPathComponent("catalog.json")))) ?? []
        var seen = Set<String>()
        topics = all.filter { seen.insert($0.topic).inserted }
        for (i,t) in topics.enumerated() {
            let extended = i >= 11
            let n = extended ? i-11 : i
            let cols = extended ? 2 : 4
            if let sheet = UIImage(contentsOfFile: content.appendingPathComponent(extended ? "body-mind.png" : "tiles.png").path)?.cgImage {
                let w = sheet.width / cols, h = sheet.height / (extended ? 1 : 3)
                if let tile = sheet.cropping(to: CGRect(x: n%cols*w,y: n/cols*h,width:w,height:h)) {
                    images[t.topic] = UIImage(cgImage: tile)
                }
            }
        }
        images["hero"] = UIImage(contentsOfFile: content.appendingPathComponent("mendja-lake.jpg").path)
        if FileManager.default.fileExists(atPath:file.path) {
            do { personal = try JSONDecoder().decode(Personal.self, from: Data(contentsOf:file)) }
            catch { readable = false; message = "Të dhënat nuk u hapën. Zhblloko telefonin dhe rihap aplikacionin." }
        }
    }
    func storeJournal(_ entries: [JournalEntry]) -> Bool {
        var next = personal
        next.entries = entries
        next.note = ""
        guard save(next) else { return false }
        alreadyStored = true
        defer { alreadyStored = false }
        personal = next
        return true
    }
    private func save(_ value: Personal) -> Bool {
        guard readable else {
            message = "Të dhënat nuk u hapën. Zhblloko telefonin dhe rihap aplikacionin."
            return false
        }
        do {
            var dir = folder
            try FileManager.default.createDirectory(at:dir,withIntermediateDirectories:true)
            var values = URLResourceValues()
            values.isExcludedFromBackup = true
            try dir.setResourceValues(values)
            try JSONEncoder().encode(value).write(to:file,options:[.atomic,.completeFileProtection])
            return true
        } catch { message = "Ruajtja dështoi. Provo përsëri."; return false }
    }
    func dailyTrack(_ date: Date) -> Track? {
        guard !topics.isEmpty else { return nil }
        let cal = Calendar.current
        let day = abs(cal.dateComponents([.day],from:cal.startOfDay(for:Date(timeIntervalSince1970:0)),to:cal.startOfDay(for:date)).day ?? 0)
        let group = topics[day % topics.count]
        let items = all.filter { $0.topic == group.topic }
        return items[(day / topics.count) % items.count]
    }
    func reset() {
        guard !scheduling else { return }
        UNUserNotificationCenter.current().removeAllPendingNotificationRequests()
        UNUserNotificationCenter.current().removeAllDeliveredNotifications()
        readable = true
        personal = Personal()
    }
    @Published private(set) var scheduling = false
    var minute: Int { personal.reminderMinute ?? 19 * 60 }
    func notifications(_ enabled: Bool, minute proposed: Int? = nil, automatic: Bool = false) async {
        guard !scheduling, readable else { return }
        scheduling = true
        defer { scheduling = false }
        let center = UNUserNotificationCenter.current()
        if !enabled {
            personal.reminder = false
            center.removeAllPendingNotificationRequests()
            center.removeAllDeliveredNotifications()
            return
        }
        let time = proposed ?? minute
        do {
            if !automatic {
                guard try await center.requestAuthorization(options:[.alert,.sound]) else {
                    message = "Aktivizo njoftimet për Mendja te cilësimet e telefonit."
                    return
                }
            }
            let permission = await center.notificationSettings()
            guard [.authorized,.provisional,.ephemeral].contains(permission.authorizationStatus) else {
                center.removeAllPendingNotificationRequests()
                personal.reminder = false
                return
            }
            let file = content.appendingPathComponent("motivations.sq.txt")
            let quotes = try String(contentsOf:file,encoding:.utf8).split(whereSeparator:\.isNewline).map(String.init)
            guard quotes.count == 300, Set(quotes).count == 300 else {
                message = "Lista e mesazheve nuk është e plotë."
                return
            }
            let pending = await center.pendingNotificationRequests()
            let existing = Dictionary(uniqueKeysWithValues:pending.map { ($0.identifier,$0) })
            let now = Date()
            let previous = personal.reminder ? minute : nil
            let skip = DailyMessages.skipDay(now:now,minute:time,previous:previous,saved:personal.skipReminderDay)
            let plan = DailyMessages.plan(quotes,now:now,minute:time,skip:skip)
            let ids = Set(plan.map(\.id))
            // Replace old notifications by calendar day, including the legacy repeating reminder.
            let obsolete = existing.keys.filter { ($0 == "daily" || $0.hasPrefix("quote.")) && !ids.contains($0) }
            center.removePendingNotificationRequests(withIdentifiers:Array(obsolete))
            for entry in plan {
                if let old = existing[entry.id],
                   old.content.body == entry.text,
                   let trigger = old.trigger as? UNCalendarNotificationTrigger,
                   trigger.dateComponents == entry.components { continue }
                let body = UNMutableNotificationContent()
                body.title = "Mendja"
                body.body = entry.text
                body.sound = .default
                let trigger = UNCalendarNotificationTrigger(dateMatching:entry.components,repeats:false)
                try await center.add(UNNotificationRequest(identifier:entry.id,content:body,trigger:trigger))
            }
            personal.skipReminderDay = skip
            personal.reminderMinute = time
            personal.reminder = true
        } catch {
            if !personal.reminder { center.removeAllPendingNotificationRequests() }
            message = "Njoftimet nuk u planifikuan plotësisht. Provo përsëri."
        }
    }
}

enum DailyMessages {
    struct Entry {
        let id: String
        let text: String
        let components: DateComponents
    }
    static func skipDay(now:Date,minute:Int,previous:Int?,saved:Int?,zone:TimeZone = .current) -> Int? {
        var calendar = Calendar(identifier:.gregorian)
        calendar.timeZone = zone
        let date = calendar.dateComponents([.year,.month,.day,.hour,.minute],from:now)
        let key = date.year! * 10000 + date.month! * 100 + date.day!
        let current = date.hour! * 60 + date.minute!
        if saved == key || (previous.map { $0 != minute && $0 <= current } ?? false) { return key }
        return nil
    }
    static func plan(_ quotes:[String],now:Date,minute:Int,skip:Int?,zone:TimeZone = .current) -> [Entry] {
        var calendar = Calendar(identifier:.gregorian)
        calendar.timeZone = zone
        let today = calendar.startOfDay(for:now)
        let epoch = calendar.date(from:DateComponents(year:2026,month:1,day:1))!
        let current = calendar.component(.hour,from:now)*60 + calendar.component(.minute,from:now)
        let passed = skipDay(now:now,minute:minute,previous:nil,saved:skip,zone:zone) != nil
        let start = minute <= current || passed ? 1 : 0
        return (start..<(start+60)).compactMap { offset in
            guard let date = calendar.date(byAdding:.day,value:offset,to:today),
                  let fire = calendar.date(bySettingHour:minute/60,minute:minute%60,second:0,of:date,
                    matchingPolicy:.nextTime,repeatedTimePolicy:.first,direction:.forward), fire > now else { return nil }
            let day = calendar.dateComponents([.day],from:epoch,to:date).day!
            let index = ((day % quotes.count) + quotes.count) % quotes.count
            let parts = calendar.dateComponents([.year,.month,.day,.hour,.minute],from:fire)
            return Entry(id:"quote.\(day)",text:quotes[index],components:parts)
        }
    }
}

final class MessagePresenter: NSObject, UNUserNotificationCenterDelegate {
    static let shared = MessagePresenter()
    func userNotificationCenter(_ center:UNUserNotificationCenter,willPresent notification:UNNotification,
                                withCompletionHandler completionHandler:@escaping (UNNotificationPresentationOptions)->Void) {
        completionHandler([.banner,.list,.sound])
    }
}

let navy = Color(red:13/255,green:22/255,blue:38/255)
let accent = Color(red:148/255,green:223/255,blue:214/255)
let muted = Color(red:181/255,green:199/255,blue:217/255)
let panelColor = Color(red:24/255,green:39/255,blue:58/255)
struct MenuBar: View {
    @Binding var tab: Int
    let labels = ["Sot","Favoritet","SOS","Kategoritë","Profili"]
    let icons = ["sun","heart","buoy","compass","profile"]
    var body: some View {
        HStack(spacing:0) {
            ForEach(labels.indices,id:\.self) { i in
                Button { tab = i } label: {
                    VStack(spacing:5) {
                        Image(uiImage:UIImage(contentsOfFile:content.appendingPathComponent("nav-"+icons[i]+".png").path) ?? UIImage())
                            .renderingMode(.template).resizable().frame(width:23,height:23)
                        Text(labels[i]).font(.caption.weight(tab == i ? .bold : .medium))
                            .lineLimit(1).minimumScaleFactor(0.7)
                    }
                    .frame(maxWidth:.infinity,minHeight:72)
                    .contentShape(Rectangle())
                    .overlay(alignment:.top) {
                        if tab == i { Capsule().frame(width:36,height:4) }
                    }
                }
                .buttonStyle(.plain)
                .foregroundStyle(i == 2 ? Color(red:1,green:165/255,blue:128/255) : tab == i ? accent : muted)
                .accessibilityAddTraits(tab == i ? .isSelected : [])
            }
        }.padding(.horizontal,6)
        .background(Color(red:18/255,green:33/255,blue:52/255).ignoresSafeArea(edges:.bottom))
        .overlay(alignment:.top) { Divider() }
    }
}
extension View {
    func panel() -> some View {
        padding().frame(maxWidth:.infinity,alignment:.leading).background(.white.opacity(0.065),in:RoundedRectangle(cornerRadius:20))
    }
}
@main struct Mendja: App {
    @Environment(\.scenePhase) private var phase
    init() { UNUserNotificationCenter.current().delegate = MessagePresenter.shared }
    @StateObject private var library = Library()
    @StateObject private var player = Player()
    @StateObject private var plus = PlusStore()
    var body: some Scene {
        WindowGroup {
            AppEntry().environmentObject(library).environmentObject(player).environmentObject(plus)
                .task { await plus.listen() }
                .preferredColorScheme(.dark).tint(accent)
                .onChange(of:library.personal.musicMuted) { _, muted in
                    player.musicEnabled = muted != true
                }
                .task(id:phase) {
                    player.musicEnabled = library.personal.musicMuted != true
                    player.setForeground(phase == .active)
                    if phase == .active { await plus.refresh() }
                    if phase == .active && library.personal.reminder {
                        await library.notifications(true,automatic:true)
                    }
                }
        }
    }
}
struct Root: View {
    @EnvironmentObject var lib: Library
    @EnvironmentObject var player: Player
    @ViewState private var tab = 0
    @ViewState private var sosID = UUID()
    @ViewState private var categoriesID = UUID()
    private var selection: Binding<Int> {
        Binding(get: { tab }, set: { destination in
            if destination == 0 { homeID = UUID() }
            if destination == 2 { sosID = UUID() }
            if destination == 3 { categoriesID = UUID() }
            tab = destination
        })
    }
    @ViewState private var homeID = UUID()
    var body: some View {
        // Give every navigation stack a viewport ending above the menu.
        VStack(spacing:0) {
            TabView(selection:$tab) {
                HomeStack().id(homeID).toolbar(.hidden,for:.tabBar).tag(0)
                NavigationStack { Tracks(title:"Favoritet",rows:lib.all.filter{lib.personal.hearts.contains($0.id)}) }.toolbar(.hidden,for:.tabBar).tag(1)
                NavigationStack { Tracks(title:"SOS",rows:lib.all.filter{$0.topic == "panika"},urgent:true) }.id(sosID).toolbar(.hidden,for:.tabBar).tag(2)
                NavigationStack { CollectionView(title:"Kategoritë") }.id(categoriesID).toolbar(.hidden,for:.tabBar).tag(3)
                NavigationStack { Profile() }.toolbar(.hidden,for:.tabBar).tag(4)
            }
            .frame(maxWidth:.infinity,maxHeight:.infinity)
            .clipped()

            if let t = player.track {
                MiniPlayer(track:t).id(t.id)
            }
            MenuBar(tab:selection)
                .fixedSize(horizontal:false,vertical:true)
        }
        .alert("Mendja",isPresented:Binding(get:{player.error || !lib.message.isEmpty},set:{_ in player.error = false; lib.message = ""})) {
            Button("Mbyll") {}
        } message: { Text(player.error ? "Audioja nuk u hap." : lib.message) }
    }
}

// Keep mood selections in memory only. Match the web categories and ordering.
enum Feeling: String, CaseIterable {
    case anxiety = "Ankth", thoughts = "Mendime të shumta", sad = "Trishtim"
    case stress = "Stres", body = "Shqetësime fizike", tired = "Lodhje"
    case panic = "Panik", unsure = "Nuk e di"
    var topics: [String] {
        switch self {
        case .anxiety: return ["ankthi","frymemarrja"]
        case .thoughts: return ["mendimet","meditimi"]
        case .sad: return ["ndjenjat","pohime"]
        case .stress: return ["stresi","sistemi-nervor"]
        case .body: return ["simptomat","sistemi-nervor"]
        case .tired: return ["gjumi","udhezuara"]
        case .panic: return ["panika","frymemarrja"]
        case .unsure: return []
        }
    }
}

enum MoodPicks {
    static let bases = [
        ["ndjenjat","frymemarrja","udhezuara","sistemi-nervor","pohime"],
        ["ankthi","stresi","mendimet"],
        ["meditimi","sistemi-nervor","ditari"],
        ["pohime","meditimi","ditari"],
        ["pohime","ditari","udhezuara"]
    ]
    static func select(_ tracks: [Track], mood: Int, feeling: Feeling?, voice: String,
                       hearts: Set<String>, date: Date, daily: String?) -> [Track] {
        let specific = feeling?.topics ?? []
        let cal = Calendar(identifier:.gregorian)
        let anchor = cal.date(from:DateComponents(year:2026,month:12,day:14))!
        let day = cal.dateComponents([.day],from:anchor,to:cal.startOfDay(for:date)).day ?? 0
        let hour = cal.component(.hour,from:date)
        let night = hour >= 19 || hour < 5
        let morning = hour >= 5 && hour < 12
        let timed = night ? ["gjumi","udhezuara","frymemarrja"] : morning ? ["pohime","meditimi"] : []
        let base = bases[mood]
        let preferred = Set(tracks.filter { hearts.contains($0.id) }.map(\.topic))
        var order = [String:Int]()
        var best = [String:(item:Track, score:Int)]()
        let recorded = Set(tracks.filter { !$0.audio.isEmpty }.map(\.topic))
        let voiced = Set(tracks.filter { $0.audio[voice] != nil }.map(\.topic))
        for t in tracks {
            let topic = t.topic
            if order[topic] == nil { order[topic] = order.count }
            let match = specific.firstIndex(of:topic)
            if match == nil {
                if ["panika","simptomat"].contains(topic) { continue }
                if !base.contains(topic) && !timed.contains(topic) &&
                    !["meditimi","frymemarrja","udhezuara","pohime"].contains(topic) { continue }
            }
            // Prefer a local recording. Keep a relevant text when a topic has none.
            var score = match == 0 ? 100 : match == 1 ? 65 : 0
            if base.contains(topic) { score += 30 }
            if timed.contains(topic) { score += night && topic == "gjumi" ? 26 : 5 }
            if preferred.contains(topic) { score += 8 }
            if hearts.contains(t.id) { score += 5 }
            let title = t.title.lowercased()
            if morning && (title.contains("mëngjes") || title.contains("fillim")) { score += 3 }
            if night && (title.contains("gjum") || title.contains("mbrëmje") || title.contains("natën")) { score += 3 }
            score += (day * 7 + (order[topic] ?? 0) * 5) % 17
            score = score * 3 + (day + (Int(t.num) ?? 0) * 3) % 10
            if recorded.contains(topic) && t.audio.isEmpty { continue }
            if voiced.contains(topic) && t.audio[voice] == nil { continue }
            if t.audio.isEmpty { score -= 9 }
            if daily == t.id { score -= 60 }
            if score > (best[topic]?.score ?? Int.min) { best[topic] = (t,score) }
        }
        let ranked = best.values.sorted {
            $0.score == $1.score ? $0.item.id < $1.item.id : $0.score > $1.score
        }.map(\.item)
        if !specific.isEmpty { return specific.compactMap { best[$0]?.item } }
        guard let first = ranked.first(where:{ base.contains($0.topic) }) ?? ranked.first else { return [] }
        return [first] + ranked.filter { $0.topic != first.topic }.prefix(1)
    }
}

struct PillLayout: Layout {
    func positions(_ width: CGFloat, _ views: Subviews) -> ([CGRect],CGFloat) {
        var x: CGFloat = 0, y: CGFloat = 0, bottom: CGFloat = 0
        var rects = [CGRect]()
        for view in views {
            let size = view.sizeThatFits(ProposedViewSize(width:width,height:nil))
            if x > 0 && x + size.width > width { x = 0; y = bottom + 8 }
            let box = CGRect(origin:CGPoint(x:x,y:y),size:size)
            rects.append(box)
            bottom = max(bottom,box.maxY)
            x = box.maxX + 8
        }
        return (rects,bottom)
    }
    func sizeThatFits(proposal:ProposedViewSize,subviews:Subviews,cache:inout ()) -> CGSize {
        let width = proposal.width ?? 320
        return CGSize(width:width,height:positions(width,subviews).1)
    }
    func placeSubviews(in bounds:CGRect,proposal:ProposedViewSize,subviews:Subviews,cache:inout ()) {
        for (view,box) in zip(subviews,positions(bounds.width,subviews).0) {
            view.place(at:CGPoint(x:bounds.minX+box.minX,y:bounds.minY+box.minY),anchor:.topLeading,proposal:ProposedViewSize(box.size))
        }
    }
}

struct FeelingPanel: View {
    @EnvironmentObject var lib: Library
    let mood: Int
    @ViewState private var feeling: Feeling?
    var body: some View {
        VStack(alignment:.leading,spacing:14) {
            Text("Çfarë po ndien më shumë tani?").font(.headline)
            Text("Nëse dëshiron, zgjidh një përgjigje.").font(.subheadline).foregroundStyle(muted)
            PillLayout {
                ForEach(Feeling.allCases,id:\.self) { choice in
                    let selected = choice == feeling
                    Button { feeling = selected ? nil : choice } label: {
                        Text(choice.rawValue).font(.subheadline.weight(.semibold))
                            .fixedSize(horizontal:false,vertical:true)
                            .padding(.horizontal,14).frame(minHeight:44)
                            .foregroundStyle(selected ? navy : muted)
                            .background(selected ? accent : panelColor,in:Capsule())
                            .overlay(Capsule().stroke(muted.opacity(0.23)))
                    }.buttonStyle(.plain).accessibilityAddTraits(selected ? .isSelected : [])
                }
            }
            Divider()
            if feeling == .panic {
                NavigationLink { Tracks(title:"SOS",rows:lib.all.filter{$0.topic == "panika"},urgent:true) } label: {
                    Label("SOS · Mbështetje tani",systemImage:"lifepreserver").font(.headline)
                }
            }
            if feeling == .body { Safety() }
            Text("SUGJERIME PËR TY").font(.caption.bold()).tracking(1.6).foregroundStyle(muted)
            TimelineView(.everyMinute) { clock in
                let picks = MoodPicks.select(lib.all,mood:mood,feeling:feeling,voice:lib.personal.voice,
                    hearts:lib.personal.hearts,date:clock.date,daily:lib.dailyTrack(clock.date)?.id)
                VStack(spacing:10) {
                    ForEach(picks) { item in
                        SuggestionCard(item:item,featured:item.id == picks.first?.id)
                    }
                }
            }
        }.panel()
    }
}
private struct TrackControl: View {
    @EnvironmentObject private var player: Player
    @EnvironmentObject private var lib: Library
    let item: Track
    var compact = true

    var body: some View {
        if let voice = item.audio[lib.personal.voice] == nil ? item.audio.keys.sorted().first : lib.personal.voice {
            let current = player.track?.id == item.id
            let playing = current && player.playing
            let action = playing ? "Pauzë" : current ? "Vazhdo" : "Luaj"
            Button {
                if playing { player.pause() }
                else if current { player.resume() }
                else { player.start(item,voice:voice) }
            } label: {
                HStack(spacing:8) {
                    Image(systemName:playing ? "pause.fill" : "play.fill")
                    if !compact { Text(action) }
                }.font(.headline).foregroundStyle(navy)
                    .frame(minWidth:48,maxWidth:compact ? 48 : .infinity,minHeight:48)
                    .background(accent,in:Capsule())
            }.buttonStyle(.plain).accessibilityLabel(action + " · " + item.title)
        }
    }
}

struct SuggestionCard: View {
    let item: Track
    let featured: Bool
    var body: some View {
        HStack(spacing:12) {
            NavigationLink { Detail(item:item) } label: {
                VStack(alignment:.leading,spacing:7) {
                    Text(item.tag).font(.caption2.bold()).tracking(1.3).foregroundStyle(accent)
                    Text(item.title).font(.headline).fixedSize(horizontal:false,vertical:true)
                    let duration = String(format:"≈ %d:%02d",item.seconds/60,item.seconds%60)
                    Label(item.audio.isEmpty ? "Lexo tekstin" : "Audio · " + duration,
                          systemImage:item.audio.isEmpty ? "book" : "headphones")
                        .font(.subheadline).foregroundStyle(.white.opacity(0.86))
                }.frame(maxWidth:.infinity,alignment:.leading).contentShape(Rectangle())
            }.buttonStyle(.plain)
            TrackControl(item:item)
        }.padding(16).foregroundStyle(.white)
            .background(LinearGradient(colors:featured ? [Color(red:0.18,green:0.27,blue:0.51),Color(red:0.06,green:0.32,blue:0.35)] : [panelColor,navy],startPoint:.leading,endPoint:.trailing),in:RoundedRectangle(cornerRadius:18))
            .overlay(RoundedRectangle(cornerRadius:18).stroke(muted.opacity(0.22)).allowsHitTesting(false))
    }
}

private struct MoodFace: View {
    let index: Int
    let selected: Bool
    var body: some View {
        Canvas { context, size in
            context.scaleBy(x:size.width/100, y:size.height/100)
            let ink = GraphicsContext.Shading.color(Color(red:0.02,green:0.11,blue:0.22))
            let stroke = StrokeStyle(lineWidth:index == 2 ? 6 : 4.5,lineCap:.round,lineJoin:.round)
            if selected {
                let water = GraphicsContext.Shading.color(Color(red:0.15,green:0.99,blue:0.94))
                context.stroke(Path(ellipseIn:CGRect(x:5,y:82,width:90,height:16)),with:water,lineWidth:3)
                context.stroke(Path(ellipseIn:CGRect(x:15,y:84,width:70,height:10)),with:water,lineWidth:2)
            }
            var drop = Path()
            drop.move(to:CGPoint(x:50,y:19))
            drop.addCurve(to:CGPoint(x:16,y:61),control1:CGPoint(x:45,y:31),control2:CGPoint(x:16,y:35))
            drop.addCurve(to:CGPoint(x:84,y:61),control1:CGPoint(x:16,y:103),control2:CGPoint(x:84,y:103))
            drop.addCurve(to:CGPoint(x:50,y:19),control1:CGPoint(x:84,y:35),control2:CGPoint(x:55,y:31))
            context.fill(drop,with:.radialGradient(Gradient(colors:[
                Color(red:1,green:0.96,blue:0.58), Color(red:0.58,green:1,blue:0.82),
                Color(red:0.08,green:0.88,blue:0.74), Color(red:0,green:0.55,blue:0.58)
            ]),center:CGPoint(x:36,y:34),startRadius:0,endRadius:60))
            var leaves = Path()
            leaves.move(to:CGPoint(x:50,y:25))
            leaves.addCurve(to:CGPoint(x:20,y:2),control1:CGPoint(x:47,y:17),control2:CGPoint(x:25,y:27))
            leaves.addCurve(to:CGPoint(x:50,y:17),control1:CGPoint(x:38,y:0),control2:CGPoint(x:47,y:5))
            leaves.addCurve(to:CGPoint(x:80,y:2),control1:CGPoint(x:53,y:5),control2:CGPoint(x:62,y:0))
            leaves.addCurve(to:CGPoint(x:50,y:25),control1:CGPoint(x:75,y:27),control2:CGPoint(x:53,y:17))
            context.fill(leaves,with:.linearGradient(Gradient(colors:[
                Color(red:1,green:0.96,blue:0.47), Color(red:0.70,green:0.93,blue:0.16),
                Color(red:0.25,green:0.72,blue:0.21)
            ]),startPoint:CGPoint(x:46,y:1),endPoint:CGPoint(x:50,y:24)))
            var eyes = Path()
            for side: CGFloat in [-1,1] {
                func point(_ x: CGFloat,_ y: CGFloat) -> CGPoint { CGPoint(x:50+side*x,y:y) }
                switch index {
                case 0:
                    eyes.move(to:point(23,50))
                    eyes.addLine(to:point(11,56))
                    eyes.addLine(to:point(23,62))
                case 2:
                    eyes.move(to:point(17,53))
                    eyes.addLine(to:point(17,58))
                case 4:
                    eyes.move(to:point(24,57))
                    eyes.addQuadCurve(to:point(10,57),control:point(17,44))
                default:
                    eyes.move(to:point(25,54))
                    eyes.addQuadCurve(to:point(10,index == 1 ? 55 : 54),control:point(18,63))
                }
            }
            context.stroke(eyes,with:ink,style:stroke)
            var mouth = Path()
            if index == 0 || index == 4 {
                let sad = index == 0
                let y: CGFloat = sad ? 76 : 65
                let curve: CGFloat = sad ? 60 : 83
                mouth.move(to:CGPoint(x:39,y:y))
                mouth.addCurve(to:CGPoint(x:61,y:y),control1:CGPoint(x:39,y:curve),control2:CGPoint(x:61,y:curve))
                mouth.addQuadCurve(to:CGPoint(x:39,y:y),control:CGPoint(x:50,y:sad ? 72 : 65))
                context.fill(mouth,with:ink)
                if sad {
                    var tear = Path()
                    tear.move(to:CGPoint(x:69,y:64))
                    tear.addCurve(to:CGPoint(x:69,y:64),control1:CGPoint(x:54,y:82),control2:CGPoint(x:84,y:82))
                    context.fill(tear,with:.color(.white))
                }
            } else {
                let y: CGFloat = index == 1 ? 73 : (index == 2 ? 69 : 66)
                let curve: CGFloat = index == 1 ? 63 : (index == 2 ? 69 : 76)
                mouth.move(to:CGPoint(x:42,y:y))
                mouth.addQuadCurve(to:CGPoint(x:58,y:y),control:CGPoint(x:50,y:curve))
                context.stroke(mouth,with:ink,style:stroke)
            }
        }.frame(width:38,height:38).accessibilityHidden(true)
    }
}

private enum ListeningRoute: Hashable {
    case category(String)
    case audio(String)
}

private struct HomeStack: View {
    @EnvironmentObject private var lib: Library
    @ViewState private var path: [ListeningRoute] = []

    var body: some View {
        NavigationStack(path:$path) {
            Today { item in
                path = [.category(item.topic), .audio(item.id)]
            }
            .navigationDestination(for:ListeningRoute.self) { route in
                switch route {
                case .category(let topic):
                    let rows = lib.all.filter { $0.topic == topic }
                    Tracks(title:rows.first?.tag.capitalized ?? "Kategoritë",rows:rows,journalLink:topic == "ditari")
                case .audio(let id):
                    if let item = lib.all.first(where:{ $0.id == id }) {
                        Detail(item:item,autoplay:true)
                    }
                }
            }
        }
    }
}

struct Today: View {
    let openPick: (Track) -> Void
    @EnvironmentObject var lib: Library
    @ViewState private var mood: Int?
    let names = ["Shumë keq","Keq","Në mes","Mirë","Shumë mirë"]
    var body: some View {
        GeometryReader { screen in
            ScrollView {
                VStack(alignment:.leading,spacing:0) {
                    TimelineView(.everyMinute) { clock in
                        if let item = lib.dailyTrack(clock.date) {
                            LakeGreeting(item:item,date:clock.date,width:screen.size.width)
                        } else { Text("Përmbajtja mungon.") }
                    }
                    VStack(alignment:.leading,spacing:22) {
                        VStack(alignment:.leading,spacing:16) {
                            Text("Si ndihesh tani?").font(.title3.bold())
                            HStack(alignment:.top,spacing:3) {
                                ForEach(0..<5,id:\.self) { i in
                                    Button { mood = mood == i ? nil : i } label: {
                                        VStack { MoodFace(index:i,selected:mood == i); Text(names[i]).font(.caption2) }.frame(maxWidth:.infinity,minHeight:55)
                                    }.foregroundStyle(mood == i ? Color.mint : Color.white).accessibilityAddTraits(mood == i ? .isSelected : [])
                                }
                            }
                        }.panel()
                        if let mood { FeelingPanel(mood:mood).id(mood) }
                        ListeningShelf(openPick:openPick)
                        DailyShelf()
                        Safety(onHome:true)
                    }.padding(.horizontal).padding(.bottom)
                }
            }
        }.background(navy).navigationTitle("Mendja").toolbar(.hidden,for:.navigationBar)
    }
}
private struct LakeGreeting: View {
    @EnvironmentObject private var lib: Library
    let item: Track
    let date: Date
    let width: CGFloat

    private var greeting: String {
        let hour = Calendar.current.component(.hour,from:date)
        return hour < 12 ? "Mirëmëngjes!" : (hour < 18 ? "Mirëdita!" : "Mirëmbrëma!")
    }

    var body: some View {
        let size = min(width,560)
        let artHeight = min(width,640)
        VStack(alignment:.leading,spacing:0) {
            VStack(alignment:.leading,spacing:0) {
                HStack(spacing:8) {
                    HStack(spacing:1) {
                        ForEach(0..<2,id:\.self) { side in
                            Ellipse().fill(LinearGradient(colors:[.mint,accent],startPoint:.top,endPoint:.bottom))
                                .frame(width:9,height:18).rotationEffect(.degrees(side == 0 ? -45 : 45))
                                .frame(width:14)
                        }
                    }.accessibilityHidden(true)
                    Text("Mendja")
                }.font(.title3.bold())
                Text(date.formatted(.dateTime.locale(Locale(identifier:"sq")).weekday(.wide).day().month(.wide)))
                    .font(.subheadline.bold()).textCase(.uppercase).padding(.top,30)
                Text(greeting).font(.system(size:min(46,size * 0.105),weight:.bold))
                    .lineLimit(1).minimumScaleFactor(0.65)
                    .frame(width:size * 0.64,alignment:.leading).padding(.top,6)
            }.padding(.top,14).frame(minHeight:artHeight * 0.62,alignment:.topLeading)
            Text(item.quote).font(.headline).lineSpacing(2)
                .frame(maxWidth:size * 0.76,alignment:.leading).fixedSize(horizontal:false,vertical:true)
            Text(item.tag).font(.subheadline.bold()).foregroundStyle(accent).padding(.top,14)
            NavigationLink { Detail(item:item,autoplay:!item.audio.isEmpty) } label: {
                Label(item.title,systemImage:item.audio.isEmpty ? "book.fill" : "play.fill")
                    .font(.headline).multilineTextAlignment(.leading).fixedSize(horizontal:false,vertical:true)
                    .padding(.horizontal,18).padding(.vertical,9).frame(minHeight:44)
                    .foregroundStyle(navy).background(accent,in:Capsule())
            }.buttonStyle(.plain).padding(.top,7)
        }.foregroundStyle(.white).padding(.horizontal,24).padding(.bottom,24)
            .frame(width:width,alignment:.leading).frame(minHeight:artHeight,alignment:.topLeading)
            .background(alignment:.topTrailing) {
                Image(uiImage:lib.images["hero"] ?? UIImage()).resizable().scaledToFit()
                    .frame(width:artHeight,height:artHeight,alignment:.topTrailing)
                    .overlay(LinearGradient(stops:[
                        .init(color:.clear,location:0.52),.init(color:navy.opacity(0.55),location:0.72),
                        .init(color:navy,location:1)
                    ],startPoint:.top,endPoint:.bottom))
            }

    }
}

private struct SOSHelp: View {
    @ViewState private var showNotice = false
    @ViewState private var presented = false

    var body: some View {
        Safety()
        .onAppear {
            if !presented { presented = true; showNotice = true }
        }
        .alert("SOS · 112",isPresented:$showNotice) {
            Button("OK",role:.cancel) {}
        } message: {
            Text("Nëse ti ose dikush tjetër është në rrezik të menjëhershëm, kërko ndihmë tani. Në Kosovë, në Shqipëri dhe në BE telefono 112. Në vende të tjera telefono numrin lokal të urgjencës.")
        }
    }
}

struct PsychologistSearch: View {
    @Environment(\.openURL) private var openURL
    @ViewState private var city = ""
    @ViewState private var failed = false
    private var query: String { city.trimmingCharacters(in:.whitespacesAndNewlines) }

    private func search() {
        guard !query.isEmpty, query.count <= 100 else { return }
        var url = URLComponents(string:"https://www.google.com/maps/search/")
        url?.queryItems = [URLQueryItem(name:"api",value:"1"),URLQueryItem(name:"query",value:"Psikolog " + query)]
        guard let destination = url?.url else { failed = true; return }
        openURL(destination) { accepted in failed = !accepted }
    }

    var body: some View {
        ScrollView {
            VStack(alignment:.leading,spacing:16) {
                Text("Për mbështetje jashtë urgjencave").font(.headline)
                Text("Qyteti").font(.subheadline.bold())
                TextField("P.sh. Prishtinë ose Tiranë",text:$city)
                    .textContentType(.addressCity).autocorrectionDisabled()
                    .padding().background(panelColor,in:RoundedRectangle(cornerRadius:14))
                    .accessibilityLabel("Qyteti").submitLabel(.search).onSubmit { search() }
                if query.count > 100 { Text("Shkruaj deri në 100 karaktere.").font(.footnote) }
                Text("Kur hap Google Maps, Google merr emrin e qytetit dhe fjalën “Psikolog”. Mendja nuk kërkon vendndodhjen tënde.").font(.footnote).foregroundStyle(muted)
                Button(action:search) {
                    Label("Hap Google Maps",systemImage:"arrow.up.right.square")
                        .font(.headline).frame(maxWidth:.infinity,minHeight:48)
                }.buttonStyle(.borderedProminent).tint(accent).foregroundStyle(navy)
                    .disabled(query.isEmpty || query.count > 100)
                if failed { Text("Google Maps nuk u hap. Kërko “Psikolog” dhe emrin e qytetit në shfletues.") }
                Text("Mendja nuk i verifikon rezultatet. Kontrollo kualifikimet dhe licencën e psikologut para se të caktosh një takim.").font(.subheadline).foregroundStyle(muted)
                Safety(showSearch:false)
            }.padding()
        }.background(navy).navigationTitle("Gjej një psikolog").navigationBarTitleDisplayMode(.inline)
    }
}

struct SafetyDetails: View {
    var body: some View {
        VStack(alignment:.leading,spacing:4) {
            Text("Në Kosovë, në Shqipëri dhe në BE telefono 112 në rast urgjence.")
            Text("Ambulanca në Kosovë · 194 nga celulari ose 94 nga telefoni fiks.")
            Text("Ambulanca në Shqipëri · 127")
            Text("Mendja nuk zëvendëson kujdesin mjekësor. Nëse je në rrezik ose ke simptoma të reja e të rënda, kërko menjëherë ndihmë urgjente.").foregroundStyle(.secondary)
        }.font(.footnote).fixedSize(horizontal:false,vertical:true)
    }
}

struct Safety: View {
    var showSearch = true
    var onHome = false
    @ViewState private var expanded = false

    var body: some View {
        VStack(alignment:.leading,spacing:4) {
            HStack {
                Text("Në rast urgjence").font(.subheadline.bold())
                Spacer()
                Button { expanded.toggle() } label: {
                    Label(expanded ? "Mbyll" : "Më shumë",systemImage:expanded ? "chevron.up" : "info.circle")
                        .font(.footnote).foregroundStyle(accent).frame(minHeight:36)
                }
            }
            ViewThatFits(in:.horizontal) {
                HStack(spacing:8) { actions }.fixedSize(horizontal:true,vertical:false)
                VStack(spacing:6) { actions }
            }
            if onHome {
                Text("Mendja nuk zëvendëson ndihmën e një psikologu. Në rast urgjence, telefono menjëherë 112 në Kosovë, në Shqipëri ose në BE.").foregroundStyle(muted).padding(.top,4)
            }
            if expanded {
                SafetyDetails()
            }
        }.font(.footnote).padding(.horizontal,12).padding(.bottom,10).padding(.top,3)
            .background(.white.opacity(0.065),in:RoundedRectangle(cornerRadius:16))
    }

    @ViewBuilder private var actions: some View {
        Link(destination:URL(string:"tel:112")!) {
            Label("112",systemImage:"phone.fill").font(.headline)
                .padding(.horizontal,16).frame(minHeight:44)
                .foregroundStyle(navy).background(Color(red:1,green:0.68,blue:0.54),in:Capsule())
        }.accessibilityLabel("Telefono 112")
        if showSearch {
            NavigationLink { PsychologistSearch() } label: {
                Label("Gjej një psikolog",systemImage:"map.fill").font(.subheadline.bold())
                    .padding(.horizontal,12).frame(minHeight:44)
                    .foregroundStyle(accent).background(accent.opacity(0.12),in:Capsule())
            }.buttonStyle(.plain)
        }
    }
}
struct CollectionView: View {
    @EnvironmentObject var lib: Library
    let title: String
    var body: some View {
        ScrollView {
            LazyVGrid(columns:[GridItem(.adaptive(minimum:105),spacing:10)],spacing:12) {
                NavigationLink { NatureSounds() } label: {
                    VStack {
                        NatureTile(index:5).clipShape(RoundedRectangle(cornerRadius:18))
                        Text("Tingujt e natyrës").font(.subheadline.bold()).foregroundStyle(.white).frame(minHeight:46)
                    }
                }
                ForEach(lib.topics) { t in
                    NavigationLink { Tracks(title:t.tag.capitalized,rows:lib.all.filter{$0.topic == t.topic},journalLink:t.topic == "ditari") } label: {
                        VStack {
                            Image(uiImage:lib.images[t.topic] ?? UIImage()).resizable().aspectRatio(1,contentMode:.fit).clipShape(RoundedRectangle(cornerRadius:18))
                            Text(t.tag.capitalized).font(.subheadline.bold()).foregroundStyle(.white).frame(minHeight:46)
                        }
                    }
                }
            }.padding()
            NavigationLink("Të gjitha materialet") { Tracks(title:"Kërko",rows:lib.all) }.padding()
        }.background(navy).navigationTitle(title)
    }
}
struct Tracks: View {
    @EnvironmentObject var lib: Library
    @EnvironmentObject var player: Player
    let title: String
    let rows: [Track]
    var urgent = false
    var journalLink = false
    @ViewState private var search = ""
    @ViewState private var audioOnly = false
    var body: some View {
        ScrollView {
          VStack(spacing:14) {
            if rows.first?.topic == "frymemarrja" && title != "Favoritet" {
                NavigationLink { Quiet() } label: { Label("Qetësi · Ushtrime të frymëmarrjes",systemImage:"wind").panel() }
            }
            if urgent { SOSHelp() }
            if rows.contains(where:{ !$0.audio.isEmpty }) { Toggle("Vetëm me audio",isOn:$audioOnly) }
            let matches = rows.filter{ (!audioOnly || !$0.audio.isEmpty) && (search.isEmpty || $0.title.localizedStandardContains(search)) }
            if matches.isEmpty { Text("Nuk ka materiale këtu.") }
            LazyVStack(spacing:0) {
                ForEach(Array(matches.enumerated()),id:\.element.id) { index,t in
                    TrackRow(t:t)
                        .background(index.isMultiple(of:2) ? panelColor : Color(red:32/255,green:51/255,blue:74/255))
                }
            }.clipShape(RoundedRectangle(cornerRadius:22))
          }.padding(.horizontal,16).padding(.bottom,24)
        }.searchable(text:$search,prompt:"Kërko").navigationTitle(title).navigationBarTitleDisplayMode(.inline).scrollContentBackground(.hidden).background(navy)
        .toolbar {
            if journalLink {
                ToolbarItem(placement:.topBarTrailing) {
                    NavigationLink { Journal() } label: {
                        HStack(spacing:4) {
                            Image(systemName:"square.and.pencil")
                            Text("Shkruaj").font(.subheadline.bold())
                        }.foregroundStyle(accent)
                    }.accessibilityLabel("Shkruaj në ditarin privat")
                }
            }
        }
    }
}
struct TrackRow: View {
    let t: Track
    @EnvironmentObject var lib: Library
    @EnvironmentObject var player: Player
    var voice: String? { t.audio[lib.personal.voice] == nil ? t.audio.keys.sorted().first : lib.personal.voice }
    var body: some View {
        HStack(spacing:10) {
            NavigationLink { Detail(item:t) } label: {
                HStack(spacing:12) {
                    Image(uiImage:UIImage(contentsOfFile:content.appendingPathComponent(t.cover).path) ?? UIImage())
                        .resizable().aspectRatio(1,contentMode:.fit)
                        .frame(minWidth:68,idealWidth:94,maxWidth:108)
                        .overlay(alignment:.bottom) {
                            LinearGradient(colors:[.clear,navy.opacity(0.92)],startPoint:.top,endPoint:.bottom)
                                .frame(height:48).overlay(alignment:.bottom) {
                                    Text(t.num).font(.caption2.bold()).tracking(1).padding(.bottom,8)
                                }
                        }.clipShape(RoundedRectangle(cornerRadius:14)).accessibilityHidden(true)
                    VStack(alignment:.leading,spacing:10) {
                        Text(t.title).font(.headline).fixedSize(horizontal:false,vertical:true)
                        Text((voice == nil ? "Tekst · " : "Audio ")+t.num+" · ≈ "+String(format:"%d:%02d",t.seconds/60,t.seconds%60))
                            .font(.caption.weight(.medium)).foregroundStyle(muted)
                    }.frame(maxWidth:.infinity,alignment:.leading)
                }.contentShape(Rectangle())
            }.buttonStyle(.plain)
            VStack(spacing:4) {
                let liked = lib.personal.hearts.contains(t.id)
                Button {
                    if liked { lib.personal.hearts.remove(t.id) } else { lib.personal.hearts.insert(t.id) }
                } label: {
                    Image(systemName:liked ? "heart.fill":"heart").foregroundStyle(liked ? Color.pink : muted)
                        .frame(width:44,height:44).contentShape(Rectangle())
                }.accessibilityLabel((liked ? "Hiq nga të preferuarat ":"Ruaj ")+t.title)
                TrackControl(item:t)
            }
        }.padding(10).overlay(alignment:.bottom) { Divider() }
    }
}
struct Detail: View {
    let item: Track
    var autoplay = false
    @ViewState private var didAutoplay = false
    @EnvironmentObject var lib: Library
    @EnvironmentObject var player: Player
    var body: some View {
        ScrollView {
            VStack(alignment:.leading,spacing:20) {
                Text(item.title).font(.title.bold())
                TrackControl(item:item,compact:false)
                MusicToggle()
                if item.audio.isEmpty { Label("Tekst · ≈ "+String(format:"%d:%02d",item.seconds/60,item.seconds%60),systemImage:"book").foregroundStyle(.secondary) }
                if ["panika","simptomat","sistemi-nervor"].contains(item.topic) { Safety() }
                Text(item.parts.joined(separator:"\n\n")).lineSpacing(6)
                    .fixedSize(horizontal:false,vertical:true)
            }.padding(.horizontal,16).padding(.top,16).padding(.bottom,24)
        }.background(navy).navigationTitle(item.tag).navigationBarTitleDisplayMode(.inline)
        .onAppear {
            guard autoplay, !didAutoplay else { return }
            didAutoplay = true
            if player.track?.id == item.id {
                if !player.playing { player.resume() }
            } else if let voice = item.audio[lib.personal.voice] == nil ? item.audio.keys.sorted().first : lib.personal.voice {
                player.start(item,voice:voice)
            }
        }.toolbar {
            let liked = lib.personal.hearts.contains(item.id)
            Button(liked ? "Hiq nga të preferuarat":"Ruaj",systemImage:liked ? "heart.fill":"heart") {
                if liked { lib.personal.hearts.remove(item.id) } else { lib.personal.hearts.insert(item.id) }
            }
        }
    }
}

typealias ViewState<Value> = SwiftUI.State<Value>

@MainActor final class PlusStore: ObservableObject {
    static let ids = ["com.feridtola.mendja.monthly","com.feridtola.mendja.yearly"]
    @Published private(set) var active = false
    @Published var products: [Product] = []
    @Published var status = ""
    @Published var busy = false

    func refresh() async {
        for await result in StoreKit.Transaction.currentEntitlements {
            if case .verified(let t) = result, Self.ids.contains(t.productID),
               t.revocationDate == nil, !t.isUpgraded {
                active = true
                return
            }
        }
        if !Task.isCancelled { active = false }
    }
    func listen() async {
        for await result in StoreKit.Transaction.updates {
            if case .verified(let t) = result, Self.ids.contains(t.productID) {
                await refresh()
                await t.finish()
            }
        }
    }
    func load() async {
        busy = true
        defer { busy = false }
        let list = (try? await Product.products(for:Self.ids)) ?? []
        products = Self.ids.compactMap { id in list.first { $0.id == id && $0.type == .autoRenewable } }
        status = products.isEmpty ? "Abonimet nuk janë të disponueshme tani." : ""
    }
    func order(_ product:Product?) async {
        guard !busy else { return }
        busy = true
        defer { busy = false }
        status = ""
        do {
            if let product {
                switch try await product.purchase() {
                case .success(.verified(let t)) where t.productID == product.id:
                    await refresh()
                    await t.finish()
                case .pending: status = "Blerja është në pritje."
                case .userCancelled: return
                default: status = "Blerja nuk u verifikua."
                }
            } else {
                try await AppStore.sync()
                await refresh()
                if !active { status = "Nuk u gjet abonim aktiv." }
            }
        } catch { status = "Provo përsëri më vonë." }
    }
}

struct PlusOffer: View {
    @EnvironmentObject var plus: PlusStore
    @Environment(\.dismiss) var dismiss
    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing:18) {
                    Image(systemName:"sparkles").font(.largeTitle).foregroundStyle(accent)
                    Text("Frymëzim ditor").font(.title.bold())
                    Text("Lexo çdo ditë një tekst të shkurtër që të jep zemër. Zgjidh një abonim për të hapur të gjitha kartat.")
                    ForEach(plus.products,id:\.id) { product in
                        Button { Task { await plus.order(product) } } label: {
                            HStack {
                                Text(product.id == PlusStore.ids.first ? "Çdo muaj" : "Çdo vit")
                                Spacer()
                                Text(product.displayPrice).bold()
                            }.padding(8)
                        }.buttonStyle(.borderedProminent).disabled(plus.busy)
                    }
                    if plus.busy { ProgressView() }
                    if !plus.status.isEmpty { Text(plus.status).foregroundStyle(.secondary) }
                    Button("Rikthe blerjet") { Task { await plus.order(nil) } }.disabled(plus.busy)
                    Text("Abonimi rinovohet automatikisht derisa ta anulosh te abonimet e Apple.").font(.footnote)
                    DisclosureGroup("Privatësia") { Text("Apple përpunon pagesën. Mendja verifikon abonimin në pajisje. Ditari dhe të preferuarat mbeten në pajisje.").font(.footnote) }
                    Link("Kushtet e përdorimit",destination:URL(string:"https://www.apple.com/legal/internet-services/itunes/dev/stdeula/")!)
                }.multilineTextAlignment(.center).padding(24)
            }.background(navy).navigationTitle("Mendja Plus").navigationBarTitleDisplayMode(.inline)
            .toolbar { Button("Mbyll") { dismiss() } }
        }.task { await plus.load() }.onChange(of:plus.active) { _, active in if active { dismiss() } }
    }
}

private struct NatureData: Decodable {
    let freePreview:Bool
    let sounds:[String]
    let days:[[String]]
    static let shared: NatureData = {
        guard let data = try? Data(contentsOf:content.appendingPathComponent("nature.json")),
              let catalog = try? JSONDecoder().decode(Self.self,from:data) else { return Self(freePreview:false,sounds:[],days:[]) }
        return catalog
    }()
}
private struct NatureTile: View {
    let index:Int
    static let art = UIImage(contentsOfFile:content.appendingPathComponent("nature.jpg").path)?.cgImage
    static let tiles:[UIImage] = (0..<9).map { i in
        let box = CGRect(x:(i%3)*418+2,y:(i/3)*418+2,width:414,height:414)
        guard let crop = art?.cropping(to:box) else { return UIImage() }
        return UIImage(cgImage:crop)
    }
    var body: some View {
        Image(uiImage:Self.tiles[index]).resizable().aspectRatio(1,contentMode:.fit)
    }
}
private struct MiniPlayer: View {
    @EnvironmentObject private var player: Player
    let track: Track

    private func time(_ seconds: Double) -> String {
        String(format:"%d:%02d", Int(seconds)/60, Int(seconds)%60)
    }

    var body: some View {
        VStack(spacing:0) {
            Divider()
            HStack(spacing:0) {
                Text(track.title).font(.subheadline.bold()).lineLimit(2)
                    .frame(maxWidth:.infinity,alignment:.leading)
                if track.topic != "nature" {
                    Button("15 sekonda prapa",systemImage:"gobackward.15") {
                        player.seek(to:player.position - 15)
                    }.frame(width:44,height:44)
                }
                Button(player.playing ? "Ndalo" : "Vazhdo",systemImage:player.playing ? "pause.fill":"play.fill") {
                    if player.playing { player.pause() } else { player.resume() }
                }.frame(width:44,height:44)
                if track.topic != "nature" {
                    Button("15 sekonda përpara",systemImage:"goforward.15") {
                        player.seek(to:player.position + 15)
                    }.frame(width:44,height:44)
                }
                Button("Mbyll",systemImage:"xmark") { player.stop() }.frame(width:44,height:44)
            }.labelStyle(.iconOnly).buttonStyle(.borderless)
            if track.topic == "nature" {
                HStack {
                    if !track.parts.isEmpty {
                        Text(track.parts[min(track.parts.count-1,player.elapsed/15)])
                            .fixedSize(horizontal:false,vertical:true)
                    }
                    Spacer()
                    Text(time(Double(max(0,track.seconds-player.elapsed)))).monospacedDigit().foregroundStyle(accent)
                }.padding(.bottom,8)
            } else {
                TimelineView(.periodic(from:.now, by:0.25)) { _ in
                    let length = player.duration
                    HStack {
                        Text(time(player.position))
                        Slider(value:Binding(get:{ player.position },set:{ player.seek(to:$0) }),
                               in:0...max(1,length))
                            .disabled(length == 0).accessibilityLabel("Pozicioni i audios")
                        Text(time(length))
                    }.font(.caption.monospacedDigit())
                }
            }
        }.padding(.horizontal,12).padding(.bottom,4).background(navy).tint(accent)
    }
}

private struct DailyReading: Identifiable {
    let id: Int
    let date: Date
    let item: [String]
}

private struct ListeningShelf: View {
    let openPick: (Track) -> Void
    @EnvironmentObject private var lib: Library

    private func recommendations(_ date: Date) -> [Track] {
        let calendar = Calendar.current
        let dateParts = calendar.dateComponents([.year,.month,.day],from:date)
        var utc = Calendar(identifier:.gregorian)
        utc.timeZone = TimeZone(secondsFromGMT:0)!
        let day = Int((utc.date(from:dateParts) ?? date).timeIntervalSince1970 / 86400)
        let first = ["meditimi","pohime","frymemarrja","gjumi","udhezuara"]
        let topics = first + lib.topics.map(\.topic).filter { !first.contains($0) }
        let groups = Dictionary(grouping:lib.all.filter { !$0.audio.isEmpty },by: \.topic)
        return topics.compactMap { topic in
            guard let tracks = groups[topic] else { return nil }
            return tracks[abs(day) % tracks.count]
        }
    }

    var body: some View {
        TimelineView(.everyMinute) { tick in
            let picks = recommendations(tick.date)
            if !picks.isEmpty {
                VStack(alignment:.leading,spacing:10) {
                    Text("Çfarë do të dëgjosh sot?").font(.title2.bold())
                    ScrollView(.horizontal,showsIndicators:false) {
                        LazyHStack(spacing:12) {
                            ForEach(picks) { item in
                                Button {
                                    openPick(item)
                                } label: {
                                    VStack(alignment:.leading,spacing:10) {
                                        Text(item.tag).font(.caption.bold()).padding(8)
                                            .background(.white,in:Capsule()).foregroundStyle(navy)
                                        Spacer(minLength:80)
                                        Text(item.title).font(.title3.bold()).foregroundStyle(.white)
                                            .multilineTextAlignment(.leading).fixedSize(horizontal:false,vertical:true)
                                        Label("Luaj · ≈ " + String(format:"%d:%02d",item.seconds/60,item.seconds%60),systemImage:"play.fill")
                                            .font(.subheadline.bold()).foregroundStyle(accent)
                                    }.padding().frame(width:258,alignment:.leading).frame(minHeight:258)
                                        .background(LinearGradient(colors:[.clear,.clear,navy.opacity(0.86),navy],startPoint:.top,endPoint:.bottom))
                                        .background {
                                            GeometryReader { g in
                                                Image(uiImage:lib.images[item.topic] ?? UIImage()).resizable().scaledToFill()
                                                    .frame(width:g.size.width,height:g.size.height)
                                            }
                                        }.clipShape(RoundedRectangle(cornerRadius:22))
                                }.buttonStyle(.plain)
                            }
                        }.scrollTargetLayout()
                    }.scrollTargetBehavior(.viewAligned)
                }
            }
        }
    }
}

struct DailyShelf: View {
    @ViewState private var reading: DailyReading?
    @EnvironmentObject var plus:PlusStore
    private var unlocked:Bool { NatureData.shared.freePreview || plus.active }
    @ViewState private var offer = false
    var body: some View {
        VStack(alignment:.leading) {
            HStack {
                Text("Frymëzim ditor").font(.title2.bold())
                Spacer()
                if !NatureData.shared.freePreview { Text("PLUS").font(.caption.bold()).foregroundStyle(.yellow) }
            }
            TimelineView(.everyMinute) { tick in
                ScrollView(.horizontal,showsIndicators:false) {
                    LazyHStack(spacing:12) {
                        ForEach(0..<(NatureData.shared.freePreview ? NatureData.shared.days.count : 7),id:\.self) { offset in
                            card(Calendar.current.date(byAdding:.day,value:offset,to:tick.date) ?? tick.date)
                        }
                    }.scrollTargetLayout()
                }.scrollTargetBehavior(.viewAligned)
            }
        }.sheet(isPresented:$offer) { PlusOffer() }
        .sheet(item:$reading) { entry in
            NavigationStack {
                ScrollView {
                    VStack(alignment:.leading,spacing:18) {
                        NatureTile(index:(entry.id+7)%9)
                            .aspectRatio(1,contentMode:.fill)
                            .frame(maxWidth:.infinity).frame(height:164)
                            .clipShape(RoundedRectangle(cornerRadius:20)).accessibilityHidden(true)
                        Text(entry.date.formatted(.dateTime.locale(Locale(identifier:"sq")).weekday(.wide).day().month(.wide)).capitalized)
                            .font(.subheadline.bold()).foregroundStyle(accent)
                        Text(entry.item[0]).font(.title.bold())
                        Text(entry.item.dropFirst().prefix(4).joined(separator:"\n\n"))
                            .font(.title3).lineSpacing(6).fixedSize(horizontal:false,vertical:true)
                        if entry.item.count > 5 {
                            Text("Frymëzuar nga " + entry.item[5]).font(.subheadline).foregroundStyle(accent)
                        }
                    }.frame(maxWidth:.infinity,alignment:.leading).padding(20)
                }.background(navy).navigationTitle("Frymëzim ditor")
                    .navigationBarTitleDisplayMode(.inline).toolbar {
                        ToolbarItem(placement:.confirmationAction) {
                            Button("Mbyll") { reading = nil }
                        }
                    }
            }.preferredColorScheme(.dark)
        }
    }
    @ViewBuilder private func card(_ date:Date) -> some View {
        let days = NatureData.shared.days
        let local = date.timeIntervalSince1970 + Double(TimeZone.current.secondsFromGMT(for:date))
        let i = Int(floor(local/86400)) % max(1,days.count)
        if days.indices.contains(i) {
            let item = days[i]
            Button {
                if unlocked { reading = DailyReading(id:i,date:date,item:item) }
                else { offer = true }
            } label: {
                VStack(alignment:.leading) {
                    Text(date.formatted(.dateTime.locale(Locale(identifier:"sq")).weekday(.wide).day().month(.abbreviated)).capitalized)
                        .font(.caption.bold()).padding(8).background(.white,in:Capsule()).foregroundStyle(navy)
                    Spacer()
                    Label(unlocked ? "Lexo" : "Plus",systemImage:unlocked ? "book.fill" : "lock.fill").font(.caption.bold()).padding(10).background(accent,in:Capsule()).foregroundStyle(navy)
                    Spacer()
                    HStack {
                        Text(item[0]).font(.title3.bold()).multilineTextAlignment(.leading).fixedSize(horizontal:false,vertical:true)
                        Spacer()
                        if !unlocked { Image(systemName:"lock.fill").foregroundStyle(.yellow) }
                    }
                    if unlocked && item.count > 1 {
                        Text(item[1]).font(.subheadline).multilineTextAlignment(.leading)
                            .fixedSize(horizontal:false,vertical:true)
                    }
                    if item.count > 5 {
                        Text("Frymëzuar nga " + item[5]).font(.caption).foregroundStyle(accent)
                    }
                }.padding().frame(width:258).frame(minHeight:290)
                .background(LinearGradient(colors:[.clear,navy.opacity(0.48),navy],startPoint:.top,endPoint:.bottom))
                .background { GeometryReader { g in
                    NatureTile(index:(i+7)%9).frame(width:max(g.size.width,g.size.height),height:max(g.size.width,g.size.height)).position(x:g.size.width/2,y:g.size.height/2)
                } }.clipShape(RoundedRectangle(cornerRadius:22))
            }.buttonStyle(.plain).accessibilityHint(unlocked ? "Lexo tekstin" : "Shiko abonimet")
        }
    }
}
struct NatureSounds: View {
    @EnvironmentObject var player:Player
    @ViewState private var minutes = 60
    var body: some View {
        ScrollView {
            Picker("Kohëzgjatja",selection:$minutes) {
                ForEach([15,30,60],id:\.self) { n in Text("\(n) min").tag(n) }
            }.pickerStyle(.segmented).padding(.bottom)
            VStack(spacing:0) {
                ForEach(Array(NatureData.shared.sounds.enumerated()),id:\.offset) { i,name in
                    let current = player.track?.id == "nature-"+name
                    let playing = current && player.playing
                    Button {
                        if !current { player.playNature(i,title:name,minutes:minutes) }
                        else if playing { player.pause() } else { player.resume() }
                    } label: {
                        HStack(spacing:12) {
                            NatureTile(index:i).frame(width:84,height:84).clipShape(RoundedRectangle(cornerRadius:14))
                            VStack(alignment:.leading,spacing:8) {
                                Text(name).bold().multilineTextAlignment(.leading)
                                Text("\(current ? (player.track?.seconds ?? 0)/60 : minutes) min").font(.caption).foregroundStyle(.secondary)
                            }
                            Spacer()
                            Image(systemName:playing ? "pause.fill":"play.fill").frame(width:44,height:44).background(accent,in:Circle()).foregroundStyle(navy)
                        }.padding(10).background(.white.opacity(i%2==0 ? 0.05:0.09))
                    }.buttonStyle(.plain).accessibilityLabel((playing ? "Pauzë " : "Luaj ")+name)
                }
            }.clipShape(RoundedRectangle(cornerRadius:20))
        }.onAppear { player.inNatureList = true }
        .onDisappear { player.inNatureList = false }
        .padding(.horizontal).background(navy).navigationTitle("Tingujt e natyrës").navigationBarTitleDisplayMode(.inline)
    }
}
