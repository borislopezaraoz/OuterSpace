import Cocoa

@main
final class MainApp: NSObject, NSApplicationDelegate {
    private var hud: HUD!

    static func main() {
        AppIconExtractor.extractIcons(Aerospace.listApps() ?? "")
        let app = NSApplication.shared
        let delegate = MainApp()
        app.delegate = delegate
        app.run()
    }

    func applicationDidFinishLaunching(_ notification: Notification) {
        print("OuterSpace starting...")
        hud = HUD(html: "web/index.html", callback: processMessageFromJS)
        SocketServer.start(path: "/tmp/OuterSpace.sock", callback: hud.sendMessageToJS)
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
