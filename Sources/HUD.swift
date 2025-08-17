import Cocoa
import WebKit

public class HUD: NSObject, WKScriptMessageHandler {
    // MARK: - Public API

    public init(html: String, callback: @escaping ([String: Any]) -> Any?) {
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
        panel.makeKeyAndOrderFront(nil)
        hideOnFocusLost = true
    }

    /// Prevent the HUD from hiding automatically on focus loss
    public func preventHide() {
        hideOnFocusLost = false
    }

    /// Hide the HUD panel if allowed
    public func hide() {
        if hideOnFocusLost {
            Aerospace.mainMode()
            panel.orderOut(nil)
        }
    }

    /// Send a message to the JavaScript context
    public func sendMessageToJS(_ message: String?) {
        guard let message else { return }
        // TODO pass message as object?
        webView.callAsyncJavaScript(
            "window.processMessageFromSwift(message)",
            arguments: ["message": message],
            in: nil,
            in: .page
        )
    }

    // MARK: - WKScriptMessageHandler

    public func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let messageObject = message.body as? [String: Any] else { return }
        guard let response = processMessageFromJS(messageObject) else { return }
        sendMessageToJS(String(describing: response))
    }

    // MARK: - Private properties

    private let panel: NSPanel
    private let webView: WKWebView
    private var hideOnFocusLost = true
    private let processMessageFromJS: ([String: Any]) -> Any?

    // MARK: - Private helpers

    private func changeHeight(to newHeight: CGFloat) {
        var frame = panel.frame
        let heightDiff = newHeight - frame.size.height
        frame.origin.y -= heightDiff  // keep top fixed
        frame.size.height = newHeight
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
        panel.alphaValue = 0.85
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
        guard let url = Bundle.main.resourceURL?.appendingPathComponent(html) else {
            print("Failed to load \(html)")
            return
        }
        webView.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())
    }
}

// MARK: - NSWindowDelegate

private class KeyPanel: NSPanel {
    override var canBecomeKey: Bool { true }
}

extension HUD: NSWindowDelegate {
    public func windowDidResignKey(_ notification: Notification) {
        hide()
    }
}
