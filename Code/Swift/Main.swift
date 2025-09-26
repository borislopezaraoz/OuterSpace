import os
import Cocoa

private let log = PublicLogger(subsystem: "OuterSpace", category: "Main")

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

    static func main() {
        log.info("OuterSpace starting...")

        do {
            try Utils.ensureFolder(iconsPath.path)
            try Utils.ensureFileExists(outerSpace3HTMLPath)
        } catch {
            log.error("OuterSpace failed to start: \(error)")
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
        log.info("OuterSpace is ready!")
    }
}
