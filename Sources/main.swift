import Cocoa

let app = NSApplication.shared

final class AppDelegate: NSObject, NSApplicationDelegate {
    var hud: HUD?
    
    func applicationDidFinishLaunching(_ notification: Notification) {
        print("OuterSpace starting...")
        
        // Define callback function that will handle messages from JS
        let messageCallback: (String) -> Any? = { message in
            print("Received message from JS: \(message)")
            
            switch message {
            case "list-windows":
                let result = Aerospace.listAllWindows()
                print("Command result: \(result)")
                return result
            case "show":
                self.hud?.show()
                print("HUD window displayed!")
                return nil
            default:
                print("Unknown command: \(message)")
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
