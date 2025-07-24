import Cocoa
import WebKit

/// HUD window that displays workspace information using WebKit
@MainActor
public class HUD: NSObject, WKScriptMessageHandler {
    private var window: NSWindow?
    private var webView: WKWebView?
    private let messageCallback: (String) -> String
    
    /// Initialize HUD with a message callback function
    public init(messageCallback: @escaping (String) -> String) {
        self.messageCallback = messageCallback
        super.init()
        createWindow()
        loadContent()
    }
    
    /// Shows the HUD window
    public func show() {
        window?.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
    }
    
    /// Hides the HUD window
    public func hide() {
        window?.orderOut(nil)
    }
    
    private func createWindow() {
        let screen = NSScreen.main!.frame

        let goldenRatio: CGFloat = 1.618
        let width = screen.width / goldenRatio
        let height = width / goldenRatio  // Keeps HUD golden-proportioned
        let x = (screen.width - width) / 2
        let y = (screen.height / goldenRatio) - (height / 2)

        let windowFrame = NSMakeRect(x, y, width, height)
        
        // Create borderless window with transparency
        window = KeyWindow(
            contentRect: windowFrame,
            styleMask: [.borderless],
            backing: .buffered,
            defer: false
        )
        
        guard let window = window else { return }
        
        window.level = .floating
        window.isOpaque = false
        window.backgroundColor = .clear
        window.alphaValue = 0.85
        
        // Create content view with rounded corners
        let contentView = NSView(frame: windowFrame)
        contentView.wantsLayer = true
        contentView.layer?.cornerRadius = 32
        contentView.layer?.masksToBounds = true
        window.contentView = contentView
        
        setupWebView()
    }
    
    private func setupWebView() {
        guard let contentView = window?.contentView else { return }
        
        let config = WKWebViewConfiguration()
        
        // Add message handler for JS communication
        config.userContentController.add(self, name: "selection")
        
        let webView = WKWebView(frame: contentView.bounds, configuration: config)
        
        self.webView = webView
        webView.autoresizingMask = [.width, .height]
        contentView.addSubview(webView)
    }
    
    private func loadContent() {
        // Load local HTML file from app bundle
        if let htmlURL = Bundle.main.url(forResource: "index", withExtension: "html") {
            print("🌐 Loading HTML: \(htmlURL.path)")
            webView?.loadFileURL(htmlURL, allowingReadAccessTo: htmlURL.deletingLastPathComponent())
        } else {
            print("❗ Failed to find HTML file in bundle")
            webView?.loadHTMLString("<h1>Failed to load index.html</h1>", baseURL: nil)
        }
    }
    
    // MARK: - WKScriptMessageHandler
    
    /// Handle messages from JavaScript
    public func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let messageBody = message.body as? String else { return }
        
        let response = messageCallback(messageBody)
        
        // Send response back to JavaScript
        // Escape the response for safe JavaScript injection
        let escapedResponse = response.replacingOccurrences(of: "\\", with: "\\\\")
                                    .replacingOccurrences(of: "'", with: "\\'")
                                    .replacingOccurrences(of: "\n", with: "\\n")
                                    .replacingOccurrences(of: "\r", with: "\\r")
        let jsCode = "window.handleSwiftResponse('\(escapedResponse)')"
        webView?.evaluateJavaScript(jsCode)
    }
}

/// Custom window class that allows the window to become key and main
private class KeyWindow: NSWindow {
    override var canBecomeKey: Bool { true }
    override var canBecomeMain: Bool { true }
}