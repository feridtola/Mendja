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
struct MusicToggle: View {
    @EnvironmentObject var lib: Library
    var body: some View {
        Toggle("Muzika në sfond",isOn:Binding(
            get:{ lib.personal.musicMuted != true },
            set:{ lib.personal.musicMuted = !$0 }))
    }
}

struct Profile: View {
    @EnvironmentObject var lib: Library
    @EnvironmentObject var player: Player
    @ViewState private var confirm = false
    var body: some View {
        Form {
            AccountSection()
            MusicToggle()
            NavigationLink("Ditari privat") { Journal() }
            NavigationLink("Të preferuarat") { Tracks(title:"Të preferuarat",rows:lib.all.filter{lib.personal.hearts.contains($0.id)}) }
            DailySettings()
            Section("Privatësia") {
                Text("Si vizitor mund ta përdorësh Mendja pa internet. Hyrja është me zgjedhje. Supabase përpunon të dhënat e llogarisë për identifikim. Ditari, të preferuarat dhe cilësimet ruhen vetëm në pajisje. Nuk përdorim gjurmim ose reklama. Zgjedhja e humorit nuk ruhet në disk. iOS verifikon identitetin për ditarin. Aplikacioni nuk merr të dhëna biometrike. Kujtesat lokale janë me zgjedhje.")
                Button("Fshi të dhënat lokale",role:.destructive) { confirm = true }.disabled(lib.scheduling)
            }
            Section {
                Link(destination:URL(string:"tel:112")!) {
                    Label("Telefono 112",systemImage:"phone.fill")
                        .font(.body.bold()).foregroundStyle(Color(red:1,green:0.68,blue:0.54))
                }
                NavigationLink {
                    PsychologistSearch()
                } label: {
                    Label("Gjej një psikolog",systemImage:"map.fill")
                }
                DisclosureGroup {
                    SafetyDetails().padding(.vertical,4)
                } label: {
                    Label("Më shumë",systemImage:"info.circle")
                }
            } header: {
                Text("Në rast urgjence").textCase(nil)
            }
        }.scrollContentBackground(.hidden).background(navy).navigationTitle("Profili").confirmationDialog("Të fshihen ditari, të preferuarat dhe cilësimet?",isPresented:$confirm,titleVisibility:.visible) {
            Button("Fshi përgjithmonë",role:.destructive) { player.stop(); lib.reset() }
            Button("Anulo",role:.cancel) {}
        }
    }
}
struct Journal: View {
    @EnvironmentObject private var lib: Library
    @Environment(\.scenePhase) private var phase
    @ViewState private var unlocked = false
    @ViewState private var context: LAContext?
    @ViewState private var retry = false
    @ViewState private var draft = JournalEntry()
    @ViewState private var original = ""
    @ViewState private var saved = false
    @ViewState private var confirmDelete = false
    @FocusState private var writing: Bool

    private var hasText: Bool {
        !draft.text.trimmingCharacters(in:.whitespacesAndNewlines).isEmpty
    }

    var body: some View {
        // Keep lifecycle handlers on a stable container while authentication changes the content.
        ZStack {
            navy.ignoresSafeArea()
            if unlocked && phase == .active {
                editor.privacySensitive()
            } else if context != nil || unlocked {
                ProgressView("Po hapet ditari…")
            } else {
                VStack(spacing:16) {
                    Image(systemName:"lock.fill").font(.largeTitle).foregroundStyle(accent)
                    if retry { Text("Ditari mbetet i kyçur. Provo përsëri.") }
                    Button("Hap ditarin",systemImage:"lock.open",action:unlock)
                        .buttonStyle(.borderedProminent).foregroundStyle(navy)
                }
            }
        }
        .navigationTitle("Ditari privat").navigationBarTitleDisplayMode(.inline)
        .onAppear { unlock() }
        .onChange(of:phase) { _, next in
            // The Face ID prompt can temporarily make the scene inactive.
            if next == .background || (next == .inactive && unlocked) { lock() }
        }
        .onDisappear { lock() }
    }

    private func unlock() {
        guard phase == .active, !unlocked, context == nil else { return }
        let request = LAContext()
        context = request
        retry = false
        Task { @MainActor in
            let ok = try? await request.evaluatePolicy(.deviceOwnerAuthentication,localizedReason:"Hap ditarin privat")
            guard context === request else { return }
            context = nil
            request.invalidate()
            guard ok == true, phase != .background else { retry = true; return }
            if let previous = lib.personal.journalEntries.first, previous.id == "legacy" {
                select(previous)
            }
            unlocked = true
        }
    }

