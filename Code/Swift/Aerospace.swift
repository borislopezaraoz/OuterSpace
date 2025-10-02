import Foundation

public enum Aerospace {

    public static func listWindows() -> [[String: Any]] {
        let format = "%{workspace} %{workspace-is-focused} %{app-name} %{window-id} %{window-title}"
        let cmd = "aerospace list-windows --monitor focused --json --format '\(format)'"
        return CommandRunner.run(cmd).flatMap(Utils.jsonStringToArray) ?? []
    }

    public static func focusWindow(_ windowId: String) {
        _ = CommandRunner.run("aerospace focus --window-id \(windowId)")
    }

    public static func focusWorkspace(_ workspace: String) {
        _ = CommandRunner.run("aerospace workspace --fail-if-noop \(workspace)")
    }

    public static func mainMode() {
        mode("main")
    }

    public static func mode(_ mode: String?) {
        guard let mode else { return }
        _ = CommandRunner.run("aerospace mode \(mode)")
    }

    public static func listApps() -> [[String: Any]] {
        let cmd = "aerospace list-apps --format '%{app-name} %{app-bundle-path}' --json"
        return CommandRunner.run(cmd).flatMap(Utils.jsonStringToArray) ?? []
    }

    public static func closeWindow(_ windowId: Int) {
        let cmd = "aerospace close --quit-if-last-window --window-id \(windowId)"
        _ = CommandRunner.run(cmd)
    }

}
