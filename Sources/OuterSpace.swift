import Cocoa

public class OuterSpace {

    private let name: String
    private let htmlPath: URL
    private let iconsPath: URL

    private var hud: HUD!

    public init(_ rootPath: URL, _ name: String) {
        self.name = name
        let webPath = rootPath.appendingPathComponent(name)
        self.htmlPath = webPath.appendingPathComponent("app.html")
        self.iconsPath = webPath.appendingPathComponent("img")
    }

    public func start() {
        AppIconExtractor.extractIcons(from: Aerospace.listApps(), to: self.iconsPath)
        self.hud = HUD(html: htmlPath, callback: processMessageFromJS)
        SocketServer.start(path: "/tmp/\(name).sock", callback: self.sendMessageToJS)
    }

    // MARK: - Message Handling
    private func sendMessageToJS(_ rawMsg: String?) {
        guard let rawMsg else {
            print("No message to send")
            return
        }
        guard let msg = Utils.jsonStringToDictionary(rawMsg) else {
            print("Invalid JSON string: \(rawMsg)")
            return
        }

        // Ignore focus while HUD is visible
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
            AppIconExtractor.extractIcons(from: Aerospace.listApps(), to: self.iconsPath)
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
                          then: { _ = CommandRunner.run(self.name) })
    }

    // MARK: - Utilities
    private func withHUDProtection(_ action: () -> Void, then: @escaping () -> Void) {
        hud.preventExit()
        action()
        Utils.runAfterDelay(then)
    }
}