    private func lock() {
        context?.invalidate()
        context = nil
        if unlocked { _ = saveDraft() }
        unlocked = false
        confirmDelete = false
        select(JournalEntry())
    }

    private func select(_ entry: JournalEntry) {
        writing = false
        draft = entry
        original = entry.text
        saved = false
    }

    @discardableResult private func saveDraft() -> Bool {
        guard unlocked else { return false }
        guard draft.text != original, hasText else { return true }
        var entries = lib.personal.journalEntries
        entries.removeAll { $0.id == draft.id }
        entries.insert(draft,at:0)
        guard lib.storeJournal(entries) else { return false }
        original = draft.text
        saved = true
        return true
    }

    private func dateLabel(_ entry: JournalEntry) -> String {
        guard let date = entry.date else { return "Shënimi i mëparshëm" }
        return date.formatted(.dateTime.locale(Locale(identifier:"sq")).day().month(.wide).year().hour().minute())
    }

    private var editor: some View {
        ScrollViewReader { reader in
            ScrollView {
                VStack(alignment:.leading,spacing:16) {
                    HStack {
                        Text(dateLabel(draft)).font(.footnote).foregroundStyle(muted)
                        Spacer()
                        Button("Shënim i ri",systemImage:"square.and.pencil") {
                            if saveDraft() { select(JournalEntry()); writing = true }
                        }.font(.subheadline.bold())
                    }.id("editor")
                    VStack(alignment:.leading,spacing:10) {
                        Text("Çfarë ke në mendje sot?").font(.title3.bold())
                        TextEditor(text:$draft.text)
                            .focused($writing).scrollContentBackground(.hidden)
                            .frame(minHeight:155).accessibilityLabel("Shënimi im")
                            .overlay(alignment:.topLeading) {
                                if draft.text.isEmpty {
                                    Text("Shkruaj këtu…").foregroundStyle(muted)
                                        .padding(.top,8).padding(.leading,5).allowsHitTesting(false)
                                }
                            }
                            .onChange(of:draft.text) { _,_ in saved = false }
                        HStack {
                            if !original.isEmpty {
                                Button("Fshi",systemImage:"trash",role:.destructive) {
                                    writing = false
                                    confirmDelete = true
                                }
                            }
                            Spacer()
                            Button(saved ? "U ruajt" : "Ruaj",systemImage:saved ? "checkmark" : "square.and.arrow.down") {
                                if saveDraft() { writing = false }
                            }.buttonStyle(.borderedProminent).foregroundStyle(navy)
                                .disabled(!hasText || draft.text == original)
                        }
                    }.panel()
                    Label("Shënimet ruhen vetëm në këtë pajisje.",systemImage:"lock.fill")
                        .font(.footnote).foregroundStyle(muted)
                    if !lib.personal.journalEntries.isEmpty {
                        Text("Shënimet e mia").font(.headline)
                        LazyVStack(spacing:10) {
                            ForEach(lib.personal.journalEntries) { entry in
                                Button {
                                    if saveDraft() {
                                        if draft.id != entry.id { select(entry) }
                                        writing = false
                                        reader.scrollTo("editor",anchor:.top)
                                    }
                                } label: {
                                    VStack(alignment:.leading,spacing:5) {
                                        Text(dateLabel(entry)).font(.caption.bold()).foregroundStyle(accent)
                                        Text(entry.text).lineLimit(2).multilineTextAlignment(.leading)
                                    }.panel()
                                }.buttonStyle(.plain)
                            }
                        }
                    }
                }.padding()
            }.scrollDismissesKeyboard(.interactively)
        }
        .confirmationDialog("Të fshihet ky shënim?",isPresented:$confirmDelete,titleVisibility:.visible) {
            Button("Fshi",role:.destructive) {
                if lib.storeJournal(lib.personal.journalEntries.filter { $0.id != draft.id }) {
                    select(JournalEntry())
                }
            }
            Button("Anulo",role:.cancel) {}
        }
    }
}

// Optional authentication. No library, journal or mood object enters this client.
import AuthenticationServices
import CryptoKit
import Security

private struct LoginSession: Codable {
    struct User: Codable { let id: String; let email: String? }
    let refresh_token: String
    let user: User
}

