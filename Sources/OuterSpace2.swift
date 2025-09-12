import Cocoa

public class OuterSpace2 {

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
        hud.sendMessageToJS(msg)
    }

    private func receiveMessageFromHUD(_ msg: [String: Any]) {
        switch msg["action"] as? String {
            case "show": show(msg["height"] as? Int)
            case "log": print("JS:", msg["object"] ?? "<empty>")
            case "exit": hud.exit()
            case "focusWindow": focusWindow(msg["windowId"] as? Int)
            case "focusWorkspace": focusWorkspace(msg["workspace"] as? String)
            default: print("Unknown or missing action:", msg["action"] ?? "<nil>")
        }
    }

    // MARK: - Action Handlers

    private func focusWindow(_ id: Int?) {
        guard let id else { return }
        withHUDProtection({ Aerospace.focusWindow(id) },
                          then: { self.hud.show(nil) })
    }

    private func focusWorkspace(_ workspace: String?) {
        guard let workspace else { return }
        withHUDProtection({ Aerospace.focusWorkspace(workspace) },
                          then: { self.hud.show(nil) })
    }

    private func show(_ height: Int?) {
        hud.show(height)
    }

    // MARK: - Utilities
    private func withHUDProtection(_ action: () -> Void, then: @escaping () -> Void) {
        hud.preventExit()
        action()
        Utils.runAfterDelay(then)
    }

}
