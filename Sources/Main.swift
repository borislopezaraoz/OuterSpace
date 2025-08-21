import Cocoa

@main
final class Main: NSObject, NSApplicationDelegate {

    private static let outerSpacePath = "/tmp/OuterSpace"
    private static let webPath = "\(outerSpacePath)/web"
    private static let htmlPath = "\(webPath)/index.html"
    private static let iconsPath = "\(webPath)/img"
    private static let socketPath = "\(outerSpacePath)/OuterSpace.sock"

    private var hud: HUD!

    static func main() {
        print("OuterSpace starting...")
        
        do {
            try Utils.copyBundleFolder(named: "web", to: webPath)
            try Utils.ensureFolder(iconsPath)
        } catch {
            print("Failed to start: \(error)")
            exit(1)
        }
        AppIconExtractor.extractIcons(to: iconsPath)
        
        let app = NSApplication.shared
        let delegate = Main()
        app.delegate = delegate
        app.run()
    }

    func applicationDidFinishLaunching(_ notification: Notification) {
        hud = HUD(html: Main.htmlPath, callback: processMessageFromJS)
        SocketServer.start(path: Main.socketPath, callback: hud.sendMessageToJS)
    }

    private func processMessageFromJS(_ message: [String: Any]) {
        guard let action = message["action"] as? String else {
            print("Missing action in message")
            return
        }
        switch action {
        case "show":
            DispatchQueue.global(qos: .userInitiated).async {
                AppIconExtractor.extractIcons(to: Main.iconsPath)
            }
            hud.show(message["height"] as? Int)
        case "exit": hud.exit()
        case "log": print("JS:", message["object"] ?? "<empty>")
        case "focus":
            guard let id = message["windowId"] as? Int else { return }
            hud.preventExit()
            Aerospace.focus(windowId: id)
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.05) {
                self.hud.show(nil)
            }
        case "close":
            guard let id = message["windowId"] as? Int else { return }
            hud.preventExit()
            Aerospace.close(windowId: id)
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.05) {
                _ = CommandRunner.run("~/bin/OuterSpace.sh")
            }
        default: print("Unknown action:", action)
        }
    }
}
