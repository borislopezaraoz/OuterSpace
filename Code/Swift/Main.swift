import os
import Cocoa

private let log = PublicLogger(subsystem: "OuterSpace", category: "Main")

@main
final class Main: NSObject, NSApplicationDelegate {

    private static let home = FileManager.default.homeDirectoryForCurrentUser
    private static let outerSpacePath = home.appendingPathComponent("OuterSpace")
    private static let webPath = outerSpacePath.appendingPathComponent("web")
    private static let iconsPath = webPath.appendingPathComponent("AppIcons")

    private static let OUTERSPACE = "OuterSpace"
    private static let outerSpaceHTMLPath =
        webPath.appendingPathComponent("/\(OUTERSPACE)/main/app.html")

    static func main() {
        log.info("======================")
        log.info("OuterSpace starting...")
        log.info("======================")

        do {
            try Utils.ensureFolder(iconsPath.path)
            try Utils.ensureFileExists(outerSpaceHTMLPath)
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
        OuterSpace(name: Main.OUTERSPACE, html: Main.outerSpaceHTMLPath,
                    allowingReadAccessTo: Main.webPath).start()
        log.info("OuterSpace is ready!")
    }

    func applicationShouldHandleReopen(_ sender: NSApplication,
                                       hasVisibleWindows flag: Bool) -> Bool {
        log.info("OuterSpace reopened (via open -a or Dock)")
        log.info("\(Aerospace.listWindows())")
        return true
    }

}
