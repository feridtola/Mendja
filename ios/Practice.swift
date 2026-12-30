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
            AccountSection()
            NavigationLink("Ditari privat") { Journal() }
            NavigationLink("Të preferuarat") { Tracks(title:"Të preferuarat",rows:lib.all.filter{lib.personal.hearts.contains($0.id)}) }
            DailySettings()
            Section("Privatësia") {
                Text("Si vizitor mund ta përdorësh Mendja pa internet. Hyrja është me zgjedhje. Supabase përpunon të dhënat e llogarisë për identifikim. Ditari, të preferuarat dhe cilësimet ruhen vetëm në pajisje. Nuk përdorim gjurmim ose reklama. Zgjedhja e humorit nuk ruhet në disk. iOS verifikon identitetin për ditarin. Aplikacioni nuk merr të dhëna biometrike. Kujtesat lokale janë me zgjedhje.")
                Button("Fshi të dhënat lokale",role:.destructive) { confirm = true }.disabled(lib.scheduling)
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
    @Published var sentTo = ""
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
        sentTo = ""
    }

    func logout() {
        let result = SecItemDelete(store as CFDictionary)
        guard result == errSecSuccess || result == errSecItemNotFound else {
            message = "Nuk u fshi sesioni lokal."; return
        }
        session = nil
        sentTo = ""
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
            catch { message = "Veprimi dështoi. Kontrollo lidhjen ose kodin dhe provo përsëri." }
        }
    }

    func email(_ address: String, code: String) async throws {
        if sentTo.isEmpty {
            _ = try await post("/auth/v1/otp",["email":address])
            sentTo = address
        } else {
            let data = try await post("/auth/v1/verify",["email":sentTo,"token":code,"type":"email"])
            try persist(JSONDecoder().decode(LoginSession.self,from:data))
        }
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

    func oauth(_ provider: String) {
        guard !busy,let base = config["url"] else { return }
        let verifier = UUID().uuidString + UUID().uuidString
        let challenge = Data(SHA256.hash(data:Data(verifier.utf8))).base64EncodedString()
            .replacingOccurrences(of:"+",with:"-").replacingOccurrences(of:"/",with:"_").replacingOccurrences(of:"=",with:"")
        let scheme = "com.feridtola.mendja"
        var parts = URLComponents(string:base + "/auth/v1/authorize")!
        parts.queryItems = ["provider":provider,"redirect_to":scheme + "://auth/callback",
            "code_challenge":challenge,"code_challenge_method":"s256"].map { URLQueryItem(name:$0.key,value:$0.value) }
        message = ""
        busy = true
        browser = ASWebAuthenticationSession(url:parts.url!,callbackURLScheme:scheme) { [weak self] url,_ in
            Task { @MainActor in
                guard let self else { return }
                self.browser = nil
                self.busy = false
                guard let url else { return }
                guard url.scheme == scheme,url.host == "auth",url.path == "/callback",
                      let code = URLComponents(url:url,resolvingAgainstBaseURL:false)?.queryItems?.first(where:{$0.name == "code"})?.value else {
                    self.message = "Hyrja nuk u përfundua."; return
                }
                self.run {
                    let data = try await self.post("/auth/v1/token?grant_type=pkce",["auth_code":code,"code_verifier":verifier])
                    try self.persist(JSONDecoder().decode(LoginSession.self,from:data))
                }
            }
        }
        browser?.presentationContextProvider = self
        if browser?.start() != true { busy = false; browser = nil; message = "Shfletuesi nuk u hap." }
    }
}

private struct AccountSection: View {
    @ObservedObject private var account = Account.shared
    @ViewState private var address = ""
    @ViewState private var code = ""
    @ViewState private var confirmDelete = false
    @ViewState private var expanded = false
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
                DisclosureGroup("Hyr ose regjistrohu",isExpanded:$expanded) {
                    if account.enabled {
                        Button("Vazhdo me Apple") { account.oauth("apple") }
                        Button("Vazhdo me Google") { account.oauth("google") }
                        if account.sentTo.isEmpty {
                            TextField("Email",text:$address).keyboardType(.emailAddress).textContentType(.emailAddress)
                                .textInputAutocapitalization(.never).autocorrectionDisabled()
                            Button("Dërgo kodin") { account.run { try await account.email(address.trimmingCharacters(in:.whitespacesAndNewlines),code:"") } }
                                .disabled(!address.contains("@"))
                        } else {
                            Text("Shkruaj kodin dërguar në " + account.sentTo)
                            TextField("Kodi",text:$code).keyboardType(.numberPad).textContentType(.oneTimeCode)
                            Button("Verifiko kodin") { account.run { try await account.email("",code:code) } }.disabled(code.isEmpty)
                            Button("Ndrysho emailin") { code = ""; account.sentTo = "" }
                        }
                    } else { Text("Hyrja online nuk është konfiguruar ende.") }
                    Button("Vazhdo si vizitor") { expanded = false; account.sentTo = ""; code = ""; address = ""; account.message = "" }
                }
            }
            if account.busy { ProgressView() }
            if !account.message.isEmpty { Text(account.message).font(.footnote) }
        }.disabled(account.busy).onChange(of:account.session?.user.id) { _,_ in
            expanded = false; code = ""; address = ""
        }
    }
}
