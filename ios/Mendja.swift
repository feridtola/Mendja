import SwiftUI
import LocalAuthentication
import UserNotifications

struct Personal: Codable {
    var hearts = Set<String>()
    var note = ""
    var reminder = false
    var voice = "Lauren"
}

@MainActor final class Library: ObservableObject {
    @Published var personal = Personal() { didSet { save() } }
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
        images["hero"] = UIImage(contentsOfFile: content.appendingPathComponent("hero.png").path)
        if FileManager.default.fileExists(atPath:file.path) {
            do { personal = try JSONDecoder().decode(Personal.self, from: Data(contentsOf:file)) }
            catch { readable = false; message = "Të dhënat nuk u hapën. Zhblloko telefonin dhe rihap aplikacionin." }
        }
    }
    private func save() {
        guard readable else { return }
        do {
            var dir = folder
            try FileManager.default.createDirectory(at:dir,withIntermediateDirectories:true)
            var values = URLResourceValues()
            values.isExcludedFromBackup = true
            try dir.setResourceValues(values)
            try JSONEncoder().encode(personal).write(to:file,options:[.atomic,.completeFileProtection])
        } catch { message = "Ruajtja dështoi. Provo përsëri." }
    }
    func reset() {
        UNUserNotificationCenter.current().removeAllPendingNotificationRequests()
        UNUserNotificationCenter.current().removeAllDeliveredNotifications()
        readable = true
        personal = Personal()
    }
    func notify(_ enabled:Bool) async {
        let center = UNUserNotificationCenter.current()
        if !enabled {
            center.removeAllPendingNotificationRequests()
            personal.reminder = false
            return
        }
        do {
            guard try await center.requestAuthorization(options:[.alert,.sound]) else {
                message = "Aktivizo njoftimet për Mendja te cilësimet e telefonit."
                return
            }
            let body = UNMutableNotificationContent()
            body.title = "Mendja"
            body.body = "Një çast për veten?"
            let trigger = UNCalendarNotificationTrigger(dateMatching:DateComponents(hour:19,minute:0),repeats:true)
            try await center.add(UNNotificationRequest(identifier:"daily",content:body,trigger:trigger))
            personal.reminder = true
        } catch { message = "Njoftimi nuk u aktivizua." }
    }
}

let navy = Color(red:0.045,green:0.08,blue:0.14)
extension View {
    func panel() -> some View {
        padding().frame(maxWidth:.infinity,alignment:.leading).background(.white.opacity(0.065),in:RoundedRectangle(cornerRadius:20))
    }
}
@main struct Mendja: App {
    @StateObject private var library = Library()
    @StateObject private var player = Player()
    var body: some Scene {
        WindowGroup {
            Root().environmentObject(library).environmentObject(player)
                .preferredColorScheme(.dark).tint(.mint)
        }
    }
}
struct Root: View {
    @EnvironmentObject var lib: Library
    @EnvironmentObject var player: Player
    @ViewState private var tab = 0
    var body: some View {
        TabView(selection:$tab) {
            NavigationStack { Today() }.tabItem { Label("Sot",systemImage:"sun.max") }.tag(0)
            NavigationStack { CollectionView(title:"Kategoritë") }.tabItem { Label("Kategoritë",systemImage:"square.grid.2x2") }.tag(1)
            NavigationStack { Tracks(title:"SOS",rows:lib.all.filter{$0.topic == "panika"},urgent:true) }.tabItem { Label("SOS",systemImage:"lifepreserver") }.tag(2)
            NavigationStack { Quiet() }.tabItem { Label("Qetësi",systemImage:"wind") }.tag(3)
            NavigationStack { Profile() }.tabItem { Label("Profili",systemImage:"person") }.tag(4)
        }
        .safeAreaInset(edge:.top,spacing:0) {
            if let t = player.track {
                HStack {
                    Text(t.title).font(.subheadline).lineLimit(2)
                    Spacer()
                    Button(player.playing ? "Ndalo" : "Vazhdo",systemImage:player.playing ? "pause.fill":"play.fill") {
                        if player.playing { player.pause() } else { player.resume() }
                    }.labelStyle(.iconOnly).frame(minWidth:44,minHeight:44)
                    Button("Mbyll",systemImage:"xmark") { player.stop() }.labelStyle(.iconOnly).frame(minWidth:44,minHeight:44)
                }.padding(.horizontal).background(navy)
            }
        }
        .alert("Mendja",isPresented:Binding(get:{player.error || !lib.message.isEmpty},set:{_ in player.error = false; lib.message = ""})) {
            Button("Mbyll") {}
        } message: { Text(player.error ? "Audioja nuk u hap." : lib.message) }
    }
}