@MainActor private final class Account: NSObject, ObservableObject, ASWebAuthenticationPresentationContextProviding {
    static let shared = Account()
    private let config = (try? JSONDecoder().decode([String:String].self,
        from: Data(contentsOf: content.appendingPathComponent("mobile.json")))) ?? [:]
    var enabled: Bool { config["url"] != nil && config["key"] != nil }
    @Published private(set) var session: LoginSession?
    @Published var busy = false
    @Published var message = ""
    @Published var visiting = false
    private var signupVerifier: String?
    private var googleVerifier: String?
    @Published private(set) var googleStatus = ""
    private static let callback = "com.feridtola.mendja://auth/callback"
    private var browser: ASWebAuthenticationSession?
    private let store: [String:Any]

    override init() {
        store = [kSecClass as String:kSecClassGenericPassword,
                 kSecAttrService as String:"com.feridtola.mendja.auth",
                 kSecAttrAccount as String:config["url"] ?? "offline"]
        super.init()
        var data: CFTypeRef?
        var query = store
        query[kSecReturnData as String] = true
        if SecItemCopyMatching(query as CFDictionary,&data) == errSecSuccess, let d = data as? Data {
            session = try? JSONDecoder().decode(LoginSession.self,from:d)
        }
    }

    private func persist(_ value: LoginSession) throws {
        let attrs: [String:Any] = [kSecValueData as String:try JSONEncoder().encode(value),
            kSecAttrAccessible as String:kSecAttrAccessibleWhenUnlockedThisDeviceOnly]
        var status = SecItemUpdate(store as CFDictionary, attrs as CFDictionary)
        if status == errSecItemNotFound {
            status = SecItemAdd(store.merging(attrs) { _,v in v } as CFDictionary,nil)
        }
        guard status == errSecSuccess else { throw URLError(.cannotWriteToFile) }
        session = value
        visiting = false; signupVerifier = nil
    }

    func visit() {
        googleStatus = ""
        signupVerifier = nil
        message = ""
        visiting = true
    }

    func logout() {
        let result = SecItemDelete(store as CFDictionary)
        guard result == errSecSuccess || result == errSecItemNotFound else {
            message = "Nuk u fshi sesioni lokal."; return
        }
        session = nil
        visiting = false; signupVerifier = nil
        message = ""
    }

    private func post(_ path: String, _ body: [String:String], token: String? = nil) async throws -> Data {
        guard let base = config["url"], let url = URL(string:base + path) else { throw URLError(.badURL) }
        var request = URLRequest(url:url,timeoutInterval:25)
        request.httpMethod = "POST"
        request.setValue(config["key"],forHTTPHeaderField:"apikey")
        request.setValue("application/json",forHTTPHeaderField:"Content-Type")
        if let token { request.setValue("Bearer " + token,forHTTPHeaderField:"Authorization") }
        request.httpBody = try JSONEncoder().encode(body)
        let (data,response) = try await URLSession.shared.data(for:request)
        guard let http = response as? HTTPURLResponse,(200..<300).contains(http.statusCode) else {
            let code = (try? JSONSerialization.jsonObject(with:data) as? [String:Any])?["error_code"] as? String
            switch code {
            case "email_not_confirmed": message = "Konfirmo emailin para se të hysh."
            case "invalid_credentials": message = "Emaili ose fjalëkalimi nuk është i saktë."
            case "over_email_send_rate_limit", "over_request_rate_limit": message = "Prit pak para se të provosh përsëri."
            case "weak_password": message = "Zgjidh një fjalëkalim më të fortë."
            default: break
            }
            throw URLError(.badServerResponse)
        }
        return data
    }

    func run(_ action: @escaping () async throws -> Void) {
        guard !busy else { return }
        busy = true
        message = ""
        Task {
            defer { busy = false }
            do { try await action() }
            catch { if message.isEmpty { message = "Veprimi dështoi. Kontrollo lidhjen dhe provo përsëri." } }
        }
    }

    private func challenge(_ verifier: String) -> String {
        Data(SHA256.hash(data:Data(verifier.utf8))).base64EncodedString()
            .replacingOccurrences(of:"+",with:"-").replacingOccurrences(of:"/",with:"_").replacingOccurrences(of:"=",with:"")
    }

