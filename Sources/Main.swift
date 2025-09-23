import Cocoa

@main
final class Main: NSObject, NSApplicationDelegate {

    private static let home = FileManager.default.homeDirectoryForCurrentUser
    private static let outerSpacePath = home.appendingPathComponent("OuterSpace")
    private static let webPath = outerSpacePath.appendingPathComponent("web")
    private static let iconsPath = webPath.appendingPathComponent("AppIcons")

    static func main() {
        print("OuterSpace starting...")

        do {
            try Utils.ensureFolder(outerSpacePath.path)
            try Utils.recreateBundleFolder(named: "web", to: webPath)
            try Utils.ensureFolder(iconsPath.path)
        } catch {
            print("OuterSpace failed to start: \(error)")
            exit(1)
        }

        AppIconExtractor.startExtraction(
            appListProvider: Aerospace.listApps, to: iconsPath)

        let server = SimpleHTTPServer()
        do {
            let url = try server.start(exposing: Main.webPath.path)
            print("Server running at \(url)")
        } catch {
            print("Failed to start server: \(error)")
        }

        let app = NSApplication.shared
        let delegate = Main()
        app.delegate = delegate
        app.run()
    }

    func applicationDidFinishLaunching(_ notification: Notification) {
        OuterSpace(Main.webPath, "OuterSpace").start()
        OuterSpace2(Main.webPath, "OuterSpace2").start()
        OuterSpace3(Main.webPath, "OuterSpace3").start()
        print("OuterSpace is ready!")
    }
}
