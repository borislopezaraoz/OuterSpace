import Cocoa

public class OuterSpace {

    private let name: String
    private let iconsPath: URL
    private var hud: HUD!

    init(outerSpacePath: URL, name: String) {
        self.name = name

        let webPath = outerSpacePath.appendingPathComponent("web")
        let htmlPath = webPath.appendingPathComponent("\(name)/index.html")
        self.iconsPath = webPath.appendingPathComponent("\(name)/img")
        let socketPath = outerSpacePath.appendingPathComponent("\(name).sock")

        // Initial setup
        AppIconExtractor.extractIcons(from: Aerospace.listApps(), to: iconsPath)

        // Start HUD + socket
        hud = HUD(html: htmlPath, callback: processMessageFromJS)
        SocketServer.start(path: socketPath.path, callback: sendMessageToJS)
    }

    // MARK: - Message Handling
    private func sendMessageToJS(_ rawMsg: String?) {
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

    private func processMessageFromJS(_ msg: [String: Any]) {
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
        Utils.runInBackground {
            AppIconExtractor.extractIcons(from: Aerospace.listApps(), to: self.iconsPath)
        }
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
        // doesn’t work without delay
        Utils.runAfterDelay(then)
    }
}