    func email(_ address: String, password: String, register: Bool) async throws {
        googleStatus = ""
        var fields = ["email":address,"password":password]
        var path = "/auth/v1/token?grant_type=password"
        if register {
            path = "/auth/v1/signup?redirect_to=" + Self.callback
            let verifier = UUID().uuidString + UUID().uuidString
            signupVerifier = verifier
            fields["code_challenge"] = challenge(verifier)
            fields["code_challenge_method"] = "s256"
        }
        let data = try await post(path,fields)
        if register, let json = try JSONSerialization.jsonObject(with:data) as? [String:Any],
           json["refresh_token"] == nil {
            message = "Kontrollo emailin dhe hap lidhjen për të konfirmuar llogarinë. Pastaj hyr me fjalëkalimin tënd."
            return
        }
        try persist(JSONDecoder().decode(LoginSession.self,from:data))
    }

    func handleReturn(_ url: URL) {
        if googleVerifier != nil {
            guard url.scheme == "com.feridtola.mendja", url.host == "auth", url.path == "/callback" else { return }
            finishGoogle(url)
            return
        }
        guard session == nil, !busy, url.scheme == "com.feridtola.mendja",
              url.host == "auth", url.path == "/callback" else { return }
        guard let verifier = signupVerifier,
              let code = URLComponents(url:url,resolvingAgainstBaseURL:false)?.queryItems?.first(where:{$0.name == "code"})?.value else {
            message = "Kontrollo konfirmimin e emailit dhe hyr me fjalëkalimin tënd."
            return
        }
        signupVerifier = nil
        run { try await self.exchange(code,verifier) }
    }

    private func exchange(_ code: String,_ verifier: String) async throws {
        let data = try await post("/auth/v1/token?grant_type=pkce",["auth_code":code,"code_verifier":verifier])
        try persist(JSONDecoder().decode(LoginSession.self,from:data))
    }

    func deleteAccount() async throws {
        guard let session else { return }
        let data = try await post("/auth/v1/token?grant_type=refresh_token",["refresh_token":session.refresh_token])
        let updated = try JSONDecoder().decode(LoginSession.self,from:data)
        guard updated.user.id == session.user.id else { throw URLError(.userAuthenticationRequired) }
        try persist(updated)
        struct Access: Decodable { let access_token: String }
        let token = try JSONDecoder().decode(Access.self,from:data).access_token
        _ = try await post("/functions/v1/delete-account",[:],token:token)
        logout()
    }

    func presentationAnchor(for session: ASWebAuthenticationSession) -> ASPresentationAnchor {
        UIApplication.shared.connectedScenes.compactMap { ($0 as? UIWindowScene)?.keyWindow }.first ?? UIWindow()
    }

    private func finishGoogle(_ url: URL?) {
        guard let verifier = googleVerifier else { return }
        googleVerifier = nil
        browser?.cancel()
        browser = nil
        busy = false
        googleStatus = "Hyrja me Google nuk u përfundua. Provo përsëri."
        guard let url, url.scheme == "com.feridtola.mendja", url.host == "auth",
              url.path == "/callback", let parts = URLComponents(url:url,resolvingAgainstBaseURL:false) else { return }
        var fragment = URLComponents()
        fragment.percentEncodedQuery = parts.percentEncodedFragment?.replacingOccurrences(of:"?",with:"%3F")
        let items = (parts.queryItems ?? []) + (fragment.queryItems ?? [])
        if items.contains(where: { $0.name == "error" || $0.name == "error_code" || $0.name == "error_description" }) {
            googleStatus = "Hyrja me Google nuk është e disponueshme tani. Provo me email ose vazhdo si vizitor."
            #if DEBUG
            print("[Mendja Auth] OAuth callback error. Check Supabase Auth logs.")
            #endif
            return
        }
        guard let code = parts.queryItems?.first(where:{$0.name == "code"})?.value, !code.isEmpty else { return }
        googleStatus = "Po përfundon hyrja me Google…"
        run {
            do {
                try await self.exchange(code,verifier)
                self.googleStatus = ""
            } catch {
                self.googleStatus = "Sesioni me Google nuk u hap. Provo përsëri."
                #if DEBUG
                print("[Mendja Auth] Google session exchange or storage failed.")
                #endif
            }
        }
    }

