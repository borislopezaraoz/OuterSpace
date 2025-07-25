import Cocoa
import WebKit

/// HUD window that displays workspace information using WebKit
@MainActor
public class HUD: NSObject, WKScriptMessageHandler {
    private var window: NSWindow?
    private var webView: WKWebView?
    private let messageCallback: (String) -> Any?
    
    /// Initialize HUD with a message callback function
    public init(messageCallback: @escaping (String) -> Any?) {
        self.messageCallback = messageCallback
        super.init()
        createWindow()
        loadContent()
    }
    
    /// Shows the HUD window
    public func show() {
        guard let window = window else {
            print("❌ Window is nil, cannot show HUD")
            return
        }
        
        print("🖼️ Showing HUD window")
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
        window.contentView?.layoutSubtreeIfNeeded()
        
        print("📏 WebView frame: \(webView?.frame ?? .zero)")
        print("🧾 HUD frame: \(window.frame)")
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
        
        // Rounded borders
        window.contentView?.wantsLayer = true
        window.contentView?.layer?.cornerRadius = 32
        
        setupWebView()
    }
    
    private func setupWebView() {
        // WebView setup
        let config = WKWebViewConfiguration()
        config.userContentController.add(self, name: "selection")

        webView = WKWebView(frame: .zero, configuration: config)
        webView?.autoresizingMask = [.width, .height]

        window?.contentView?.addSubview(webView!)
        webView?.frame = window?.contentView!.bounds ?? .zero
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
        
        guard let response = messageCallback(messageBody) else {
            // No response needed for commands like "show", "hide"
            return
        }
        
        // Send valid JSON response back to JavaScript
        guard let jsCode = createUpdateJS(from: response) else {
            print("❌ Failed to create valid JS from response")
            return
        }
        
        webView?.evaluateJavaScript(jsCode) { _, error in
            if let error = error {
                print("🛑 JS error: \(error)")
            } else {
                print("✅ JS injected successfully")
            }
        }
    }
    
    // MARK: - Private helpers
    
    /// Convert JSON object to JavaScript call
    private func createUpdateJS(from jsonObject: Any) -> String? {
        guard JSONSerialization.isValidJSONObject(jsonObject),
              let jsonData = try? JSONSerialization.data(withJSONObject: jsonObject),
              let jsonString = String(data: jsonData, encoding: .utf8) else {
            return nil
        }

        // Pass JSON as a string to JavaScript so it can JSON.parse() it
        let escapedJsonString = jsonString.replacingOccurrences(of: "\\", with: "\\\\")
                                         .replacingOccurrences(of: "\"", with: "\\\"")
        return "window.handleSwiftResponse(\"\(escapedJsonString)\");"
    }
}

/// Custom window class that allows the window to become key and main
private class KeyWindow: NSWindow {
    override var canBecomeKey: Bool { true }
    override var canBecomeMain: Bool { true }
}