import os
import Cocoa
import WebKit

private let log = PublicLogger(subsystem: OUTERSPACE, category: "HUD")

public class HUD: NSObject, WKScriptMessageHandler {

    // MARK: - Private properties

    private let panel: NSPanel
    private let webView: WKWebView
    private var visible = false
    private let processMessageFromJS: ([String: Any]) -> Void

    private static let defaultAlpha: CGFloat = 0.8

    // MARK: - Public API

    public init(html: URL, allowingReadAccessTo accessURL: URL, callback: @escaping ([String: Any]) -> Void) {
        self.processMessageFromJS = callback
        self.panel = Self.createPanel()
        self.webView = Self.createWebView(html: html.path, attachedTo: panel, allowingReadAccessTo: accessURL)
        super.init()
        panel.delegate = self
        webView.configuration.userContentController.add(self, name: "sendMessageToSwift")

        // --- Prime HUD to avoid first-call delay ---
        panel.alphaValue = 0.0
        show(nil)
        hide()
        panel.alphaValue = Self.defaultAlpha
    }

    /// Show the HUD panel with optional height adjustment
    public func show(_ height: Int?) {
        if let height = height { changeHeight(to: CGFloat(height)) }
        panel.makeKeyAndOrderFront(nil)
        visible = true
        AeroSpace.modeOuterSpace()
    }

    /// hide the HUD panel
    public func hide() {
        AeroSpace.modeMain()
        panel.orderOut(nil)
        visible = false
    }

    public func isVisible() -> Bool {
        return visible
    }

    /// Send message to JS
    @MainActor
    public func sendMessageToJS(_ object: [String: Any]) {
        webView.callAsyncJavaScript("window.receiveMessageFromSwift(message)",
            arguments: ["message": object], in: nil, in: .page)
    }

    // MARK: - WKScriptMessageHandler

    public func userContentController(_ userContentController: WKUserContentController,
                                      didReceive message: WKScriptMessage) {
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
        panel.alphaValue = Self.defaultAlpha
        panel.contentView?.wantsLayer = true
        panel.contentView?.layer?.cornerRadius = 8
        return panel
    }

    private static func createWebView(html: String, attachedTo panel: NSPanel,
                                      allowingReadAccessTo accessURL: URL) -> WKWebView {
        let webView = WKWebView(frame: panel.contentView?.bounds ?? .zero,
                                configuration: WKWebViewConfiguration())
        webView.autoresizingMask = [.width, .height]
        panel.contentView?.addSubview(webView)
        loadPage(html: html, in: webView, allowingReadAccessTo: accessURL)
        return webView
    }

    private static func loadPage(html: String, in webView: WKWebView,
                                 allowingReadAccessTo accessURL: URL) {
        let url = URL(fileURLWithPath: html)
        guard FileManager.default.fileExists(atPath: url.path) else {
            log.error("Failed to load \(html)")
            return
        }
        webView.loadFileURL(url, allowingReadAccessTo: accessURL)
    }

}

// this allows HUD to receive keyboard events
private class KeyPanel: NSPanel {
    override var canBecomeKey: Bool { true }
}

// this makes HUD hide when it loses focus
extension HUD: NSWindowDelegate {
    public func windowDidResignKey(_ notification: Notification) {
        hide()
    }
}
