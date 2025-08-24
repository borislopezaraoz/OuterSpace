import Cocoa
import WebKit

public class HUD: NSObject, WKScriptMessageHandler {

    // MARK: - Private properties

    private let panel: NSPanel
    private let webView: WKWebView
    private var visible = false
    private var exitOnFocusLost = true
    private let processMessageFromJS: ([String: Any]) -> Void

    // MARK: - Public API

    public init(html: String, callback: @escaping ([String: Any]) -> Void) {
        self.processMessageFromJS = callback
        self.panel = Self.createPanel()
        self.webView = Self.createWebView(html: html, attachedTo: panel)
        super.init()
        panel.delegate = self
        webView.configuration.userContentController.add(self, name: "OuterSpace")
    }

    /// Show the HUD panel with optional height adjustment
    public func show(_ height: Int?) {
        if let h = height { changeHeight(to: CGFloat(h)) }
        Aerospace.mode("O")
        panel.makeKeyAndOrderFront(nil)
        visible = true
        exitOnFocusLost = true
    }

    /// Prevent the HUD from exiting automatically on focus lost
    public func preventExit() {
        exitOnFocusLost = false
    }

    /// exit the HUD panel if allowed
    public func exit() {
        if exitOnFocusLost {
            Aerospace.mainMode()
            panel.orderOut(nil)
            visible = false
        }
    }

    public func isVisible() -> Bool {
        return visible
    }

    /// Send message to JS
    public func sendMessageToJS(_ message: String?) {
        guard let message else {
            print("No message to send");
            return
        }
        guard let object = Utils.jsonStringToDictionary(message) else {
            print("Invalid JSON string: \(message)");
            return
        }
        webView.callAsyncJavaScript("window.processMessageFromSwift(message)",
            arguments: ["message": object], in: nil, in: .page)
    }

    // MARK: - WKScriptMessageHandler

    public func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let messageObject = message.body as? [String: Any] else { return }
        processMessageFromJS(messageObject)
    }

    // MARK: - Private helpers

    private func changeHeight(to newHeight: CGFloat) {
        guard let screen = panel.screen else { return }
        var frame = panel.frame
        let topMargin = screen.frame.height - frame.maxY
        let height = min(newHeight, screen.frame.height - 2 * topMargin)
        frame.origin.y -= height - frame.height // keep top fixed
        frame.size.height = height
        panel.setFrame(frame, display: true, animate: false)
    }

    private static func createPanel() -> NSPanel {
        let screen = NSScreen.main!.frame
        let ratio: CGFloat = 1.618
        let size = screen.width / ratio
        let frame = NSRect(
            x: (screen.width - size) / 2,
            y: (screen.height - (size / ratio)) / 2,
            width: size,
            height: size / ratio
        )

        let panel = KeyPanel(
            contentRect: frame,
            styleMask: [.nonactivatingPanel],
            backing: .buffered,
            defer: false
        )
        panel.level = .popUpMenu
        panel.backgroundColor = .clear
        panel.alphaValue = 0.8
        panel.contentView?.wantsLayer = true
        // sync with border-radius in style.css
        panel.contentView?.layer?.cornerRadius = 32
        return panel
    }

    private static func createWebView(html: String, attachedTo panel: NSPanel) -> WKWebView {
        let webView = WKWebView(frame: panel.contentView?.bounds ?? .zero, configuration: WKWebViewConfiguration())
        webView.autoresizingMask = [.width, .height]
        panel.contentView?.addSubview(webView)
        loadPage(html: html, in: webView)
        return webView
    }

    private static func loadPage(html: String, in webView: WKWebView) {
        let url = URL(fileURLWithPath: html)
        guard FileManager.default.fileExists(atPath: url.path) else {
            print("Failed to load \(html)")
            return
        }
        webView.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())
    }

}

// this allows HUD to receive keyboard events
private class KeyPanel: NSPanel {
    override var canBecomeKey: Bool { true }
}

// this makes HUD exit when it loses focus
extension HUD: NSWindowDelegate {
    public func windowDidResignKey(_ notification: Notification) {
        exit()
    }
}
