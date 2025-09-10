import Cocoa

@main
final class Main: NSObject, NSApplicationDelegate {

    private static let home = FileManager.default.homeDirectoryForCurrentUser

    // PATHS
    private static let outerSpacePath = home.appendingPathComponent("OuterSpace")
    private static let webPath = outerSpacePath.appendingPathComponent("web")

    private static let htmlPath = webPath.appendingPathComponent("legacy/index.html")
    private static let iconsPath = webPath.appendingPathComponent("legacy/img")

    private static let socketPath = outerSpacePath.appendingPathComponent("OuterSpace.sock")

    private static let outerSpaceScript = "OuterSpace"

    private var hud: HUD!

    // MARK: - Entry Point
    static func main() {
        print("OuterSpace starting...")

        do {
            try Utils.recreateBundleFolder(named: "web", to: webPath)
        } catch {
            print("OuterSpace failed setting up web files: \(error)")
            exit(1)
        }

        AppIconExtractor.extractIcons(from: Aerospace.listApps(), to: iconsPath)

        let app = NSApplication.shared
        let delegate = Main()
        app.delegate = delegate
        app.run()
    }

    // MARK: - Lifecycle
    func applicationDidFinishLaunching(_ notification: Notification) {
        hud = HUD(html: Main.htmlPath, callback: processMessageFromJS)
        SocketServer.start(path: Main.socketPath.path, callback: sendMessageToJS)
        print("OuterSpace is ready!")
    }

    // MARK: - Message Handling

    private func sendMessageToJS(_ rawMsg: String?) {
        guard let rawMsg else {
            print("No message to send");
            return
        }
        guard let msg = Utils.jsonStringToDictionary(rawMsg) else {
            print("Invalid JSON string: \(rawMsg)");
            return
        }
        // we ignore focus changes while HUD is visible
        switch msg["action"] as? String {
            case "focus-changed": if hud.isVisible() { return }
            default: break
        }
        hud.sendMessageToJS(msg)
    }

    private func processMessageFromJS(_ msg: [String: Any]) {
        switch msg["action"] as? String {
            case "show": show(msg["height"] as? Int)
            case "exit": hud.exit()
            case "log": print("JS:", msg["object"] ?? "<empty>")
            case "focus": focus(msg["windowId"] as? Int)
            case "close": close(msg["windowId"] as? Int)
            case "mode": Aerospace.mode(msg["mode"] as? String)
            case nil: print("Missing action in message")
            case let unknown?: print("Unknown action:", unknown)
        }
    }

    // MARK: - Action Handlers
    private func show(_ height: Int?) {
        Utils.runInBackground {
            AppIconExtractor.extractIcons(from: Aerospace.listApps(), to: Main.iconsPath)
        }
        hud.show(height)
    }

    private func focus(_ id: Int?) {
        guard let id else { return }
        withHUDProtection({ Aerospace.focus(windowId: id) },
                          then: { self.hud.show(nil) })
    }

    private func close(_ id: Int?) {
        guard let id else { return }
        withHUDProtection({ Aerospace.close(windowId: id) },
                          then: { _ = CommandRunner.run(Main.outerSpaceScript) })
    }

    // MARK: - Utilities

    /// HUD exits when it loses focus but we want to prevent that when HUD loses
    /// focus because of a user action while using OuterSpace (focus or close windows)
    private func withHUDProtection(_ action: () -> Void, then: @escaping () -> Void) {
        hud.preventExit()
        action()
        // doesn't work without delay ¯\_(ツ)_/¯
        Utils.runAfterDelay(then)
    }

}
