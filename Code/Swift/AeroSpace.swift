import Foundation

public enum AeroSpace {

    private static let aerospace = "/opt/homebrew/bin/aerospace"

    public static func listWindows() -> [[String: Any]] {
        let format = "%{workspace}%{workspace-is-focused}%{app-name}%{window-id}%{window-title}"
        let cmd = "list-windows --monitor focused --json --format \(format)"
        return run(cmd).flatMap(Utils.jsonStringToArray) ?? []
    }

    public static func getFocusedWindowId() -> String {
        let cmd = "list-windows --focused --format %{window-id}"
        return run(cmd) ?? ""
    }

    public static func focusWindow(_ windowId: String) {
        _ = run("focus --window-id \(windowId)")
    }

    public static func focusWorkspace(_ workspace: String) {
        _ = run("workspace --fail-if-noop \(workspace)")
    }

    public static func listApps() -> [[String: Any]] {
        let cmd = "list-apps --format %{app-name}%{app-bundle-path} --json"
        return run(cmd).flatMap(Utils.jsonStringToArray) ?? []
    }

    public static func closeWindow(_ windowId: Int) {
        let cmd = "close --quit-if-last-window --window-id \(windowId)"
        _ = run(cmd)
    }

    public static func modeMain() {
        mode("main")
    }

    public static func modeOuterSpace() {
        mode("OuterSpace")
    }

    private static func mode(_ mode: String?) {
        guard let mode else { return }
        _ = run("mode \(mode)")
    }

    private static func run(_ cmd: String) -> String? {
        return CommandRunner.run("\(aerospace) \(cmd)")
    }
}
