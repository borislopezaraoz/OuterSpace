import Cocoa
import WebKit

/// HUD window for workspace information display
@MainActor
public class HUD: NSObject, WKScriptMessageHandler {
    private var window: NSWindow?
    private var webView: WKWebView?
    private let messageCallback: ([String: Any]) -> Any?
    
    public init(messageCallback: @escaping ([String: Any]) -> Any?) {
        self.messageCallback = messageCallback
        super.init()
        createWindow()
        loadContent()
    }
    
    public func show() {
        window?.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
        window?.contentView?.layoutSubtreeIfNeeded()
    }
    
    public func hide() {
        window?.orderOut(nil)
    }
    
    public func focusWindow() {
        guard let window = window else { return }
        
        // Aggressive focus mechanism
        window.orderFront(nil)
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
        window.makeKey()
        window.makeMain()
        
        // Also focus the webview
        webView?.becomeFirstResponder()
    }
    
    private func createWindow() {
        let screen = NSScreen.main!.frame
        let ratio: CGFloat = 1.618
        let size = screen.width / ratio
        let frame = NSRect(
            x: (screen.width - size) / 2,
            y: (screen.height / ratio) - (size / ratio) / 2,
            width: size,
            height: size / ratio
        )
        
        window = KeyWindow(contentRect: frame, styleMask: [.borderless], backing: .buffered, defer: false)
        
        guard let window = window else { return }
        window.level = .floating
        window.isOpaque = false
        window.backgroundColor = .clear
        window.alphaValue = 0.85
        window.contentView?.wantsLayer = true
        window.contentView?.layer?.cornerRadius = 32
        
        setupWebView()
    }
    
    private func setupWebView() {
        let config = WKWebViewConfiguration()
        config.userContentController.add(self, name: "selection")
        
        webView = WKWebView(frame: window?.contentView?.bounds ?? .zero, configuration: config)
        webView?.autoresizingMask = [.width, .height]
        window?.contentView?.addSubview(webView!)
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
        
        webView?.callAsyncJavaScript("window.handleSwiftResponse(arguments[0])", 
                                    arguments: ["response": response], 
                                    in: nil, 
                                    in: .page) { _ in }
    }
}

/// Custom window class that allows the window to become key and main
private class KeyWindow: NSWindow {
    override var canBecomeKey: Bool { true }
    override var canBecomeMain: Bool { true }
}