    func oauth(_ provider: String) {
        guard !busy,let base = config["url"] else { return }
        let verifier = UUID().uuidString + UUID().uuidString
        let challenge = challenge(verifier)
        let scheme = "com.feridtola.mendja"
        var parts = URLComponents(string:base + "/auth/v1/authorize")!
        parts.queryItems = ["provider":provider,"redirect_to":scheme + "://auth/callback",
            "code_challenge":challenge,"code_challenge_method":"s256"].map { URLQueryItem(name:$0.key,value:$0.value) }
        signupVerifier = nil
        message = ""
        busy = true
        googleVerifier = verifier
        googleStatus = "Po pritet përgjigjja nga Google…"
        browser = ASWebAuthenticationSession(url:parts.url!,callbackURLScheme:scheme) { [weak self] url,_ in
            Task { @MainActor in
                guard let self, self.googleVerifier == verifier else { return }
                self.finishGoogle(url)
            }
        }
        browser?.presentationContextProvider = self
        if browser?.start() != true { finishGoogle(nil); googleStatus = "Shfletuesi nuk u hap." }
    }
}

struct AppEntry: View {
    @ObservedObject private var account = Account.shared
    @EnvironmentObject private var player: Player
    var body: some View {
        Group {
            if account.session != nil || account.visiting {
                Root().id(account.session?.user.id)
            } else {
                Welcome()
            }
        }
        .onOpenURL { account.handleReturn($0) }
        .onChange(of:account.session?.user.id) { _,_ in player.stop() }
    }
}

private struct Welcome: View {
    // These are standalone files in Copy Bundle Resources, outside the asset catalog.
    private static func artwork(_ filename: String, fallback: String) -> UIImage {
        let path = Bundle.main.bundleURL.appendingPathComponent(filename).path
        guard let image = UIImage(contentsOfFile:path) else {
            print("[Mendja] Missing welcome artwork: \(filename)")
            return UIImage(systemName:fallback) ?? UIImage()
        }
        return image.withRenderingMode(.alwaysOriginal)
    }

    private static let lake = artwork("Welcome.jpg", fallback:"moon.stars")
    private static let logo = artwork("Icon.png", fallback:"leaf")
    private static let google = artwork("GoogleMark.png", fallback:"g.circle")

    @ObservedObject private var account = Account.shared
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @ViewState private var glow = false
    private let night = Color(red:0.01,green:0.065,blue:0.14)
    private let tile = RoundedRectangle(cornerRadius:14,style:.continuous)
    @ViewState private var emailExpanded = false
    @ViewState private var register = false
    @ViewState private var address = ""
    @ViewState private var password = ""
    private var email: String { address.trimmingCharacters(in:.whitespacesAndNewlines) }

    private var scene: some View {
        Image(uiImage:Self.lake).resizable().aspectRatio(1,contentMode:.fit)
            .overlay {
                LinearGradient(colors:[.clear,night],startPoint:UnitPoint(x:0.5,y:0.76),endPoint:.bottom)
            }
            .overlay {
                if !reduceMotion {
                    GeometryReader { geo in
                        ForEach(0..<4,id:\.self) { i in
                            Circle().fill(.yellow).frame(width:4,height:4)
                                .shadow(color:.yellow,radius:5)
                                .opacity(glow ? 0.9 : 0.1)
                                .offset(y:glow ? -8 : 0)
                                .position(x:geo.size.width * [0.19,0.31,0.72,0.87][i],
                                          y:geo.size.height * [0.61,0.48,0.56,0.44][i])
                                .animation(.easeInOut(duration:2.4).repeatForever().delay(Double(i)*0.6),value:glow)
                        }
                    }.onAppear { glow = true }
                }
            }
            .overlay(alignment:.top) {
                HStack(spacing:10) {
                    Image(uiImage:Self.logo).resizable().frame(width:42,height:42)
                        .clipShape(RoundedRectangle(cornerRadius:11))
                    Text("Mendja").font(.title.bold())
                }.foregroundStyle(.white).shadow(radius:6).padding(.top,18)
            }
    }

    private func option(_ title: String, icon: String, background: Color, ink: Color) -> some View {
        HStack(spacing:12) {
            Group {
                if icon == "google" {
                    Image(uiImage:Self.google).resizable()
                } else {
                    Image(systemName:icon).font(.title3)
                }
            }.frame(width:22,height:22).accessibilityHidden(true)
            Text(title).font(.headline).fixedSize(horizontal:false,vertical:true)
            Spacer(minLength:0)
            if icon == "apple.logo" {
                Text("Së shpejti").font(.caption).padding(6).background(.white.opacity(0.13),in:Capsule())
            } else if icon == "envelope" {
                Image(systemName:emailExpanded ? "chevron.up" : "chevron.down")
            }
        }.padding(.horizontal,18).padding(.vertical,6).frame(minHeight:48)
            .foregroundStyle(ink).background(background,in:tile).contentShape(tile)
    }

