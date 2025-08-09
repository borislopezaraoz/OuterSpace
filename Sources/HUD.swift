import Cocoa
import WebKit

public class HUD: NSObject, WKScriptMessageHandler {
    private var panel: NSPanel?
    private var webView: WKWebView?
    private let messageCallback: ([String: Any]) -> Any?

    public init(messageCallback: @escaping ([String: Any]) -> Any?) {
        self.messageCallback = messageCallback
        super.init()
        createPanel()
        loadContent()
    }

    public func show() {
        Task { @MainActor in
            panel?.makeKeyAndOrderFront(nil)
            panel?.contentView?.layoutSubtreeIfNeeded()
        }
    }

    public func hide() {
        Task { @MainActor in
            panel?.orderOut(nil)
        }
    }

    public func sendToJavaScript(_ message: String?) {
        guard let message else { return }
        Task { @MainActor in
            webView?.callAsyncJavaScript(
                "window.handleSwiftResponse(message)",
                arguments: ["message": message],
                in: nil,
                in: .page
            )
        }
    }

    private func createPanel() {
        let screen = NSScreen.main!.frame
        let ratio: CGFloat = 1.618
        let size = screen.width / ratio
        let frame = NSRect(
            x: (screen.width - size) / 2,
            y: (screen.height / ratio) - (size / ratio) / 2,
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

        setupWebView()
    }

    private func setupWebView() {
        let config = WKWebViewConfiguration()
        config.userContentController.add(self, name: "selection")
        webView = WKWebView(frame: panel?.contentView?.bounds ?? .zero, configuration: config)
        webView?.autoresizingMask = [.width, .height]
        panel?.contentView?.addSubview(webView!)
    }

    private func loadContent() {
        guard let url = Bundle.main.url(forResource: "index", withExtension: "html") else {
            webView?.loadHTMLString("<h1>Failed to load index.html</h1>", baseURL: nil)
            return
        }
        webView?.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())
    }

    // MARK: - WKScriptMessageHandler
    public func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let messageObject = message.body as? [String: Any] else { return }
        guard let response = messageCallback(messageObject) else { return }
        sendToJavaScript(String(describing: response))
    }
}

private class KeyPanel: NSPanel {
    override var canBecomeKey: Bool { true }
    override var canBecomeMain: Bool { true }
}
