import Cocoa

@main
final class Main: NSObject, NSApplicationDelegate {

    private static let home = FileManager.default.homeDirectoryForCurrentUser
    private static let outerSpacePath = home.appendingPathComponent("OuterSpace")
    private static let webPath = outerSpacePath.appendingPathComponent("web")

    static func main() {
        print("OuterSpace starting...")

        do {
            try Utils.recreateBundleFolder(named: "web", to: webPath)
        } catch {
            print("OuterSpace failed setting up web files: \(error)")
            exit(1)
        }

        let app = NSApplication.shared
        let delegate = Main()
        app.delegate = delegate
        app.run()
    }

    func applicationDidFinishLaunching(_ notification: Notification) {
        _ = OuterSpace(
            outerSpacePath: Main.outerSpacePath,
            name: "OuterSpace"
        )
        print("OuterSpace is ready!")
    }
}