    var body: some View {
        ScrollView {
            VStack(spacing:0) {
                scene
                Text("Mirë se erdhe").font(.largeTitle.weight(.heavy)).foregroundStyle(.white)
                    .multilineTextAlignment(.center).padding(.bottom,20)
                controls
            }.frame(maxWidth:520).frame(maxWidth:.infinity)
        }.scrollDismissesKeyboard(.interactively).background(night.ignoresSafeArea())
    }

    private var controls: some View {
        VStack(spacing:12) {
                Button { account.visit() } label: {
                    option("Vazhdo si vizitor",icon:"person",background:Color(red:0.58,green:1,blue:0.78),ink:night)
                }
                if account.enabled {
                    Button { account.oauth("google") } label: {
                        option("Vazhdo me Google",icon:"google",background:.white,ink:night)
                    }
                    if !account.googleStatus.isEmpty {
                        Text(account.googleStatus).font(.subheadline).foregroundStyle(accent)
                            .multilineTextAlignment(.center).accessibilityLabel(account.googleStatus)
                    }
                    option("Vazhdo me Apple",icon:"apple.logo",background:.white.opacity(0.15),ink:.white)
                        .accessibilityElement(children:.combine).accessibilityAddTraits(.isButton).disabled(true)
                    Button {
                        withAnimation(.easeInOut(duration:0.2)) { emailExpanded.toggle() }
                        if !emailExpanded { password = ""; account.message = "" }
                    } label: {
                        option("Vazhdo me Email",icon:"envelope",background:night,ink:.white)
                            .overlay(tile.stroke(.white.opacity(0.85)))
                    }.accessibilityValue(emailExpanded ? "Hapur" : "Mbyllur")
                    if emailExpanded {
                        Picker("Llogaria",selection:$register) {
                            Text("Hyr").tag(false)
                            Text("Regjistrohu").tag(true)
                        }.pickerStyle(.segmented)
                            .onChange(of:register) { _,_ in password = "" }
                        VStack(spacing:0) {
                            TextField("Email",text:$address).keyboardType(.emailAddress).textContentType(.emailAddress)
                                .textInputAutocapitalization(.never).autocorrectionDisabled().padding()
                            Divider()
                            SecureField("Fjalëkalimi",text:$password)
                                .textContentType(register ? .newPassword : .password).padding()
                        }.background(panelColor,in:RoundedRectangle(cornerRadius:16))
                        if register { Text("Përdor të paktën 8 karaktere.").font(.footnote).foregroundStyle(muted) }
                        Button {
                            let signup = register, input = password, mail = email
                            account.run {
                                try await account.email(mail,password:input,register:signup)
                                password = ""
                                register = false
                            }
                        } label: {
                            Text(register ? "Krijo llogarinë" : "Hyr me email").font(.subheadline.bold())
                                .frame(maxWidth:.infinity,minHeight:44).foregroundStyle(navy).background(accent,in:Capsule())
                        }.disabled(!email.contains("@") || password.isEmpty || (register && password.count < 8))
                    }
                    if account.busy { ProgressView() }
                    if !account.message.isEmpty { Text(account.message).foregroundStyle(accent) }
                } else { Text("Hyrja online nuk është konfiguruar ende.") }
                Text("Ditari dhe të preferuarat mbeten në këtë pajisje.").font(.footnote).foregroundStyle(muted)
        }.buttonStyle(.plain).disabled(account.busy).padding(.horizontal,22).padding(.bottom,24)
    }
}

private struct AccountSection: View {
    @ObservedObject private var account = Account.shared
    @ViewState private var confirmDelete = false
    var body: some View {
        Section("Llogaria") {
            if let session = account.session {
                Label(session.user.email ?? "Llogari aktive",systemImage:"person.crop.circle")
                Button("Dil nga llogaria") { account.logout() }
                Button("Fshi llogarinë",role:.destructive) { confirmDelete = true }
                    .confirmationDialog("Të fshihet llogaria? Të dhënat lokale mbeten në pajisje.",isPresented:$confirmDelete,titleVisibility:.visible) {
                        Button("Fshi përgjithmonë",role:.destructive) { account.run { try await account.deleteAccount() } }
                        Button("Anulo",role:.cancel) {}
                    }
            } else {
                Label("Vizitor",systemImage:"person")
                Button("Hyr ose regjistrohu") { account.visiting = false }
            }
            if account.busy { ProgressView() }
            if !account.message.isEmpty { Text(account.message).font(.footnote) }
        }.disabled(account.busy)
    }
}
