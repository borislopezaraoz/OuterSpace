import os
import Cocoa

private let SWITCHER = "Switcher"
private let log = PublicLogger(subsystem: OUTERSPACE, category: SWITCHER)

public class Switcher {

    private let webPath: URL
    private let html: URL
    private let dataURL: URL
    private let data: Any?

    private var hud: HUD!

    public init(_ webPath: URL) throws {
        self.webPath = webPath
        self.html = webPath.appendingPathComponent("\(SWITCHER)/main/app.html")
        try Utils.ensureFileExists(self.html)
        self.dataURL = webPath.appendingPathComponent("\(SWITCHER)/data.json")
        do {
            self.data = try Utils.loadJSON(from: dataURL)
        } catch {
            self.data = nil
            log.info("no previous data loaded")
        }
    }

    public func start() {
        self.hud = HUD(html: html, allowingReadAccessTo: webPath, callback: receiveMessageFromHUD)
    }

    public func activate(start: Int) {
        Task {
            let msg = await Utils.concurrentDict([
                "action": { "windows" },
                "windows": { AeroSpace.listWindows() },
                "focusedWindowId": { AeroSpace.getFocusedWindowId() },
                "start": { start },
                "data": { self.data as Any }
            ])
            printLatency(from: start, "Data fetch")
            await self.hud.sendMessageToJS(msg)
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
        Task { await self.hud.sendMessageToJS(msg) }
    }

    private func receiveMessageFromHUD(_ msg: [String: Any]) {
        switch msg["action"] as? String {
        case "show": show(msg)
        case "log": log.info("JS: \(msg["text"] as? String ?? "<empty>")")
        case "hide": hud.hide()
        case "focus": focus(msg)
        case "save": save(msg)
        case "ready": activate(start: 0) // TODO measure time to start correctly
        default: log.error("Unknown action: \(msg["action"] as? String ?? "<nil>")")
        }
    }

    private func show(_ msg: [String: Any]) {
        hud.show(msg["height"] as? Int)
        if let start = msg["start"] as? Int {
            printLatency(from: start, "HUD display")
        }
    }

    private func printLatency(from start: Int, _ label: String) {
        let now = Utils.timestamp()
        log.info("\(label): \(now - start) ms")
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

    private func save(_ msg: [String: Any]) {
        guard let data = msg["data"] else { return }
        do {
            try Utils.saveJSON(to: self.dataURL, data: data)
            log.info("Data saved to \(self.dataURL.path)")
        } catch {
            log.error("❌ Failed to save data to \(self.dataURL.path): \(error)")
        }
    }

}
