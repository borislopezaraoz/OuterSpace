import Cocoa

let app = NSApplication.shared

final class AppDelegate: NSObject, NSApplicationDelegate {
    var hud: HUD?
    
    func applicationDidFinishLaunching(_ notification: Notification) {
        print("OuterSpace starting...")
        
        // Define callback function that will handle messages from JS
        let messageCallback: ([String: Any]) -> Any? = { message in
            print("JS: \(message)")
            
            guard let action = message["action"] as? String else {
                print("Missing action in message")
                return nil
            }
            
            switch action {
            case "list-all-windows":
                return Aerospace.listAllWindows()
            case "show":
                return self.hud?.show()
            case "hide":
                self.hud?.hide()
                return nil
            case "log":
                if let msg = message["msg"] as? String {
                    print("JS: \(msg)")
                }
                return nil
            case "focus-window":
            // we want to focus the select window so it is visible in the background (preview)
            // but then focus HUD again so user can keep iterating windows
                if let windowId = message["window-id"] {
                    Aerospace.focus(windowId: windowId)
                    // a small delay is necessary for the system to register the focus change
                    DispatchQueue.main.asyncAfter(deadline: .now() + 0.1) {
                        self.hud?.show()
                    }
                }
                return nil
            default:
                print("Unknown action: \(action)")
                return nil
            }
        }
        
        hud = HUD(messageCallback: messageCallback)
        print("HUD created. Waiting for JS to request window display...")

        // Start socket server to receive messages from Aerospace
        runUnixSocketServer { msg in
            print("Received message: \(msg)")
        }

    }
}

let delegate = AppDelegate()
app.delegate = delegate
app.run()
