import Cocoa
import WebKit

public class HUD: NSObject, WKScriptMessageHandler {
    private let panel: NSPanel
    private let webView: WKWebView
    private var hideOnFocusLost = true
    private let processMessageFromJS: ([String: Any]) -> Any?

    public init(html: String, callback: @escaping ([String: Any]) -> Any?) {
        self.processMessageFromJS = callback
        self.panel = Self.createPanel()
        self.webView = Self.createWebView(html: html, attachedTo: panel)
        super.init()
        panel.delegate = self
        webView.configuration.userContentController.add(self, name: "OuterSpace")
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

        let panel = KeyPanel(contentRect: frame, styleMask: [.borderless, .nonactivatingPanel, .hudWindow], backing: .buffered, defer: false)
        panel.level = .popUpMenu

        panel.isOpaque = false
        panel.backgroundColor = .clear
        panel.alphaValue = 0.85
        panel.contentView?.wantsLayer = true
        panel.contentView?.layer?.cornerRadius = 32

        return panel
    }

    private static func createWebView(html: String, attachedTo panel: NSPanel) -> WKWebView {
        let config = WKWebViewConfiguration()
        let webView = WKWebView(frame: panel.contentView?.bounds ?? .zero, configuration: config)
        webView.autoresizingMask = [.width, .height]
        panel.contentView?.addSubview(webView)

        if let url = Bundle.main.resourceURL?.appendingPathComponent(html) {
            webView.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())
        } else {
            print("Failed to load \(html)")
        }

        return webView
    }

    public func show(_ height: Int?) {
        if let h = height { changeHeight(to: CGFloat(h)) }
        panel.makeKeyAndOrderFront(nil)
        hideOnFocusLost = true
    }

    public func preventHide() {
        hideOnFocusLost = false
    }

    public func hide() {
        if hideOnFocusLost { panel.orderOut(nil) }
    }

    public func sendMessageToJS(_ message: String?) {
        guard let message else { return }
        webView.callAsyncJavaScript(
            "window.processMessageFromSwift(message)",
            arguments: ["message": message],
            in: nil,
            in: .page
        )
    }

    private func changeHeight(to newHeight: CGFloat) {
        var frame = panel.frame
        let heightDiff = newHeight - frame.size.height
        frame.origin.y -= heightDiff  // keep top fixed
        frame.size.height = newHeight
        panel.setFrame(frame, display: true, animate: false)
    }

    // MARK: - WKScriptMessageHandler
    public func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let messageObject = message.body as? [String: Any] else { return }
        guard let response = processMessageFromJS(messageObject) else { return }
        sendMessageToJS(String(describing: response))
    }
}

private class KeyPanel: NSPanel {
    override var canBecomeKey: Bool { true }
}

extension HUD: NSWindowDelegate {
    public func windowDidResignKey(_ notification: Notification) {
        hide()
    }
}
