import SwiftUI

/// One cross-app destination, mirroring `model/app-nav.mjs`
/// (APP_NAV) exactly: same ids, lowercase labels, and hostname-
/// relative suffixes. No app keeps a local copy with different
/// contents; an app outside this set shows no list of its own.
public struct AppDestination: Identifiable, Hashable, Sendable {
    public var id: String
    public var label: String
    /// "" (same origin root), a path on the same origin
    /// ("/articles"), or a default port with optional path
    /// (":8443", ":8443/?view=handoff").
    public var suffix: String

    public init(id: String, label: String, suffix: String) {
        self.id = id
        self.label = label
        self.suffix = suffix
    }
}

/// The canonical destination registry (contract:
/// docs/app-nav.md). Hrefs are built at runtime from the
/// current server's protocol and hostname, so no hostname ever
/// appears in code.
public enum AppNavigation {
    public static let destinations: [AppDestination] = [
        AppDestination(id: "home", label: "home", suffix: ":8449/home"),
        AppDestination(id: "handoff", label: "handoff", suffix: ":8443/?view=handoff"),
        AppDestination(id: "commonplace", label: "commonplace", suffix: ""),
        AppDestination(id: "read-later", label: "read later", suffix: "/articles"),
        AppDestination(id: "timer", label: "timer", suffix: "/timer"),
        AppDestination(id: "edition", label: "edition", suffix: "/edition"),
        AppDestination(id: "writing", label: "writing", suffix: "/writing"),
        AppDestination(id: "intention", label: "intention", suffix: ":8443"),
        AppDestination(id: "daily", label: "daily", suffix: ":8444"),
        AppDestination(id: "nutrition", label: "nutrition", suffix: ":8445"),
        AppDestination(id: "loose-ends", label: "loose ends", suffix: ":8447"),
        AppDestination(id: "dashboard", label: "dashboard", suffix: ":8449"),
    ]

    /// Runtime href for one destination, from the current
    /// server's protocol and hostname. A bare port suffix gets
    /// a trailing slash (mirrors `appNavHref`).
    public static func href(for destination: AppDestination,
                            protocol scheme: String = "https",
                            hostname: String) -> URL? {
        guard !hostname.isEmpty else { return nil }
        var suffix = destination.suffix
        if suffix.hasPrefix(":"), !suffix.dropFirst().contains("/") {
            suffix += "/"
        }
        return URL(string: "\(scheme)://\(hostname)\(suffix.isEmpty ? "/" : suffix)")
    }
}

/// "Go to" menu over the canonical registry: every destination
/// except the current app, opened against the app's own server
/// host. Apps outside the registry never show this.
public struct AppDestinationPicker: View {
    /// Registry id of the running app (excluded from the menu).
    public var currentAppId: String
    /// Host of the app's configured server (no scheme, no port).
    public var hostname: String
    public var scheme: String = "https"

    @Environment(\.openURL) private var openURL

    public init(currentAppId: String, hostname: String, scheme: String = "https") {
        self.currentAppId = currentAppId
        self.hostname = hostname
        self.scheme = scheme
    }

    public var body: some View {
        Menu("Go to") {
            ForEach(AppNavigation.destinations.filter { $0.id != currentAppId }) { destination in
                Button(destination.label) {
                    if let url = AppNavigation.href(for: destination,
                                                    protocol: scheme,
                                                    hostname: hostname) {
                        openURL(url)
                    }
                }
            }
        }
        .disabled(hostname.isEmpty)
    }
}
