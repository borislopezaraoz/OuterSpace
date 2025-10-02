import Foundation

public enum AeroSpace {

    private static let aerospace = "/opt/homebrew/bin/aerospace"

    public static func listWindows() -> [[String: Any]] {
        let format = "%{workspace}%{workspace-is-focused}%{app-name}%{window-id}%{window-title}"
        let cmd = "\(aerospace) list-windows --monitor focused --json --format \(format)"
        return CommandRunner.run(cmd).flatMap(Utils.jsonStringToArray) ?? []
    }

    public static func getFocusedWindowId() -> String {
        let cmd = "\(aerospace) list-windows --focused --format %{window-id}"
        return CommandRunner.run(cmd) ?? ""
    }

    public static func focusWindow(_ windowId: String) {
        _ = CommandRunner.run("\(aerospace) focus --window-id \(windowId)")
    }

    public static func focusWorkspace(_ workspace: String) {
        _ = CommandRunner.run("\(aerospace) workspace --fail-if-noop \(workspace)")
    }

    public static func listApps() -> [[String: Any]] {
        let cmd = "\(aerospace) list-apps --format %{app-name}%{app-bundle-path} --json"
        return CommandRunner.run(cmd).flatMap(Utils.jsonStringToArray) ?? []
    }

    public static func closeWindow(_ windowId: Int) {
        let cmd = "\(aerospace) close --quit-if-last-window --window-id \(windowId)"
        _ = CommandRunner.run(cmd)
    }

}
