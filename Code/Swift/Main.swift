import os
import Cocoa

public  let OUTERSPACE = "OuterSpace"

private let userHome = FileManager.default.homeDirectoryForCurrentUser
private let osHome = userHome.appendingPathComponent(OUTERSPACE)
private let webPath = osHome.appendingPathComponent("Web")
private let iconsPath = webPath.appendingPathComponent("AppIcons")

private let log = PublicLogger(subsystem: OUTERSPACE, category: "Main")

@main
final class Main: NSObject, NSApplicationDelegate {

    private static var switcher: Switcher!

    static func main() {
        log.info("===== OuterSpace starting...")

        do {
            try Utils.ensureFolder(webPath.path)
            try Utils.ensureFolder(iconsPath.path)
            switcher = try Switcher(webPath)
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
        Self.switcher.start()
        log.info("===== OuterSpace is ready!")
    }

    func applicationShouldHandleReopen(_ sender: NSApplication,
                                       hasVisibleWindows flag: Bool) -> Bool {
        log.info("===== OuterSpace activated")
        log.info("\(Aerospace.listWindows())")
        return true
    }

}
