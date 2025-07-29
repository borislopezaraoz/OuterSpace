import Foundation

/// Interface to AeroSpace window manager commands with valid JSON responses
public struct Aerospace {
    
    // MARK: - Public API

    public static func listAllWindows() -> Any {
        list(.all)
    }

    public static func listFocusedWindow() -> Any {
        list(.focused)
    }

    public static func focus(windowId: Any) {
        let cmd = "aerospace focus --window-id \(windowId)"
        _ = CommandRunner.run(cmd)
    }

    public static func startListening() {
        SocketServer.start { msg in
            print("Received message: \(msg)")
        }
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

    private static func list(_ scope: Scope) -> Any {
        let format = attributes.map { "%{\($0)}" }.joined(separator: " ")
        let cmd = #"aerospace list-windows \#(scope.rawValue) --json --format "\#(format)""#
        return run(cmd)
    }

    private static func run(_ command: String) -> Any {
        guard
            let output = CommandRunner.run(command),
            let data = output.data(using: .utf8),
            let json = try? JSONSerialization.jsonObject(with: data)
        else {
            return []
        }
        return json
    }
}
