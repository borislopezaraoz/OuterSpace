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
        self.hud = HUD(html: htmlPath,
                       allowingReadAccessTo: htmlPath.deletingLastPathComponent().deletingLastPathComponent(),
                       callback: receiveMessageFromHUD)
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
        case "show": show(msg)
        case "log": log(msg)
        case "exit": exit()
        case "focusNode": focusNode(msg)
        default: print("Unknown action:", msg["action"] ?? "<nil>")
        }
    }

    private func focusNode(_ msg: [String: Any]) {
        guard let node = msg["node"] as? [String: Any] else { return }
        guard let id = node["id"] as? String else { return }
        exit()
        switch node["kind"] as? String {
        case "window": Aerospace.focusWindow(id)
        case "workspace": Aerospace.focusWorkspace(id)
        default: break
        }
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
