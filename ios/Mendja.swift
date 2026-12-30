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
    @StateObject private var library = Library()
    @StateObject private var player = Player()
    var body: some Scene {
        WindowGroup {
            Root().environmentObject(library).environmentObject(player)
                .preferredColorScheme(.dark).tint(accent)
        }
    }
}
struct Root: View {
    @EnvironmentObject var lib: Library
    @EnvironmentObject var player: Player
    @ViewState private var tab = 0
    var body: some View {
        TabView(selection:$tab) {
            NavigationStack { Today() }.toolbar(.hidden,for:.tabBar).tag(0)
            NavigationStack { Tracks(title:"Favoritet",rows:lib.all.filter{lib.personal.hearts.contains($0.id)}) }.toolbar(.hidden,for:.tabBar).tag(1)
            NavigationStack { Tracks(title:"SOS",rows:lib.all.filter{$0.topic == "panika"},urgent:true) }.toolbar(.hidden,for:.tabBar).tag(2)
            NavigationStack { CollectionView(title:"Kategoritë") }.toolbar(.hidden,for:.tabBar).tag(3)
            NavigationStack { Profile() }.toolbar(.hidden,for:.tabBar).tag(4)
        }
        .safeAreaInset(edge:.bottom,spacing:0) { MenuBar(tab:$tab) }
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
                NavigationLink { CollectionView(title:"Kategoritë") } label: { Label("Kategoritë",systemImage:"safari").panel() }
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
        ScrollView {
          VStack(spacing:14) {
            if rows.first?.topic == "frymemarrja" && title != "Favoritet" {
                NavigationLink { Quiet() } label: { Label("Qetësi · Ushtrime të frymëmarrjes",systemImage:"wind").panel() }
            }
            if urgent { Safety() }
            Toggle("Vetëm me audio",isOn:$audioOnly)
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
                        Text(voice == nil ? "Tekst · "+t.num : "Audio "+t.num+" · ≈ "+String(format:"%d:%02d",t.seconds/60,t.seconds%60))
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
                if let voice {
                    let current = player.track?.id == t.id
                    let playing = current && player.playing
                    Button {
                        if playing { player.pause() }
                        else if current { player.resume() }
                        else { player.start(t,voice:voice) }
                    } label: {
                        Image(systemName:playing ? "pause.fill":"play.fill")
                            .foregroundStyle(navy).frame(width:44,height:44).background(accent,in:Circle())
                    }.accessibilityLabel((playing ? "Ndalo ":"Luaj ")+t.title)
                }
            }
        }.padding(10).overlay(alignment:.bottom) { Divider() }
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
