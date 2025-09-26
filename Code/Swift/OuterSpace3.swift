import os
import Cocoa

private let logger = Logger(subsystem: "OuterSpace", category: "OuterSpace3")

public class OuterSpace3 {

    private let name: String
    private let htmlPath: URL

    private var hud: HUD!

    public init(_ name: String, _ htmlPath: URL) {
        self.name = name
        self.htmlPath = htmlPath
    }

    public func start() {
        self.hud = HUD(html: htmlPath, callback: receiveMessageFromHUD)
        SocketServer.start(path: "/tmp/\(name).sock", callback: self.sendMessageToHUD)
    }

    // MARK: - Message Handling

    private func sendMessageToHUD(_ rawMsg: String?) {
        guard let rawMsg else {
            logger.error("No message to send")
            return
        }
        guard let msg = Utils.jsonStringToDictionary(rawMsg) else {
            logger.error("Invalid JSON string: \(rawMsg)")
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
        default: logger.error("Unknown action: \(msg["action"] as? String ?? "<nil>")")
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
        logger.info("JS: \(msg["text"] as? String ?? "<empty>")")
    }

    private func show(_ msg: [String: Any]) {
        let height = msg["height"] as? Int
        hud.show(height)
    }
}
