import Cocoa

@main
final class Main: NSObject, NSApplicationDelegate {

    private static let home = FileManager.default.homeDirectoryForCurrentUser
    private static let outerSpacePath = home.appendingPathComponent("OuterSpace")

    static func main() {
        print("OuterSpace starting...")

        do {
            try Utils.recreateBundleFolder(named: "web", to: outerSpacePath)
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
        let outerSpace = OuterSpace(Main.outerSpacePath, "OuterSpace")
        outerSpace.start()
        print("OuterSpace is ready!")
    }
}
