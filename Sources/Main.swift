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
        hud = HUD(messageCallback: makeMessageCallback())
        Aerospace.startListening { [unowned self] message in
            hud.sendToJavaScript(message)
        }
    }

    private func makeMessageCallback() -> ([String: Any]) -> Any? {
        { [unowned self] message in
            guard let action = message["action"] as? String else {
                print("Missing action in message")
                return nil
            }

            switch action {
            case "list-all-windows":
                return Aerospace.listAllWindows()

            case "show":
                let height = message["height"] as? Int
                self.hud.show(height)
                return nil

            case "hide":
                self.hud.hide()
                return nil

            case "log":
                if let msg = message["msg"] as? String {
                    print("JS:", msg)
                }
                return nil

            case "focus-window":
                guard let id = message["window-id"] else { return nil }
                self.hud.preventHide()
                Aerospace.focus(windowId: id)
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.05) {
                    self.hud.show(nil)
                }
                return nil

            case "focus-and-hide":
                guard let id = message["window-id"] else { return nil }
                Aerospace.focus(windowId: id)
                self.hud.hide()
                return nil

            default:
                print("Unknown action:", action)
                return nil
            }
        }
    }
}
