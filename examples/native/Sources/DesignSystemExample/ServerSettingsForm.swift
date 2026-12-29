import SwiftUI

/// The one settings form every app shows (design-system
/// `docs/server-url.md`): base URL + optional port override,
/// derived-port line, inline validation, identity-verifying
/// Test Connection, Reset to Default, and — only where the
/// server has login — a password-only section. No username
/// field and no token field, ever. Apps vendor this shape and
/// wire `test`/`onSave` to their own client; the draft never
/// retargets the live client before Save.
public struct ServerSettingsForm: View {
    /// Password-only login wiring for servers that require it.
    /// Pass `nil` (the default) for a server with no login: the
    /// section is hidden entirely, never shown disabled. There
    /// is no username field and no token field, ever.
    public struct Login {
        public var isSignedIn: Bool
        /// Sign in with the entered password.
        public var onSignIn: (String) -> Void
        public var onSignOut: () -> Void

        public init(isSignedIn: Bool,
                    onSignIn: @escaping (String) -> Void,
                    onSignOut: @escaping () -> Void) {
            self.isSignedIn = isSignedIn
            self.onSignIn = onSignIn
            self.onSignOut = onSignOut
        }
    }

    @State private var base: String
    @State private var portOverride: String
    @State private var password = ""
    @State private var testOutcome: ConnectionTestOutcome?
    @State private var testing = false
    @State private var confirmingReset = false

    private let defaultPort: Int?
    /// Identity-verifying probe against the *draft* origin: it
    /// reports `.verified` only for this service's own health
    /// answer, never "Connected" on any HTTP response.
    private let test: (URL) async -> ConnectionTestOutcome
    private let onSave: (ServerURLConfig) -> Void
    private let onReset: () -> Void
    private let login: Login?

    public init(
        initial: ServerURLConfig,
        test: @escaping (URL) async -> ConnectionTestOutcome,
        onSave: @escaping (ServerURLConfig) -> Void,
        onReset: @escaping () -> Void,
        login: Login? = nil
    ) {
        _base = State(initialValue: initial.base)
        _portOverride = State(initialValue: initial.portOverride)
        defaultPort = initial.defaultPort
        self.test = test
        self.onSave = onSave
        self.onReset = onReset
        self.login = login
    }

    private var draft: ServerURLConfig {
        ServerURLConfig(base: base, portOverride: portOverride,
                        defaultPort: defaultPort)
    }

    public var body: some View {
        Form {
            Section("Server") {
                TextField(ServerURLConfig.placeholder, text: $base)
                    .textContentType(.URL)
                    .autocorrectionDisabled()
                    #if os(iOS)
                    .keyboardType(.URL)
                    .textInputAutocapitalization(.never)
                    #endif
                TextField(defaultPort.map { "Port override (default \($0))" }
                            ?? "Port override (optional)",
                          text: $portOverride)
                    .autocorrectionDisabled()
                    #if os(iOS)
                    .keyboardType(.numberPad)
                    .textInputAutocapitalization(.never)
                    #endif
                switch draft.resolve() {
                case .success(let resolved):
                    Text("Port \(resolved.effectivePort) from \(resolved.portSource) · \(resolved.baseURL.absoluteString)")
                        .font(.system(size: DS.Text.xs, design: .monospaced))
                        .foregroundStyle(DS.Color.muted)
                case .failure(let problem) where draft.isConfigured:
                    Text(problem.message)
                        .font(.system(size: DS.Text.xs))
                        .foregroundStyle(DS.Color.danger)
                case .failure:
                    EmptyView()
                }
                HStack {
                    Button(testing ? "Testing…" : "Test connection") {
                        guard let resolved = draft.resolved else { return }
                        testing = true
                        testOutcome = nil
                        Task {
                            testOutcome = await test(resolved.baseURL)
                            testing = false
                        }
                    }
                    .disabled(testing || draft.resolved == nil)
                    Button("Reset") { confirmingReset = true }
                    Spacer()
                    Button("Save") { onSave(draft) }
                        .disabled(draft.resolved == nil)
                }
                if let testOutcome {
                    // Failure text is not muted.
                    Text(testOutcome.message)
                        .font(.system(size: DS.Text.xs))
                        .foregroundStyle(testOutcome.isFailure
                                         ? DS.Color.danger : DS.Color.muted)
                }
            }
            if let login {
                Section("Login") {
                    if login.isSignedIn {
                        Text("Signed in.")
                            .font(.system(size: DS.Text.xs))
                            .foregroundStyle(DS.Color.muted)
                        Button("Sign Out") {
                            password = ""
                            login.onSignOut()
                        }
                    } else {
                        SecureField("Password", text: $password)
                            .textContentType(.password)
                            .autocorrectionDisabled()
                            #if os(iOS)
                            .textInputAutocapitalization(.never)
                            #endif
                        Button("Sign In") {
                            login.onSignIn(password)
                            password = ""
                        }
                        .disabled(password.isEmpty)
                    }
                }
            }
        }
        .confirmationDialog(
            "Reset server settings to the default?",
            isPresented: $confirmingReset
        ) {
            Button("Reset", role: .destructive) {
                base = ""
                portOverride = ""
                password = ""
                testOutcome = nil
                onReset()
            }
        }
    }
}

/// Gallery: tokens and the standard components at a glance, in
/// the OS light or dark appearance (there is no theme toggle).
/// Render it narrow and wide before shipping an adoption.
public struct DesignSystemGallery: View {
    public init() {}

    public var body: some View {
        List {
            Section("Colors") {
                swatch("ink", DS.Color.ink)
                swatch("muted", DS.Color.muted)
                swatch("accent", DS.Color.accent)
                swatch("danger", DS.Color.danger)
                swatch("success", DS.Color.success)
                swatch("warning", DS.Color.warning)
            }
            Section("Type") {
                Text("Reading lg").font(.system(size: DS.Text.lg))
                Text("UI md").font(.system(size: DS.Text.md))
                Text("Detail sm muted")
                    .font(.system(size: DS.Text.sm))
                    .foregroundStyle(DS.Color.muted)
            }
            Section("Selection") {
                Text("Selected row — system selection, never an accent bar")
                    .listRowBackground(nativeSelection)
                Text("Plain row")
            }
            Section("States") {
                Text("Nothing here yet.")
                    .foregroundStyle(DS.Color.muted)
                Text("Couldn't load. The state you're in, next to its control.")
                    .foregroundStyle(DS.Color.danger)
            }
        }
        .background(DS.Color.background)
    }

    private var nativeSelection: Color {
        #if os(macOS)
        Color(nsColor: .unemphasizedSelectedContentBackgroundColor)
        #else
        Color(uiColor: .secondarySystemFill)
        #endif
    }

    private func swatch(_ name: String, _ color: Color) -> some View {
        HStack(spacing: 8) {
            Rectangle().fill(color).frame(width: 18, height: 18)
                .overlay(Rectangle().stroke(DS.Color.hairline))
            Text(name).font(.system(size: DS.Text.md))
        }
    }
}
