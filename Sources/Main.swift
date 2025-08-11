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
            return handleAction(action, message: message)
        }
    }

    private func handleAction(_ action: String, message: [String: Any]) -> Any? {
        actions[action]?(message)
    }

    private var actions: [String: ([String: Any]) -> Any?] {
        [
            "list-all-windows": { _ in Aerospace.listAllWindows() },

            "show": { [unowned self] msg in
                self.hud.show(msg["height"] as? Int)
                return nil
            },

            "hide": { [unowned self] _ in
                self.hud.hide()
                return nil
            },

            "log": { msg in
                print("JS:", msg["msg"] ?? "")
                return nil
            },

            "focus-window": { [unowned self] msg in
                guard let id = msg["window-id"] else { return nil }
                self.hud.preventHide()
                Aerospace.focus(windowId: id)
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.05) {
                    self.hud.show(nil)
                }
                return nil
            },

            "focus-and-hide": { [unowned self] msg in
                guard let id = msg["window-id"] else { return nil }
                Aerospace.focus(windowId: id)
                self.hud.hide()
                return nil
            }
        ]
    }
}
