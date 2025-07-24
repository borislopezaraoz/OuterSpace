import Cocoa

let app = NSApplication.shared

final class AppDelegate: NSObject, NSApplicationDelegate {
    var hud: HUD?
    
    func applicationDidFinishLaunching(_ notification: Notification) {
        print("OuterSpace starting...")
        
        // Define callback function that will handle messages from JS
        let messageCallback: (String) -> String = { message in
            print("Received message from JS: \(message)")
            
            switch message {
            case "list-windows":
                let command = "aerospace list-windows --all --json --format \"%{monitor-id} %{workspace} %{workspace-is-focused} %{workspace-is-visible} %{app-bundle-id} %{app-name} %{app-pid} %{app-exec-path} %{app-bundle-path} %{window-id} %{window-title} %{window-is-fullscreen}\""
                let result = CommandRunner.run(command) ?? "[]"
                print("Command result: \(result)")
                return result
            case "show":
                self.hud?.show()
                print("HUD window displayed!")
                return "window-shown"
            default:
                return "unknown-command"
            }
        }
        
        hud = HUD(messageCallback: messageCallback)
        print("HUD created. Waiting for JS to request window display...")
    }
}

let delegate = AppDelegate()
app.delegate = delegate
app.run()
