import os
import Cocoa

private let SWITCHER = "Switcher"
private let log = PublicLogger(subsystem: OUTERSPACE, category: SWITCHER)

public class Switcher {

    private let webPath: URL
    private let html: URL

    private var hud: HUD!

    public init(_ webPath: URL) throws {
        self.webPath = webPath
        self.html = webPath.appendingPathComponent("/\(SWITCHER)/main/app.html")
        try Utils.ensureFileExists(self.html)
    }

    public func start() {
        self.hud = HUD(html: html, allowingReadAccessTo: webPath, callback: receiveMessageFromHUD)
        SocketServer.start(path: "/tmp/\(SWITCHER).sock", callback: self.sendMessageToHUD)
    }

    public func activate(start: Int) {
        let group = DispatchGroup()
        var windows: [[String: Any]]?
        var focusedWindowId: String?

        // Run listWindows() in background
        group.enter()
        DispatchQueue.global().async {
            windows = AeroSpace.listWindows()
            group.leave()
        }

        // Run getFocusedWindowId() in background
        group.enter()
        DispatchQueue.global().async {
            focusedWindowId = AeroSpace.getFocusedWindowId()
            group.leave()
        }

        // Wait for both tasks to finish
        group.notify(queue: .main) {
            let msg: [String: Any] = [
                "action": "windows",
                "windows": windows ?? [],
                "focusedWindowId": focusedWindowId ?? "",
                "start": start
            ]
            self.hud.sendMessageToJS(msg)
        }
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
        case "show": show(msg)
        case "log": log.info("JS: \(msg["text"] as? String ?? "<empty>")")
        case "hide": hud.hide()
        case "focus": focus(msg)
        default: log.error("Unknown action: \(msg["action"] as? String ?? "<nil>")")
        }
    }

    private func show(_ msg: [String: Any]) {
        hud.show(msg["height"] as? Int)
        printDelay(msg["start"] as? Int)
    }

    private func printDelay(_ start: Int?) {
        guard let start = start else { return }
        let end = Utils.timestamp()
        log.info("HUD delay: \(end - start) ms")
    }

    private func focus(_ msg: [String: Any]) {
        guard let value = msg["value"] as? [String: Any] else { return }
        guard let id = value["id"] as? String else { return }
        hud.hide()
        switch value["kind"] as? String {
        case "window": AeroSpace.focusWindow(id)
        case "workspace": AeroSpace.focusWorkspace(id)
        default: break
        }
    }

}
