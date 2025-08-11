import Cocoa

final class AppDelegate: NSObject, NSApplicationDelegate {
    private var hud: HUD?

    func applicationDidFinishLaunching(_ notification: Notification) {
        print("OuterSpace starting...")
        hud = HUD(messageCallback: makeMessageCallback())
        Aerospace.startListening { [weak self] message in
            self?.hud?.sendToJavaScript(message)
        }
    }

    private func makeMessageCallback() -> ([String: Any]) -> Any? {
        return { [weak self] message -> Any? in
            guard let action = message["action"] as? String else {
                print("Missing action in message")
                return nil
            }

            switch action {
            case "list-all-windows":
                return Aerospace.listAllWindows()

            case "show":
                let height = message["height"] as? Int
                self?.hud?.show(height)
                return nil

            case "hide":
                self?.hud?.hide()
                return nil

            case "log":
                if let msg = message["msg"] as? String {
                    print("JS: \(msg)")
                }
                return nil

            case "focus-window":
                if let windowId = message["window-id"] {
                    self?.hud?.preventHide()
                    Aerospace.focus(windowId: windowId)
                    DispatchQueue.main.asyncAfter(deadline: .now() + 0.05) {
                        self?.hud?.show(nil)
                    }
                }
                return nil

            case "focus-and-hide":
                self?.hud?.hide()
                if let windowId = message["window-id"] {
                    Aerospace.focus(windowId: windowId)
                }
                return nil

            default:
                print("Unknown action: \(action)")
                return nil
            }
        }
    }
}

@main
struct MainApp {
    static func main() {
        let app = NSApplication.shared
        let delegate = AppDelegate()
        app.delegate = delegate
        app.run()
    }
}
