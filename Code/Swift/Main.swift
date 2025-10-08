import Foundation
import Cocoa

public let OUTERSPACE = "OuterSpace"

private let userHome = FileManager.default.homeDirectoryForCurrentUser
private let osHome = userHome.appendingPathComponent(OUTERSPACE)
private let webPath = osHome.appendingPathComponent("Web")
private let iconsPath = webPath.appendingPathComponent("AppIcons")

private let log = PublicLogger(subsystem: OUTERSPACE, category: "Main")

@main
final class Main: NSObject, NSApplicationDelegate {

    private static var switcher: Switcher!
    private static var isShuttingDown = false

    static func main() {
        log.info("===== \(OUTERSPACE) starting...")

        do {
            try Utils.ensureFolder(osHome)
            try Utils.ensureFolder(webPath)
            try Utils.ensureFolder(iconsPath)
            switcher = try Switcher(webPath)
        } catch {
            print("\(OUTERSPACE) failed to start: \(error)")
            log.error("\(OUTERSPACE) failed to start: \(error)")
            exit(1)
        }

        AppIconExtractor.startExtraction(
            appListProvider: AeroSpace.listApps, to: iconsPath)

        // register SIGTERM handler
        signal(SIGTERM, sigtermHandler)

        let app = NSApplication.shared
        let delegate = Main()
        app.delegate = delegate
        app.run()
    }

    func applicationDidFinishLaunching(_ notification: Notification) {
        Self.switcher.start()
        log.info("===== \(OUTERSPACE) is ready!")
        // TODO this doesn't work most of the times because swift is faster to send the JSON
        // the web page is not loaded yet
        // quick/ugly fix -> small delay here
        // nice fix -> when web page is ready it pulls list of windows
        // https://chatgpt.com/share/68e37205-795c-8005-afe4-2301b4dad39e
        Self.switcher.activate(start: Utils.timestamp())
    }

    func applicationShouldHandleReopen(_ sender: NSApplication,
                                       hasVisibleWindows flag: Bool) -> Bool {
        Self.switcher.activate(start: Utils.timestamp())
        return true
    }

    func applicationWillTerminate(_ notification: Notification) {
        Self.cleanupAndExit()
    }

    static func cleanupAndExit() {
        guard !isShuttingDown else { return }
        isShuttingDown = true
        log.info("\(OUTERSPACE) exiting...")
        // TODO switcher needs a public method saveState
        // switcher?.saveState()
    }
}

// --- global C-compatible SIGTERM handler ---
let sigtermHandler: @convention(c) (Int32) -> Void = { _ in
    Main.cleanupAndExit()
    exit(0)
}
