import os
import Cocoa

@main
final class Main: NSObject, NSApplicationDelegate {

    private static let home = FileManager.default.homeDirectoryForCurrentUser
    private static let outerSpacePath = home.appendingPathComponent("OuterSpace")
    private static let webPath = outerSpacePath.appendingPathComponent("web")
    private static let iconsPath = webPath.appendingPathComponent("AppIcons")

    private static let OUTERSPACE3 = "OuterSpace3"
    // TODO outerspace3 won't be able to read app icons
    // outerspace3 needs access to app icons, give access to all web?
    // app.html convention or explicit?
    private static let outerSpace3HTMLPath =
        webPath.appendingPathComponent("/\(OUTERSPACE3)/main/app.html")

    private static let subsystem = Bundle.main.bundleIdentifier ?? "com.yourname.OuterSpace"
    static let log = Logger(subsystem: subsystem, category: "Main")

    static func main() {
        print(Bundle.main.bundleIdentifier)
        log.info("\("OuterSpace XXXX...", privacy: .public)")

        do {
            try Utils.ensureFolder(iconsPath.path)
            try Utils.ensureFileExists(outerSpace3HTMLPath)
        } catch {
            print("OuterSpace failed to start: \(error)")
            exit(1)
        }

        AppIconExtractor.startExtraction(
            appListProvider: Aerospace.listApps, to: iconsPath)

        let app = NSApplication.shared
        let delegate = Main()
        app.delegate = delegate
        app.run()
    }

    func applicationDidFinishLaunching(_ notification: Notification) {
        OuterSpace2(Main.webPath, "OuterSpace2").start()
        OuterSpace3(Main.OUTERSPACE3, Main.outerSpace3HTMLPath).start()
        Main.log.info("OuterSpace is ready!")
    }
}
