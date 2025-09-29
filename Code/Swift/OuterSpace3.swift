import os
import Cocoa

private let log = PublicLogger(subsystem: "OuterSpace", category: "OuterSpace3")

public class OuterSpace3 {

    private let name: String
    private let html: URL
    private let accessURL: URL

    private var hud: HUD!

    public init(name: String, html: URL, allowingReadAccessTo accessURL: URL) {
        self.name = name
        self.html = html
        self.accessURL = accessURL
    }

    public func start() {
        self.hud = HUD(html: html, allowingReadAccessTo: accessURL, callback: receiveMessageFromHUD)
        SocketServer.start(path: "/tmp/\(name).sock", callback: self.sendMessageToHUD)
    }

    // MARK: - Message Handling

    private func sendMessageToHUD(_ rawMsg: String?) {
        guard let rawMsg else {
            log.error("No message to send")
            return
        }
        guard let msg = Utils.jsonStringToDictionary(rawMsg) else {
            log.error("Invalid JSON string: \(rawMsg)")
            return
        }
        self.hud.sendMessageToJS(msg)
    }

    private func receiveMessageFromHUD(_ msg: [String: Any]) {
        switch msg["action"] as? String {
        case "show": hud.show(msg["height"] as? Int)
        case "log": log.info("JS: \(msg["text"] as? String ?? "<empty>")")
        case "exit": hud.exit()
        case "focusNode": focusNode(msg)
        default: log.error("Unknown action: \(msg["action"] as? String ?? "<nil>")")
        }
    }

    private func focusNode(_ msg: [String: Any]) {
        guard let node = msg["node"] as? [String: Any] else { return }
        guard let id = node["id"] as? String else { return }
        hud.exit()
        switch node["kind"] as? String {
        case "window": Aerospace.focusWindow(id)
        case "workspace": Aerospace.focusWorkspace(id)
        default: break
        }
    }

}
