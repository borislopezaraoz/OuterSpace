import Foundation

/// Interface to AeroSpace window manager commands with valid JSON responses
public enum Aerospace {
    
    // MARK: - Public API
    public static func focus(windowId: Int) {
        _ = run("aerospace focus --window-id \(windowId)")
    }

    public static func mainMode() {
        _ = run("aerospace mode main")
    }

    // MARK: - Private
    private static func run(_ command: String) -> String? {
        CommandRunner.run(command)
    }
}
