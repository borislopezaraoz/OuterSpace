import Cocoa
import WebKit

/// A custom window class that accepts key and main status.
class KeyWindow: NSWindow {
    override var canBecomeKey: Bool { true }
    override var canBecomeMain: Bool { true }
}

/// HUD window showing a list of windows using a WebView overlay.
final class HUD: NSObject, WKScriptMessageHandler {
    private var window: NSWindow!
    private var webView: WKWebView!
    private var outputFD: Int32?

    override init() {
        super.init()
        createWindow()
        loadHTML()
    }

    /// Display the HUD with a window list encoded as a JSON string.
    func show(withJSON json: String, respondingTo fd: Int32) {
        print("🖼️ Showing HUD with window list")
        self.outputFD = fd

        guard let js = createUpdateJS(from: json) else {
            print("❌ Failed to prepare JS payload.")
            return
        }

        inject(js)
        showWindow()
    }

    /// Hide the HUD from view.
    func hide() {
        print("👋 Hiding HUD")
        window.orderOut(nil)
    }

    /// Called when JS posts a message (e.g. user clicked a window).
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        handleSelectionMessage(message)
    }

    // MARK: - Private: Window Setup

    private func createWindow() {
        let screen = NSScreen.main!.frame

        let goldenRatio: CGFloat = 1.618
        let width = screen.width / goldenRatio
        let height = width / goldenRatio  // Keeps HUD golden-proportioned
        let x = (screen.width - width) / 2
        let y = (screen.height / goldenRatio) - (height / 2)

        let frame = NSMakeRect(x, y, width, height)

        window = KeyWindow(
            contentRect: frame,
            styleMask: [.borderless],
            backing: .buffered,
            defer: false
        )

        // Semi Transparent window
        window.backgroundColor = .clear
        window.alphaValue = 0.85

        // Rounded borders
        window.contentView?.wantsLayer = true
        window.contentView?.layer?.cornerRadius = 32

        // WebView setup
        let config = WKWebViewConfiguration()
        config.userContentController.add(self, name: "selection")

        webView = WKWebView(frame: .zero, configuration: config)
        webView.autoresizingMask = [.width, .height]

        window.contentView?.addSubview(webView)
        webView.frame = window.contentView!.bounds
    }

    private func loadHTML() {
        // Load local HTML file from app bundle
        if let htmlURL = Bundle.main.url(forResource: "index", withExtension: "html") {
            print("🌐 Loading HTML: \(htmlURL.path)")
            webView.loadFileURL(htmlURL, allowingReadAccessTo: htmlURL.deletingLastPathComponent())
        } else {
            print("❗ Failed to find HTML file in bundle")
            webView.loadHTMLString("<h1>Failed to load index.html</h1>", baseURL: nil)
        }
    }

    private func showWindow() {
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
        window.contentView?.layoutSubtreeIfNeeded()
        print("📏 WebView frame: \(webView.frame)")
        print("🧾 HUD frame: \(window.frame)")
    }

    // MARK: - Private: JSON and JavaScript

    /// Validate and reformat input JSON to a safe JS call
    private func createUpdateJS(from json: String) -> String? {
        guard let data = json.data(using: .utf8),
              let object = try? JSONSerialization.jsonObject(with: data),
              JSONSerialization.isValidJSONObject(object),
              let encoded = try? JSONSerialization.data(withJSONObject: object),
              let jsonString = String(data: encoded, encoding: .utf8) else {
            return nil
        }

        return "updateWindowList(\(jsonString));"
    }

    private func inject(_ js: String) {
        webView.evaluateJavaScript(js) { _, error in
            if let error = error {
                print("🛑 JS error: \(error)")
            } else {
                print("✅ JS injected successfully")
            }
        }
    }

    // MARK: - Private: Socket I/O

    private func sendSelection(_ id: Int) {
        let str = "\(id)\n"
        let bytesWritten = str.withCString { ptr in
            write(outputFD!, ptr, strlen(ptr))
        }

        if bytesWritten < 0 {
            perror("⚠️ write() failed")
        } else {
            print("📤 Sent window ID to socket (\(bytesWritten) bytes)")
        }
    }

    private func closeFD() {
        if let fd = outputFD {
            close(fd)
            print("🔒 Closed output fd: \(fd)")
            outputFD = nil
        }
    }

    // MARK: - Private: JS Message Handling

    private func handleSelectionMessage(_ message: WKScriptMessage) {
        print("📥 Received JS message: \(message.body)")

        guard message.name == "selection" else {
            print("⚠️ Unknown JS message name: \(message.name)")
            return
        }

        if let id = message.body as? Int {
            print("🎯 User selected window ID: \(id)")
            sendSelection(id)
        } else {
            print("❌ Selection was null or invalid (Escape)")
        }

        closeFD()
        hide()
    }
}
