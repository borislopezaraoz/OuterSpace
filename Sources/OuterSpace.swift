import Cocoa

public class OuterSpace {

    private let name: String
    private let htmlPath: URL

    private var hud: HUD!

    public init(_ rootPath: URL, _ name: String) {
        self.name = name
        let webPath = rootPath.appendingPathComponent(name)
        self.htmlPath = webPath.appendingPathComponent("app.html")
    }

    public func start() {
        self.hud = HUD(html: htmlPath, callback: receiveMessageFromHUD)
        SocketServer.start(path: "/tmp/\(name).sock", callback: self.sendMessageToHUD)
    }

    // MARK: - Message Handling
    private func sendMessageToHUD(_ rawMsg: String?) {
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

    private func receiveMessageFromHUD(_ msg: [String: Any]) {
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
