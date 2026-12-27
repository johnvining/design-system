import SwiftUI

/// Modifier-hold shortcut hints (design-system keyboard rule):
/// hints stay hidden until Command or Control is physically
/// held, then every control that has a shortcut shows it inline
/// as "Label Shortcut" — exactly one space, no parentheses.
/// Controls without a shortcut never grow a hint element, so
/// nothing shifts layout when hints appear in place (the label
/// text itself is the only thing that changes).
@MainActor
public final class ModifierHoldState: ObservableObject {
    @Published public private(set) var hintsRevealed = false

    public init() {}

    public func update(command: Bool, control: Bool) {
        // Apple keyboards always provide Command; Control is
        // the fallback for keyboards without one.
        let revealed = command || control
        if revealed != hintsRevealed { hintsRevealed = revealed }
    }

    #if os(macOS)
    private var monitor: Any?

    /// Track physical modifier holds for the whole window.
    public func startMacMonitor() {
        guard monitor == nil else { return }
        monitor = NSEvent.addLocalMonitorForEvents(matching: .flagsChanged) { [weak self] event in
            guard let self else { return event }
            let flags = event.modifierFlags.intersection(.deviceIndependentFlagsMask)
            Task { @MainActor in
                self.update(command: flags.contains(.command),
                            control: flags.contains(.control))
            }
            return event
        }
    }

    public func stopMacMonitor() {
        if let monitor { NSEvent.removeMonitor(monitor) }
        monitor = nil
        if hintsRevealed { hintsRevealed = false }
    }
    #endif
}

/// "Label" normally; "Label Shortcut" while hints are revealed.
/// On iOS there is no modifier hold, so callers pass the current
/// hardware-keyboard modifier state or leave hints hidden.
public func hintedLabel(_ title: String, shortcut: String?, revealed: Bool) -> String {
    guard revealed, let shortcut else { return title }
    return "\(title) \(shortcut)"
}
