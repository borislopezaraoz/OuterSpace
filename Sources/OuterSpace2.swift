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
            case nil: print("Missing action in message")
            case let unknown?: print("Unknown action:", unknown)
        }
    }

    // MARK: - Action Handlers
    private func show(_ height: Int?) {
        hud.show(height)
    }

}
