import Foundation
import AppKit

public struct AppIconExtractor2 {

    // MARK: - Cache
    private static var extractedApps = Set<String>()
    private static let cacheQueue = DispatchQueue(label: "OuterSpace.iconCacheQueue")

    // MARK: - Extraction Queue
    private static let extractionQueue = DispatchQueue(label: "OuterSpace.iconQueue",
                                                       qos: .userInitiated,
                                                       attributes: .concurrent)

    // MARK: - Background scheduler
    private static var scheduledTimer: DispatchSourceTimer?

    // MARK: - Public API

    /// Extract icons in parallel, blocks until all done
    public static func extractIconsSync(appListProvider: () -> [[String: Any]], to outputDir: URL) {
        performExtraction(appListProvider: appListProvider, to: outputDir)
    }

    /// Schedule periodic extraction every `interval` seconds, runs in background
    public static func scheduleExtraction(appListProvider: @escaping () -> [[String: Any]],
                                          to outputDir: URL,
                                          interval: TimeInterval = 1.0) {
        scheduledTimer?.cancel()

        let timer = DispatchSource.makeTimerSource(queue: extractionQueue)
        timer.schedule(deadline: .now(), repeating: interval)
        timer.setEventHandler {
            performExtraction(appListProvider: appListProvider, to: outputDir)
        }
        timer.resume()
        scheduledTimer = timer
    }

    /// Start extraction: first sync, then schedule periodic extraction
    public static func startExtraction(appListProvider: @escaping () -> [[String: Any]],
                                       to outputDir: URL,
                                       interval: TimeInterval = 2.0) {
        extractIconsSync(appListProvider: appListProvider, to: outputDir)
        scheduleExtraction(appListProvider: appListProvider, to: outputDir, interval: interval)
    }

    // MARK: - Private Helpers

    private static func performExtraction(appListProvider: () -> [[String: Any]], to outputDir: URL) {
        let start = CFAbsoluteTimeGetCurrent()

        let apps = appListProvider()
        let group = DispatchGroup()

        for app in apps.compactMap(appInfo) {
            group.enter()
            extractionQueue.async {
                extract(app.name, app.path, outputDir)
                group.leave()
            }
        }

        group.wait()

        let elapsed = CFAbsoluteTimeGetCurrent() - start
        print("✅ Extraction pass finished in \(String(format: "%.3f", elapsed)) seconds")
    }

    private static func appInfo(from dict: [String: Any]) -> (name: String, path: String)? {
        guard let appName = dict["app-name"] as? String,
              let appPath = dict["app-bundle-path"] as? String else { return nil }
        return (appName, appPath)
    }

    private static func extract(_ appName: String, _ appPath: String, _ outputDir: URL) {
        guard !isExtracted(appName) else { return }

        let iconURL = makeIconURL(in: outputDir.path, for: appName)
        if FileManager.default.fileExists(atPath: iconURL.path) { return }
        if !FileManager.default.fileExists(atPath: appPath) {
            fail(appPath, "path does not exist")
            return
        }

        guard let bitmap = loadBitmap(for: appPath) else {
            fail(appPath, "could not rasterize icon")
            return
        }

        guard let pngData = bitmap.representation(using: .png, properties: [:]) else {
            fail(appPath, "failed to create PNG data")
            return
        }

        do {
            try pngData.write(to: iconURL)
            markExtracted(appName)
        } catch {
            fail(appPath, "failed to save icon: \(error.localizedDescription)")
        }
    }

    // MARK: - Cache helpers

    private static func isExtracted(_ appName: String) -> Bool {
        var result = false
        cacheQueue.sync { result = extractedApps.contains(appName) }
        return result
    }

    private static func markExtracted(_ appName: String) {
        cacheQueue.async { extractedApps.insert(appName) }
    }

    // MARK: - Bitmap helpers

    private static func loadBitmap(for path: String) -> NSBitmapImageRep? {
        let icon = NSWorkspace.shared.icon(forFile: path)
        let size = NSSize(width: 64, height: 64)
        icon.size = size

        guard let rep = NSBitmapImageRep(
            bitmapDataPlanes: nil,
            pixelsWide: Int(size.width),
            pixelsHigh: Int(size.height),
            bitsPerSample: 8, samplesPerPixel: 4,
            hasAlpha: true, isPlanar: false,
            colorSpaceName: .deviceRGB,
            bytesPerRow: 0, bitsPerPixel: 0
        ) else { return nil }

        NSGraphicsContext.saveGraphicsState()
        NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
        icon.draw(in: NSRect(origin: .zero, size: size))
        NSGraphicsContext.restoreGraphicsState()
        return rep
    }

    private static func makeIconURL(in dir: String, for appName: String) -> URL {
        return URL(fileURLWithPath: dir).appendingPathComponent("\(appName).png")
    }

    private static func fail(_ path: String, _ message: String) {
        print("❌ \(path)")
        print("    \(message)\n")
    }
}
