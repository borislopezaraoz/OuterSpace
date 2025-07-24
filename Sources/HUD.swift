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
    }
    
    /// Hides the HUD window
    public func hide() {
        window?.orderOut(nil)
    }
    
    private func createWindow() {
        // Golden ratio dimensions for aesthetically pleasing proportions
        let screenFrame = NSScreen.main?.frame ?? NSRect(x: 0, y: 0, width: 1920, height: 1080)
        let width: CGFloat = 600
        let height = width / 1.618
        
        let windowFrame = NSRect(
            x: (screenFrame.width - width) / 2,
            y: (screenFrame.height - height) / 2,
            width: width,
            height: height
        )
        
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
        guard let htmlURL = Bundle.module.url(forResource: "index", withExtension: "html", subdirectory: "web") else {
            print("Could not find web/index.html in bundle")
            return
        }
        
        let request = URLRequest(url: htmlURL)
        webView?.load(request)
    }
    
    // MARK: - WKScriptMessageHandler
    
    /// Handle messages from JavaScript
    public func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let messageBody = message.body as? String else { return }
        
        let response = messageCallback(messageBody)
        
        // Send response back to JavaScript
        let jsCode = "window.handleSwiftResponse('\(response)')"
        webView?.evaluateJavaScript(jsCode)
    }
}

/// Custom window class that allows the window to become key and main
private class KeyWindow: NSWindow {
    override var canBecomeKey: Bool { true }
    override var canBecomeMain: Bool { true }
}