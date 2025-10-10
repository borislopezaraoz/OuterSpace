import os
import Cocoa

private let SWITCHER = "Switcher"
private let log = PublicLogger(subsystem: OUTERSPACE, category: SWITCHER)

public class Switcher {

    private let webPath: URL
    private let basePath: URL
    private let html: URL
    private let state: URL
    private let defaultState: URL
    private var hud: HUD!

    public init(_ webPath: URL) throws {
        self.webPath = webPath
        self.basePath = Utils.append(webPath, SWITCHER)
        self.html = Utils.append(basePath, "main/app.html")
        try Utils.ensureFileExists(self.html)
        self.defaultState = Utils.append(basePath, "default.json")
        try Utils.ensureFileExists(self.defaultState)
        self.state = Utils.append(basePath, "state.json")
    }

    public func start() {
        self.hud = HUD(html: html, allowingReadAccessTo: webPath, callback: receiveMessageFromHUD)
    }

    public func activate(start: Int, firstActivation: Bool = false) {
        Task {
            var msgDict: [String: () -> Any] = [
                "action": { "windows" },
                "windows": { AeroSpace.listWindows() },
                "focusedWindowId": { AeroSpace.getFocusedWindowId() },
                "start": { start }
            ]

            // TODO move this to init -> fail if no valid initial state
            if firstActivation {
                msgDict["state"] = {
                    do {
                        return try Utils.loadJSONWithFallback(self.state, self.defaultState)
                    } catch {
                        log.error("Failed to load state: \(error)")
                        return [:]
                    }
                }
            }

            let msg = await Utils.concurrentDict(msgDict)
            printLatency(from: start, "Data fetch")
            await self.hud.sendMessageToJS(msg)
        }
    }

    // MARK: - Message Handling

    private func sendMessageToHUD(_ rawMsg: String?) {
        guard let msg: [String: Any] = rawMsg.flatMap({ try? Utils.parseJSON($0) }) else {
            log.error("Invalid or missing JSON message: \(rawMsg ?? "nil")")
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
        case "ready": activate(start: 0, firstActivation: true) // TODO measure time to start correctly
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
        guard let data = msg["state"] else { return }
        do {
            try Utils.saveJSON(data: data, to: state)
            log.info("State saved to \(state.path)")
        } catch {
            log.error("❌ Failed to save state to \(state.path): \(error)")
        }
    }

}
