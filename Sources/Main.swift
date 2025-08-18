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
        hud = HUD(html: "index.html", callback: processMessageFromJS)
        SocketServer.start(path: "/tmp/OuterSpace.sock", callback: hud.sendMessageToJS)
    }

    // TODO this function doesn't need to return anything
    private func processMessageFromJS(_ message: [String: Any]) {
        guard let action = message["action"] as? String else {
            print("Missing action in message")
            return
        }

        switch action {
        case "show":
            hud.show(message["height"] as? Int)

        case "hide":
            hud.hide()

        // TODO on error hide
        case "log":
            print("JS:", message["object"] ?? "<empty>")

        case "focus":
            guard let id = message["id"] as? Int else { return }
            hud.preventHide()
            Aerospace.focus(windowId: id)
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.05) {
                self.hud.show(nil)
            }

        case "focus-and-hide":
            guard let id = message["id"] as? Int else { return }
            Aerospace.focus(windowId: id)
            hud.hide()

        default:
            print("Unknown action:", action)
        }
    }
}
