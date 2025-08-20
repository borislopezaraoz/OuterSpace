import Cocoa

@main
final class MainApp: NSObject, NSApplicationDelegate {

    static let outerSpacePath = "/tmp/OuterSpace"
    static let webPath = "\(outerSpacePath)/web"
    static let htmlPath = "\(webPath)/index.html"
    static let iconsPath = "\(webPath)/img"
    static let socketPath = "\(outerSpacePath)/OuterSpace.sock"

    private var hud: HUD!

    static func main() {
        print("OuterSpace starting...")
        
        do {
            try Utils.copyBundleFolder(named: "web", to: webPath)
            try AppIconExtractor.extractIcons(to: iconsPath)
        } catch {
            print("Failed to start: \(error)")
            exit(1)
        }
        
        let app = NSApplication.shared
        let delegate = MainApp()
        app.delegate = delegate
        app.run()
    }

    func applicationDidFinishLaunching(_ notification: Notification) {
        hud = HUD(html: MainApp.htmlPath, callback: processMessageFromJS)
        SocketServer.start(path: MainApp.socketPath, callback: hud.sendMessageToJS)
    }

    private func processMessageFromJS(_ message: [String: Any]) {
        guard let action = message["action"] as? String else {
            print("Missing action in message")
            return
        }
        switch action {
        case "show": hud.show(message["height"] as? Int)
        case "exit": hud.exit()
        case "log": print("JS:", message["object"] ?? "<empty>")
        case "focus":
            guard let id = message["windowId"] as? Int else { return }
            hud.preventExit()
            Aerospace.focus(windowId: id)
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.05) {
                self.hud.show(nil)
            }
        default: print("Unknown action:", action)
        }
    }
}
