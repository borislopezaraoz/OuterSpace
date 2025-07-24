import Cocoa

let app = NSApplication.shared

final class AppDelegate: NSObject, NSApplicationDelegate {
    let hud = HUD()
    let server = SocketServer()

    func applicationDidFinishLaunching(_ notification: Notification) {
        server.start { [weak self] json, outputFD in
            self?.hud.show(withJSON: json, respondingTo: outputFD)
        }
    }
}

let delegate = AppDelegate()
app.delegate = delegate
app.run()
