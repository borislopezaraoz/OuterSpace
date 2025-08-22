import Cocoa

@main
final class Main: NSObject, NSApplicationDelegate {

    private static let outerSpacePath = "/tmp/OuterSpace"
    private static let webPath = "\(outerSpacePath)/web"
    private static let htmlPath = "\(webPath)/index.html"
    private static let iconsPath = "\(webPath)/img"
    private static let socketPath = "\(outerSpacePath)/OuterSpace.sock"
    private static let outerSpaceScript = "OuterSpace"

    private var hud: HUD!

    // MARK: - Entry Point
    static func main() {
        print("OuterSpace starting...")
        
        do {
            try Utils.copyBundleFolder(named: "web", to: webPath)
            try Utils.ensureFolder(iconsPath)
        } catch {
            print("Failed to start: \(error)")
            exit(1)
        }
        AppIconExtractor.extractIcons(to: iconsPath)
        
        let app = NSApplication.shared
        let delegate = Main()
        app.delegate = delegate
        app.run()
    }

    // MARK: - Lifecycle
    func applicationDidFinishLaunching(_ notification: Notification) {
        hud = HUD(html: Main.htmlPath, callback: processMessageFromJS)
        SocketServer.start(path: Main.socketPath, callback: hud.sendMessageToJS)
    }

    // MARK: - Message Handling
    private func processMessageFromJS(_ message: [String: Any]) {
        guard let action = message["action"] as? String else {
            print("Missing action in message")
            return
        }
        switch action {
        case "show":
            // TODO run this on new window? aerospace callback
            Utils.runInBackground {
                AppIconExtractor.extractIcons(to: Main.iconsPath)
            }
            hud.show(message["height"] as? Int)

        case "exit": hud.exit()

        case "log": print("JS:", message["object"] ?? "<empty>")

        case "focus":
            if let id = windowId(from: message) {
                runPreventingExit({ Aerospace.focus(windowId: id) },
                    then: { self.hud.show(nil) })
            }

        case "close":
            if let id = windowId(from: message) {
                runPreventingExit({ Aerospace.close(windowId: id) },
                    then: { _ = CommandRunner.run(Main.outerSpaceScript) })
            }

        case "mode": Aerospace.mode(message["mode"] as? String)

        default:
            print("Unknown action:", action)
        }
    }

    // MARK: - Utilities

    private func windowId(from message: [String: Any]) -> Int? {
        message["windowId"] as? Int
    }

    private func runPreventingExit(_ action: () -> Void, then: @escaping () -> Void = {}) {
        hud.preventExit()
        action()
        Utils.runWithDelay { then() }
    }

}
