import Foundation

/// Interface to AeroSpace window manager commands with valid JSON responses
public struct Aerospace {
    
    // MARK: - Public API

    public static func listAllWindows() -> String? {
        list(.all)
    }

    public static func listFocusedWindow() -> String? {
        list(.focused)
    }

    public static func focus(windowId: Any) {
        let cmd = "aerospace focus --window-id \(windowId)"
        _ = CommandRunner.run(cmd)
    }

    public static func startListening(callback: @escaping (String) -> Void = { _ in }) {
        SocketServer.start(handler: callback)
    }

    // MARK: - Private

    private enum Scope: String {
        case all = "--all"
        case focused = "--focused"
    }

    private static let attributes = [
        "monitor-id", "workspace", "workspace-is-focused", "workspace-is-visible",
        "app-bundle-id", "app-name", "app-pid", "app-exec-path", "app-bundle-path",
        "window-id", "window-title", "window-is-fullscreen"
    ]

    private static func list(_ scope: Scope) -> String? {
        let format = attributes.map { "%{\($0)}" }.joined(separator: " ")
        let cmd = #"aerospace list-windows \#(scope.rawValue) --json --format "\#(format)""#
        return run(cmd)
    }

    private static func run(_ command: String) -> String? {
        CommandRunner.run(command)
    }
}
