import Cocoa

@main
final class Main: NSObject, NSApplicationDelegate {

    private static let home = FileManager.default.homeDirectoryForCurrentUser
    private static let outerSpacePath = home.appendingPathComponent("OuterSpace")
    private static let webPath = outerSpacePath.appendingPathComponent("web")
    private static let iconsDir = webPath.appendingPathComponent("AppIcons")

    static func main() {
        print("OuterSpace starting...")

        do {
            try Utils.recreateBundleFolder(named: "web", to: webPath)
            try Utils.ensureFolder(Main.iconsDir.path)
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

        AppIconExtractor.startExtraction(appListProvider: Aerospace.listApps, to: Main.iconsDir)

        let outerSpace = OuterSpace(Main.webPath, "OuterSpace")
        outerSpace.start()
        print("OuterSpace is ready!")
    }
}