struct Today: View {
    @EnvironmentObject var lib: Library
    @ViewState private var mood: Int?
    let names = ["Shumë keq","Keq","Në mes","Mirë","Shumë mirë"]
    let icons = ["cloud.rain","cloud","cloud.sun","sun.min","sun.max"]
    let suggestions = [["panika","sistemi-nervor","pohime"],["ankthi","ndjenjat"],["stresi","mendimet"],["meditimi","udhezuara"],["pohime","ditari"]]
    var body: some View {
        ScrollView {
            VStack(alignment:.leading,spacing:22) {
                TimelineView(.everyMinute) { clock in
                    let calendar = Calendar.current
                    let day = calendar.dateComponents([.day],from:calendar.startOfDay(for:Date(timeIntervalSince1970:0)),to:calendar.startOfDay(for:clock.date)).day ?? 0
                    if !lib.topics.isEmpty {
                        let group = lib.topics[abs(day)%lib.topics.count]
                        let items = lib.all.filter{$0.topic == group.topic}
                        let item = items[(abs(day)/lib.topics.count)%items.count]
                        VStack(alignment:.leading,spacing:16) {
                            Text(clock.date.formatted(.dateTime.locale(Locale(identifier:"sq")).weekday(.wide).day().month(.wide))).font(.caption.bold()).textCase(.uppercase)
                            Text(calendar.component(.hour,from:clock.date) < 12 ? "Mirëmëngjes!" : (calendar.component(.hour,from:clock.date) < 18 ? "Mirëdita!" : "Mirëmbrëma!")).font(.largeTitle.bold())
                            Text(item.quote).font(.headline)
                            Text(item.tag).font(.caption.bold()).foregroundStyle(.mint)
                            NavigationLink { Detail(item:item) } label: { Label(item.title,systemImage:"arrow.right.circle.fill") }.buttonStyle(.borderedProminent)
                        }.padding(22).frame(maxWidth:.infinity,minHeight:330,alignment:.bottomLeading)
                            .background { Image(uiImage:lib.images["hero"] ?? UIImage()).resizable().scaledToFill().overlay(LinearGradient(colors:[.black.opacity(0.23),navy.opacity(0.93)],startPoint:.top,endPoint:.bottom)) }.clipShape(RoundedRectangle(cornerRadius:28))
                    } else { Text("Përmbajtja mungon.") }
                }
                VStack(alignment:.leading,spacing:16) {
                    Text("Si ndihesh tani?").font(.title3.bold())
                    HStack(alignment:.top,spacing:3) {
                        ForEach(0..<5,id:\.self) { i in
                            Button { mood = mood == i ? nil : i } label: {
                                VStack { Image(systemName:icons[i]).font(.title2); Text(names[i]).font(.caption2) }.frame(maxWidth:.infinity,minHeight:55)
                            }.foregroundStyle(mood == i ? Color.mint : Color.white).accessibilityAddTraits(mood == i ? .isSelected : [])
                        }
                    }
                    if let mood {
                        Text("Sugjerime për ty").font(.headline)
                        ForEach(suggestions[mood],id:\.self) { topic in
                            if let first = lib.topics.first(where:{$0.topic == topic}) {
                                NavigationLink(first.tag.capitalized) { Tracks(title:first.tag.capitalized,rows:lib.all.filter{$0.topic == topic}) }
                            }
                        }
                    }
                }.panel()
                NavigationLink { Tracks(title:"Të preferuarat",rows:lib.all.filter{lib.personal.hearts.contains($0.id)}) } label: { Label("Të preferuarat",systemImage:"heart").panel() }
                Safety()
            }.padding()
        }.background(navy).navigationTitle("Mendja").navigationBarTitleDisplayMode(.inline)
    }
}
struct Safety: View {
    var body: some View {
        Text("Mendja nuk zëvendëson kujdesin mjekësor. Nëse je në rrezik ose ke simptoma të reja e të rënda, kërko menjëherë ndihmë urgjente. Në BE telefono 112.").font(.footnote).foregroundStyle(.secondary).panel()
    }
}
struct CollectionView: View {
    @EnvironmentObject var lib: Library
    let title: String
    var body: some View {
        ScrollView {
            LazyVGrid(columns:[GridItem(.adaptive(minimum:105),spacing:10)],spacing:12) {
                ForEach(lib.topics) { t in
                    NavigationLink { Tracks(title:t.tag.capitalized,rows:lib.all.filter{$0.topic == t.topic}) } label: {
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
    @ViewState private var search = ""
    @ViewState private var audioOnly = false
    var body: some View {
        List {
            if urgent { Safety() }
            Toggle("Vetëm me audio",isOn:$audioOnly)
            let matches = rows.filter{ (!audioOnly || !$0.audio.isEmpty) && (search.isEmpty || $0.title.localizedStandardContains(search)) }
            if matches.isEmpty { Text("Nuk ka materiale këtu.") }
            ForEach(matches) { t in
                HStack {
                    Image(uiImage:lib.images[t.topic] ?? UIImage()).resizable().frame(width:54,height:54).clipShape(RoundedRectangle(cornerRadius:12))
                    NavigationLink { Detail(item:t) } label: {
                        VStack(alignment:.leading,spacing:6) {
                            Text(t.title).font(.headline)
                            Text(t.audio.isEmpty ? "Tekst" : t.audio.keys.sorted().joined(separator:" · ")).font(.caption).foregroundStyle(.secondary)
                        }
                    }
                    if let voice = t.audio[lib.personal.voice] == nil ? t.audio.keys.sorted().first : lib.personal.voice {
                        Button("Luaj",systemImage:"play.circle.fill") { player.start(t,voice:voice) }.labelStyle(.iconOnly).font(.title).buttonStyle(.borderless).frame(width:44,height:44)
                    }
                }
            }
        }.searchable(text:$search,prompt:"Kërko").navigationTitle(title).scrollContentBackground(.hidden).background(navy)
    }
}
struct Detail: View {
    let item: Track
    @EnvironmentObject var lib: Library
    @EnvironmentObject var player: Player
    var body: some View {
        ScrollView {
            VStack(alignment:.leading,spacing:20) {
                Text(item.title).font(.title.bold())
                ForEach(item.audio.keys.sorted(),id:\.self) { voice in
                    Button { lib.personal.voice = voice; player.start(item,voice:voice) } label: { Label(voice,systemImage:"play.fill") }.buttonStyle(.borderedProminent)
                }
                if item.audio.isEmpty { Label("Vetëm tekst",systemImage:"book").foregroundStyle(.secondary) }
                if ["panika","simptomat","sistemi-nervor"].contains(item.topic) { Safety() }
                Text(item.parts.joined(separator:"\n\n")).lineSpacing(6)
            }.padding()
        }.background(navy).navigationTitle(item.tag).navigationBarTitleDisplayMode(.inline).toolbar {
            let liked = lib.personal.hearts.contains(item.id)
            Button(liked ? "Hiq nga të preferuarat":"Ruaj",systemImage:liked ? "heart.fill":"heart") {
                if liked { lib.personal.hearts.remove(item.id) } else { lib.personal.hearts.insert(item.id) }
            }
        }
    }
}

typealias ViewState<Value> = SwiftUI.State<Value>
