import Foundation

/// The standard server form every app's settings show (design-system
/// `docs/server-url.md`), vendored per app like the design tokens:
/// a server base URL plus an optional port override. Port precedence
/// is override field > port in the base URL > the app's default port
/// > the scheme default. An empty (or placeholder) base is
/// **unconfigured**: the app prompts for setup and makes no request.
/// No token field exists anywhere: outside-service tokens live
/// on the server and the client never asks for one.
public struct ServerURLConfig: Equatable, Sendable {
    public var base: String
    public var portOverride: String
    /// The app's one documented default port.
    public var defaultPort: Int?

    /// Each app passes its one documented default port — the
    /// only port literal allowed in the app target.
    public init(base: String = "", portOverride: String = "",
                defaultPort: Int? = nil) {
        self.base = base
        self.portOverride = portOverride
        self.defaultPort = defaultPort
    }

    /// Placeholder shown in an empty field — never a real host.
    /// A stored value with this host counts as unconfigured.
    public static let placeholder = "https://example.invalid"
    public static let placeholderHost = "example.invalid"

    public enum Problem: Error, Equatable, Sendable {
        case unconfigured
        case malformed
        case missingScheme
        case missingHost
        case invalidPortOverride

        public var message: String {
            switch self {
            case .unconfigured: return "No server set yet."
            case .malformed: return "That URL isn't valid."
            case .missingScheme: return "Start with https:// or http://."
            case .missingHost: return "Enter the server host."
            case .invalidPortOverride: return "Port must be a number from 1 to 65535."
            }
        }
    }

    public struct Resolved: Equatable, Sendable {
        /// Server origin (base + resolved port).
        public var origin: URL
        /// The port that will actually be used.
        public var effectivePort: Int
    }

    public var isConfigured: Bool {
        let trimmed = base.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return false }
        return URL(string: trimmed)?.host != Self.placeholderHost
    }

    public var parsedPortOverride: Int? {
        let raw = portOverride.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !raw.isEmpty, let value = Int(raw), (1...65535).contains(value),
              raw.allSatisfy(\.isNumber) else { return nil }
        return value
    }

    public func resolve() -> Result<Resolved, Problem> {
        var trimmed = base.trimmingCharacters(in: .whitespacesAndNewlines)
        while trimmed.hasSuffix("/") { trimmed = String(trimmed.dropLast()) }
        guard !trimmed.isEmpty else { return .failure(.unconfigured) }
        let overrideText = portOverride.trimmingCharacters(in: .whitespacesAndNewlines)
        if !overrideText.isEmpty, parsedPortOverride == nil {
            return .failure(.invalidPortOverride)
        }
        guard var components = URLComponents(string: trimmed) else {
            return .failure(.malformed)
        }
        guard let scheme = components.scheme?.lowercased(),
              scheme == "http" || scheme == "https" else {
            return .failure(.missingScheme)
        }
        guard let host = components.host, !host.isEmpty else {
            return .failure(.missingHost)
        }
        guard host != Self.placeholderHost else { return .failure(.unconfigured) }
        guard components.query == nil, components.fragment == nil,
              components.user == nil, components.password == nil,
              components.path.isEmpty || components.path == "/" else {
            return .failure(.malformed)
        }
        if let port = components.port, !(1...65535).contains(port) {
            return .failure(.malformed)
        }
        let schemeDefault = scheme == "https" ? 443 : 80
        let effective = parsedPortOverride ?? components.port
            ?? defaultPort ?? schemeDefault
        components.port = effective == schemeDefault ? nil : effective
        components.path = ""
        guard let origin = components.url else { return .failure(.malformed) }
        return .success(Resolved(origin: origin, effectivePort: effective))
    }

    public var resolved: Resolved? {
        if case .success(let value) = resolve() { return value }
        return nil
    }

    public var effectivePort: Int? { resolved?.effectivePort }
}

/// Outcome of a Test Connection probe: any HTTP answer proves the
/// server is reachable at the attempted host/port.
public enum ConnectionTestOutcome: Equatable, Sendable {
    case reachable(status: Int)
    case unreachable(attempted: String)

    public var message: String {
        switch self {
        case .reachable: return "Connected."
        case .unreachable(let attempted):
            return "Couldn't reach \(attempted)."
        }
    }
}
