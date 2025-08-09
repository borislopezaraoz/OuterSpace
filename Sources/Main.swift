import Cocoa

final class AppDelegate: NSObject, NSApplicationDelegate {
    private var hud: HUD?

    func applicationDidFinishLaunching(_ notification: Notification) {
        print("OuterSpace starting...")

        hud = HUD(messageCallback: makeMessageCallback())
        print("HUD created. Waiting for JS to request window display...")

        Aerospace.startListening { [weak self] message in
            self?.hud?.sendToJavaScript(message)
        }
    }

    private func makeMessageCallback() -> ([String: Any]) -> Any? {
        return { [weak self] message in
            guard let action = message["action"] as? String else {
                print("Missing action in message")
                return nil
            }

            switch action {
            case "list-all-windows":
                return Aerospace.listAllWindows()

            case "show":
                self?.hud?.show()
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
                    Aerospace.focus(windowId: windowId)
                    DispatchQueue.main.asyncAfter(deadline: .now() + 0.1) {
                        self?.hud?.show()
                    }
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
