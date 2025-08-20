import Cocoa

@main
final class MainApp: NSObject, NSApplicationDelegate {
    private var hud: HUD!

    static func main() {
        let app = NSApplication.shared
        let delegate = MainApp()
        app.delegate = delegate
        app.run()
    }

    func applicationDidFinishLaunching(_ notification: Notification) {
        print("OuterSpace starting...")
        let htmlPath = setupWeb()
        hud = HUD(html: htmlPath, callback: processMessageFromJS)
        SocketServer.start(path: "/tmp/OuterSpace.sock", callback: hud.sendMessageToJS)
    }

    private func setupWeb() -> String {
        let fileManager = FileManager.default
        let tmpWeb = URL(fileURLWithPath: "/tmp/OuterSpace/web")
        if !fileManager.fileExists(atPath: tmpWeb.path) {
            try? fileManager.createDirectory(at: tmpWeb, withIntermediateDirectories: true)
        }

        if let bundleWeb = Bundle.main.resourceURL?.appendingPathComponent("web") {
            let contents = (try? fileManager.contentsOfDirectory(at: bundleWeb, includingPropertiesForKeys: nil)) ?? []
            for file in contents {
                let dest = tmpWeb.appendingPathComponent(file.lastPathComponent)
                try? fileManager.removeItem(at: dest) // ensure overwrite
                try? fileManager.copyItem(at: file, to: dest)
            }
        }

        AppIconExtractor.extractIcons(Aerospace.listApps() ?? "")
        return tmpWeb.appendingPathComponent("index.html").path
    }

    private func processMessageFromJS(_ message: [String: Any]) {
        guard let action = message["action"] as? String else {
            print("Missing action in message")
            return
        }
        switch action {
        case "show": hud.show(message["height"] as? Int)
        case "exit": hud.exit()
        case "log": print("JS:", message["object"] ?? "<empty>")
        case "focus":
            guard let id = message["windowId"] as? Int else { return }
            hud.preventExit()
            Aerospace.focus(windowId: id)
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.05) {
                self.hud.show(nil)
            }
        default: print("Unknown action:", action)
        }
    }
}
