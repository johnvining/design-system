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
        /// Server origin (scheme + host + resolved port).
        public var origin: URL
        /// Origin plus the optional path prefix from the base.
        public var baseURL: URL
        /// The path prefix kept from the base ("" when none).
        public var pathPrefix: String
        /// The port that will actually be used.
        public var effectivePort: Int
        /// Which value supplied the port: "override", "base-url",
        /// "default", or "scheme".
        public var portSource: String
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
        // A pasted bare host assumes https.
        let withScheme = trimmed.contains("://") ? trimmed : "https://" + trimmed
        guard var components = URLComponents(string: withScheme) else {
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
              components.user == nil, components.password == nil else {
            return .failure(.malformed)
        }
        if let port = components.port, !(1...65535).contains(port) {
            return .failure(.malformed)
        }
        var pathPrefix = components.path
        while pathPrefix.hasSuffix("/") { pathPrefix = String(pathPrefix.dropLast()) }
        if pathPrefix == "/" { pathPrefix = "" }
        let schemeDefault = scheme == "https" ? 443 : 80
        let explicitPort = components.port
        let effective = parsedPortOverride ?? explicitPort
            ?? defaultPort ?? schemeDefault
        let portSource = parsedPortOverride != nil ? "override"
            : explicitPort != nil ? "base-url"
            : defaultPort != nil ? "default" : "scheme"
        components.port = effective == schemeDefault ? nil : effective
        components.path = ""
        guard let origin = components.url else { return .failure(.malformed) }
        components.path = pathPrefix
        guard let baseURL = components.url else { return .failure(.malformed) }
        return .success(Resolved(origin: origin, baseURL: baseURL,
                                 pathPrefix: pathPrefix,
                                 effectivePort: effective,
                                 portSource: portSource))
    }

    public var resolved: Resolved? {
        if case .success(let value) = resolve() { return value }
        return nil
    }

    public var effectivePort: Int? { resolved?.effectivePort }
}

/// Outcome of a Test Connection probe. The probe verifies this
/// service's identity (its health answer), so no outcome says
/// "Connected" on any HTTP answer: a 401/404 from another
/// service, or a 200 from the wrong one, is `.wrongService`.
/// Failure kinds stay distinct — DNS, TLS, refused, timeout,
/// and HTTP status are never merged into one "unreachable".
public enum ConnectionTestOutcome: Equatable, Sendable {
    /// This service answered and verified its identity.
    /// `signedIn` is true when a password was accepted, or when
    /// the server needs no login and the probe ran signed out.
    case verified(signedIn: Bool)
    /// Something answered, but it is not this service.
    case wrongService(status: Int)
    /// This service rejected the entered password.
    case passwordRejected
    /// The service answered with a non-success HTTP status.
    case httpStatus(Int, attempted: String)

    public enum NetworkProblem: Equatable, Sendable {
        case dns, tls, refused, timeout, other

        public var label: String {
            switch self {
            case .dns: return "the host name didn't resolve (DNS)"
            case .tls: return "the TLS handshake failed"
            case .refused: return "the connection was refused"
            case .timeout: return "the request timed out"
            case .other: return "the network request failed"
            }
        }
    }
    case network(NetworkProblem, attempted: String)

    public var isFailure: Bool {
        if case .verified = self { return false }
        return true
    }

    public var message: String {
        switch self {
        case .verified(let signedIn):
            return signedIn
                ? "Connected — this is the right service and you're signed in."
                : "Connected — this is the right service."
        case .wrongService(let status):
            return "Something answered (HTTP \(status)), but it isn't this app's service."
        case .passwordRejected:
            return "This is the right service, but the password was rejected."
        case .httpStatus(let status, let attempted):
            return "The server at \(attempted) answered HTTP \(status)."
        case .network(let problem, let attempted):
            return "Couldn't reach \(attempted): \(problem.label)."
        }
    }

    /// Map a transport error to its distinct kind.
    public static func problem(for error: Error) -> NetworkProblem {
        guard let urlError = error as? URLError else { return .other }
        switch urlError.code {
        case .cannotFindHost, .dnsLookupFailed: return .dns
        case .secureConnectionFailed, .serverCertificateHasBadDate,
             .serverCertificateUntrusted, .serverCertificateHasUnknownRoot,
             .serverCertificateNotYetValid, .clientCertificateRejected,
             .clientCertificateRequired: return .tls
        case .cannotConnectToHost: return .refused
        case .timedOut: return .timeout
        default: return .other
        }
    }
}

/// One-time upgrade cleanup: delete any username or token value
/// an older version stored, rather than leaving it behind or
/// continuing to send it (docs/server-url.md). Apps call this
/// once on upgrade with their own legacy keys.
public enum LegacyCredentialCleanup {
    public static func deleteStored(keys: [String],
                                    from defaults: UserDefaults = .standard) {
        for key in keys { defaults.removeObject(forKey: key) }
    }
}
