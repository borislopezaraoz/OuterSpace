import Cocoa
import WebKit

/// HUD window that displays workspace information using WebKit
@MainActor
public class HUD: NSObject {
    private var window: NSWindow?
    private var webView: WKWebView?
    
    /// Creates and shows the HUD window
    public func show() {
        createWindow()
        loadContent()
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
        webView = WKWebView(frame: contentView.bounds, configuration: config)
        
        guard let webView = webView else { return }
        
        webView.autoresizingMask = [.width, .height]
        contentView.addSubview(webView)
    }
    
    private func loadContent() {
        let html = """
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <style>
                body {
                    margin: 0;
                    padding: 40px;
                    background: rgba(0, 20, 0, 0.9);
                    color: #00ff00;
                    font-family: 'Monaco', 'Menlo', monospace;
                    font-size: 24px;
                    text-align: center;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    height: 100vh;
                    box-sizing: border-box;
                }
                .content {
                    border: 2px solid #00ff00;
                    padding: 20px;
                    border-radius: 16px;
                    background: rgba(0, 40, 0, 0.3);
                }
            </style>
        </head>
        <body>
            <div class="content">
                <h1>Hello OuterSpace! 🚀</h1>
                <p>Minimal HUD is working</p>
            </div>
        </body>
        </html>
        """
        
        webView?.loadHTMLString(html, baseURL: nil)
    }
}

/// Custom window class that allows the window to become key and main
private class KeyWindow: NSWindow {
    override var canBecomeKey: Bool { true }
    override var canBecomeMain: Bool { true }
}