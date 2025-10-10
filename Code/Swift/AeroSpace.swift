import Foundation

public enum AeroSpace {

    private static let aerospace = "/opt/homebrew/bin/aerospace"

    public static func listWindows() -> [[String: Any]] {
        let format = "%{workspace}%{app-name}%{window-id}%{window-title}"
        let cmd = "list-windows --monitor focused --json --format \(format)"
        let windows: [[String: Any]]? = run(cmd).flatMap { try? Utils.parseJSON($0) }
        return windows ?? []
    }

    public static func getFocusedWindowId() -> String {
        return run("list-windows --focused --format %{window-id}") ?? ""
    }

    public static func focusWindow(_ windowId: String) {
        _ = run("focus --window-id \(windowId)")
    }

    public static func focusWorkspace(_ workspace: String) {
        _ = run("workspace --fail-if-noop \(workspace)")
    }

    public static func listApps() -> [[String: Any]] {
        let cmd = "list-apps --format %{app-name}%{app-bundle-path} --json"
        let apps: [[String: Any]]? = run(cmd).flatMap { try? Utils.parseJSON($0) }
        return apps ?? []
    }

    public static func closeWindow(_ windowId: Int) {
        _ = run("close --quit-if-last-window --window-id \(windowId)")
    }

    public static func modeMain() {
        mode("main")
    }

    public static func modeOuterSpace() {
        mode("OuterSpace")
    }

    private static func mode(_ mode: String) {
        _ = run("mode \(mode)")
    }

    private static func run(_ cmd: String) -> String? {
        return CommandRunner.run("\(aerospace) \(cmd)")
    }
}
