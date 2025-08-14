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

    private func processMessageFromJS(_ message: [String: Any]) -> Any? {
        guard let action = message["action"] as? String else {
            print("Missing action in message")
            return nil
        }

        switch action {
        case "list-all-windows":
            return Aerospace.listAllWindows()

        case "show":
            hud.show(message["height"] as? Int)
            return nil

        case "hide":
            hud.hide()
            return nil

        case "log":
            // TODO print any object?
            print("JS:", (message["msg"] as? String) ?? "<no message>")
            return nil

        case "focus-window":
            guard let id = message["windowId"] else { return nil }
            hud.preventHide()
            Aerospace.focus(windowId: id)
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.05) {
                self.hud.show(nil)
            }
            return nil

        case "focus-and-hide":
            guard let id = message["windowId"] else { return nil }
            Aerospace.focus(windowId: id)
            hud.hide()
            return nil

        default:
            print("Unknown action:", action)
            return nil
        }
    }
}
