import Foundation

public enum Aerospace {
    
    public static func focus(windowId: Int) {
        _ = CommandRunner.run("aerospace focus --window-id \(windowId)")
    }

    public static func mainMode() {
        _ = CommandRunner.run("aerospace mode main")
    }

    public static func listApps() -> String? {
        return CommandRunner.run("aerospace list-apps --format '%{app-bundle-path}'")
    }

}
