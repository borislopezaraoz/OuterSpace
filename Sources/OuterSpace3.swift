import Cocoa

public class OuterSpace3 {

    private let name: String
    private let htmlPath: URL

    private var hud: HUD!

    public init(_ rootPath: URL, _ name: String) {
        self.name = name
        let webPath = rootPath.appendingPathComponent(name)
        self.htmlPath = webPath.appendingPathComponent("main/app.html")
    }

    public func start() {
        self.hud = HUD(html: htmlPath, callback: receiveMessageFromHUD)
        SocketServer.start(path: "/tmp/\(name).sock", callback: self.sendMessageToHUD)
        self.hud.show(nil)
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
        self.hud.sendMessageToJS(msg)
    }

    private func receiveMessageFromHUD(_ msg: [String: Any]) {
        switch msg["action"] as? String {
            case "show": show(msg)
            case "log": log(msg)
            case "exit": exit()
            case "focusNode": focusNode(msg)
            default: print("Unknown action:", msg["action"] ?? "<nil>")
        }
    }

    private func focusNode(_ msg: [String: Any]) {
        guard let node = msg["node"] as? [String: Any] else { return }
        switch node["kind"] as? String {
            case "window": focusWindow(node)
            case "workspace": focusWorkspace(node)
            default: break
        }
    }

    private func focusWindow(_ node: [String: Any]) {
        guard let id = node["id"] as? Int else { return }
        exit()
        Aerospace.focusWindow(id)
    }

    private func focusWorkspace(_ node: [String: Any]) {
        guard let name = node["name"] as? String else { return }
        exit()
        Aerospace.focusWorkspace(name)
    }

    private func exit() {
        hud.exit()
    }

    private func log(_ msg: [String: Any]) {
        let text = msg["text"] ?? "<empty>"
        print("JS: \(text)")
    }

    private func show(_ msg: [String: Any]) {
        let height = msg["height"] as? Int
        hud.show(height)
    }
}
