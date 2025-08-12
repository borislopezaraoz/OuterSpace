import Cocoa
import WebKit

public class HUD: NSObject, WKScriptMessageHandler {
    private var panel: NSPanel?
    private var webView: WKWebView?
    private var hideOnFocusLost = true
    private let processMessageFromJS: ([String: Any]) -> Any?
    private let html: String

    public init(html: String, callback: @escaping ([String: Any]) -> Any?) {
        self.html = html
        self.processMessageFromJS = callback
        super.init()
        createPanel()
        loadContent()
    }

    public func show(_ height: Int?) {
        // TODO min and max height?
        if let height = height {
            changeHeight(to: CGFloat(height))
        }
        panel?.makeKeyAndOrderFront(nil)
        panel?.contentView?.layoutSubtreeIfNeeded()
        self.hideOnFocusLost = true
    }

    public func preventHide() {
        self.hideOnFocusLost = false
    }

    public func hide() {
        if (self.hideOnFocusLost) { self.panel?.orderOut(nil) }
    }

    public func sendMessageToJS(_ message: String?) {
        guard let message else { return }
        self.webView?.callAsyncJavaScript(
            "window.processMessageFromSwift(message)",
            arguments: ["message": message],
            in: nil,
            in: .page
        )
    }

    private func createPanel() {
        let screen = NSScreen.main!.frame
        let ratio: CGFloat = 1.618
        let size = screen.width / ratio
        let frame = NSRect(
            x: (screen.width - size) / 2,
            y: (screen.height - (size / ratio)) / 2,
            width: size,
            height: size / ratio
        )

        panel = KeyPanel(contentRect: frame, styleMask: [.borderless, .nonactivatingPanel, .hudWindow], backing: .buffered, defer: false)
        panel?.level = .popUpMenu

        guard let panel = panel else { return }
        panel.isOpaque = false
        panel.backgroundColor = .clear
        panel.alphaValue = 0.85
        panel.contentView?.wantsLayer = true
        panel.contentView?.layer?.cornerRadius = 32
        panel.delegate = self

        setupWebView()
    }

    private func setupWebView() {
        let config = WKWebViewConfiguration()
        config.userContentController.add(self, name: "OuterSpace")
        webView = WKWebView(frame: panel?.contentView?.bounds ?? .zero, configuration: config)
        webView?.autoresizingMask = [.width, .height]
        panel?.contentView?.addSubview(webView!)
    }

    private func loadContent() {
        guard let url = Bundle.main.resourceURL?.appendingPathComponent(self.html) else {
            print("Failed to load \(self.html)")
            return
        }
        webView?.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())
    }

    private func changeHeight(to newHeight: CGFloat) {
        guard let panel = panel else { return }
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
