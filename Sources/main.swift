import Cocoa

let app = NSApplication.shared

final class AppDelegate: NSObject, NSApplicationDelegate {
    var hud: HUD?
    
    func applicationDidFinishLaunching(_ notification: Notification) {
        print("OuterSpace starting...")
        
        // Define callback function that will handle messages from JS
        let messageCallback: ([String: Any]) -> Any? = { message in
            print("Received message from JS: \(message)")
            
            guard let action = message["action"] as? String else {
                print("Missing action in message")
                return nil
            }
            
            switch action {
            case "list-windows":
                let result = Aerospace.listAllWindows()
                print("Command result: \(result)")
                return result
            case "show":
                self.hud?.show()
                print("HUD window displayed!")
                return nil
            case "hide":
                self.hud?.hide()
                print("HUD window hidden!")
                return nil
            case "log":
                if let msg = message["msg"] as? String {
                    print("JS: \(msg)")
                }
                return nil
            case "focus-window":
                if let windowId = message["window-id"] {
                    print("Focus window: \(windowId)")
                    // TODO: Implement window focusing
                }
                return nil
            default:
                print("Unknown action: \(action)")
                return nil
            }
        }
        
        hud = HUD(messageCallback: messageCallback)
        print("HUD created. Waiting for JS to request window display...")
    }
}

let delegate = AppDelegate()
app.delegate = delegate
app.run()
