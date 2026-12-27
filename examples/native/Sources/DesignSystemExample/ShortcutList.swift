import SwiftUI

/// One registry binding, as the app's shortcut registry records
/// it (docs/shortcuts.md: one registry for bindings and the
/// list). `page` is "Universal" for the cross-page bindings or
/// the owning page's name.
public struct ShortcutEntry: Hashable, Sendable {
    public var action: String
    public var shortcut: String
    public var page: String

    public init(action: String, shortcut: String, page: String) {
        self.action = action
        self.shortcut = shortcut
        self.page = page
    }
}

/// A titled group of shortcut rows for the help list.
public struct ShortcutSection: Identifiable, Hashable, Sendable {
    public var title: String
    public var rows: [ShortcutEntry]

    public var id: String { title }

    public init(title: String, rows: [ShortcutEntry]) {
        self.title = title
        self.rows = rows
    }
}

/// Builds the help list from registry entries: the Universal
/// section first, then each page in the order its first entry
/// appears in the registry — the same list the bindings drive,
/// so help can never advertise a key nothing implements or hide
/// one that works (v0.41.0 shortcut-list spec).
public enum ShortcutListModel {
    public static func sections(from entries: [ShortcutEntry]) -> [ShortcutSection] {
        var order: [String] = []
        var byPage: [String: [ShortcutEntry]] = [:]
        for entry in entries {
            if byPage[entry.page] == nil { order.append(entry.page) }
            byPage[entry.page, default: []].append(entry)
        }
        let pages = order.sorted { a, b in
            if a == "Universal" { return true }
            if b == "Universal" { return false }
            return order.firstIndex(of: a)! < order.firstIndex(of: b)!
        }
        return pages.compactMap { page in
            guard let rows = byPage[page], !rows.isEmpty else { return nil }
            return ShortcutSection(title: page, rows: rows)
        }
    }
}

/// The shortcut help list: one section per page, Universal
/// first, shortcut in monospaced type at the trailing edge.
public struct ShortcutListView: View {
    public var sections: [ShortcutSection]

    public init(sections: [ShortcutSection]) {
        self.sections = sections
    }

    public init(entries: [ShortcutEntry]) {
        self.sections = ShortcutListModel.sections(from: entries)
    }

    public var body: some View {
        List {
            ForEach(sections) { section in
                Section(section.title) {
                    ForEach(section.rows, id: \.self) { row in
                        HStack {
                            Text(row.action)
                            Spacer()
                            Text(row.shortcut)
                                .font(.system(.body, design: .monospaced))
                                .foregroundStyle(.secondary)
                        }
                    }
                }
            }
        }
    }
}
