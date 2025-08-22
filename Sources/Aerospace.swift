import Foundation

public enum Aerospace {
    
    public static func focus(windowId: Int) {
        _ = CommandRunner.run("aerospace focus --window-id \(windowId)")
    }

    public static func mainMode() {
        mode("main")
    }

    public static func mode(_ mode: String?) {
        if let mode = mode { _ = CommandRunner.run("aerospace mode \(mode)") }
    }

    public static func listApps() -> [[String: Any]]? {
        let command = "aerospace list-apps --format '%{app-name} %{app-bundle-path}' --json"
        return CommandRunner.run(command).flatMap(Utils.jsonStringToArray)
    }

    public static func close(windowId: Int) {
        _ = CommandRunner.run("aerospace close --quit-if-last-window --window-id \(windowId)")
    }

}
