import SwiftUI
import LocalAuthentication
import AVFoundation

struct Quiet: View {
    @EnvironmentObject var lib: Library
    var body: some View {
        List {
            Section("Frymëmarrja") {
                NavigationLink("Ritëm i barabartë") { Breath(inhale:4,hold:0,exhale:4,count:12) }
                NavigationLink("Nxjerrje e ngadaltë") { Breath(inhale:3,hold:0,exhale:5,count:15) }
                NavigationLink("Ritmi 4 · 7 · 8") { Breath(inhale:4,hold:7,exhale:8,count:4) }
            }
            ForEach(["meditimi","udhezuara","gjumi"],id:\.self) { key in
                let rows = lib.all.filter{$0.topic == key}
                if let title = rows.first?.tag.capitalized {
                    NavigationLink(title) { Tracks(title:title,rows:rows) }
                }
            }
        }.scrollContentBackground(.hidden).background(navy).navigationTitle("Qetësi")
    }
}
struct Breath: View {
    let inhale,hold,exhale,count: Int
    @EnvironmentObject var player: Player
    @Environment(\.scenePhase) var phase
    @ViewState private var start: Date?
    @ViewState private var sound: AVAudioPlayer?
    @ViewState private var done = false
    @ViewState private var audible = true
    var cycle:Int { inhale + hold + exhale }
    func cue(_ name:String) {
        guard audible else { return }
        sound = try? AVAudioPlayer(contentsOf:content.appendingPathComponent(name+".wav"))
        sound?.play()
    }
    func stop() { start = nil; sound?.stop() }
    var body: some View {
        VStack(spacing:24) {
            Text("Ndiq ritmin vetëm nëse ndihesh rehat. Ndalo nëse ke marramendje ose shqetësime.").font(.callout)
            TimelineView(.animation(minimumInterval:1/30,paused:start == nil)) { clock in
                let elapsed = max(0,clock.date.timeIntervalSince(start ?? clock.date))
                let t = elapsed.truncatingRemainder(dividingBy:Double(cycle))
                let rising = t < Double(inhale)
                let falling = t >= Double(inhale+hold)
                let size = rising ? t/Double(inhale) : min(1,(Double(cycle)-t)/Double(exhale))
                Circle().fill(RadialGradient(colors:[.white,.mint,.teal],center:.top, startRadius:0,endRadius:220))
                    .frame(maxWidth:260,maxHeight:260).scaleEffect(0.45+0.55*size)
                Text(start == nil ? (done ? "Përfundoi" : "Gati?") : (rising ? "Merr frymë" : falling ? "Nxirre frymën" : "Mbaje frymën"))
                    .font(.title2.bold())
                    .onChange(of:rising ? 1 : falling ? 2 : 0) { _, step in
                        if start != nil && step != 0 && elapsed < Double(count*cycle) { cue(step == 1 ? "in":"out") }
                    }
                    .onChange(of:elapsed >= Double(count*cycle)) { _, finished in
                        if finished { done = true; stop() }
                    }
            }
            Toggle("Tinguj udhëzues",isOn:$audible).onChange(of:audible) { _, on in if !on { sound?.stop() } }
            Button(start == nil ? "Fillo":"Ndalo",systemImage:start == nil ? "play.fill":"stop.fill") {
                if start == nil { player.stop(); done = false; start = Date(); cue("in") }
                else { stop() }
            }.buttonStyle(.borderedProminent).controlSize(.large)
        }.padding(24).onDisappear { stop() }.onChange(of:phase) { _, p in if p != .active { stop() } }
    }
}
struct DailySettings: View {
    @EnvironmentObject var lib: Library
    @ViewState private var chosen = Date()
    private var minute: Int {
        Calendar.current.component(.hour,from:chosen)*60 + Calendar.current.component(.minute,from:chosen)
    }
    var body: some View {
        Section {
            Toggle("Mesazhe motivuese",isOn:Binding(get:{ lib.personal.reminder },set:{ enabled in
                Task { await lib.notifications(enabled,minute:minute) }
            }))
            DatePicker("Ora",selection:$chosen,displayedComponents:.hourAndMinute)
                .environment(\.locale,Locale(identifier:"sq_AL"))
            if lib.personal.reminder && minute != lib.minute {
                Button("Ruaj orën") { Task { await lib.notifications(true,minute:minute) } }
            }
        } header: {
            Text("Frymëzim ditor")
        } footer: {
            Text("Një mesazh i ri çdo ditë, në orën që zgjedh. Hape aplikacionin të paktën një herë në 60 ditë për të vazhduar njoftimet.")
        }.disabled(lib.scheduling).onAppear {
            chosen = Calendar.current.date(bySettingHour:lib.minute/60,minute:lib.minute%60,second:0,of:Date()) ?? Date()
        }
    }
}
struct Profile: View {
    @EnvironmentObject var lib: Library
    @EnvironmentObject var player: Player
    @ViewState private var confirm = false
    var body: some View {
        Form {
            NavigationLink("Ditari privat") { Journal() }
            NavigationLink("Të preferuarat") { Tracks(title:"Të preferuarat",rows:lib.all.filter{lib.personal.hearts.contains($0.id)}) }
            DailySettings()
            Section("Privatësia") {
                Text("Mendja punon pa llogari dhe pa internet. Ditari, të preferuarat dhe cilësimet ruhen vetëm në pajisje. Nuk përdorim gjurmim ose reklama. Zgjedhja e humorit nuk ruhet në disk. iOS verifikon identitetin për ditarin. Aplikacioni nuk merr të dhëna biometrike. Kujtesat lokale janë me zgjedhje.")
                Button("Fshi të dhënat e mia",role:.destructive) { confirm = true }.disabled(lib.scheduling)
            }
            Safety()
        }.scrollContentBackground(.hidden).background(navy).navigationTitle("Profili").confirmationDialog("Të fshihen ditari, të preferuarat dhe cilësimet?",isPresented:$confirm,titleVisibility:.visible) {
            Button("Fshi përgjithmonë",role:.destructive) { player.stop(); lib.reset() }
            Button("Anulo",role:.cancel) {}
        }
    }
}
struct Journal: View {
    @EnvironmentObject var lib: Library
    @Environment(\.scenePhase) var phase
    @ViewState private var unlocked = false
    @ViewState private var context: LAContext?
    var body: some View {
        Group {
            if unlocked && phase == .active {
                TextEditor(text:$lib.personal.note).padding().privacySensitive().accessibilityLabel("Shënimet e mia")
            } else {
                Button("Hap ditarin",systemImage:"lock") {
                    let request = LAContext()
                    context = request
                    Task {
                        let ok = try? await request.evaluatePolicy(.deviceOwnerAuthentication,localizedReason:"Hap ditarin privat")
                        guard context === request else { return }
                        unlocked = ok == true
                        if !unlocked { lib.message = "Ditari mbetet i kyçur. Kontrollo kodin e pajisjes." }
                    }
                }
            }
        }.navigationTitle("Ditari").onChange(of:phase) { _, p in
            if p != .active { unlocked = false }
            if p == .background { context?.invalidate(); context = nil }
        }.onDisappear { context?.invalidate(); context = nil; unlocked = false }
    }
}
