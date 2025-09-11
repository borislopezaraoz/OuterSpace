import Foundation
import AppKit

public struct AppIconExtractor2 {

    // MARK: - Queues & Cache
    private static var extractedApps = Set<String>()
    private static let cacheQueue = DispatchQueue(label: "OuterSpace.iconCacheQueue")
    private static let extractionQueue = DispatchQueue(label: "OuterSpace.iconQueue",
                                                       qos: .userInitiated,
                                                       attributes: .concurrent)
    private static var scheduledTimer: DispatchSourceTimer?

    // MARK: - Public API

    /// Extract icons for a list of apps (blocking, returns when all done)
    /// - Parameters:
    ///   - appListProvider: A closure returning an array of dictionaries containing `app-name` and `app-bundle-path`
    ///   - iconsOutputDir: Folder where extracted PNG icons will be saved
    public static func extractIconsSync(appListProvider: () -> [[String: Any]], to iconsOutputDir: URL) {
        let apps = appListProvider()
        let group = DispatchGroup()
        for app in apps.compactMap(appInfo) {
            group.enter()
            extractionQueue.async {
                extract(app.name, app.path, iconsOutputDir)
                group.leave()
            }
        }

        group.wait()
    }

    /// Schedule periodic icon extraction every `interval` seconds in background (non-blocking)
    /// - Parameters:
    ///   - appListProvider: A closure returning an array of dictionaries containing `app-name` and `app-bundle-path`
    ///   - iconsOutputDir: Folder where extracted PNG icons will be saved
    ///   - interval: Time interval in seconds between extractions (default 5.0)
    public static func scheduleExtraction(appListProvider: @escaping () -> [[String: Any]],
                                          to iconsOutputDir: URL,
                                          interval: TimeInterval = 5.0) {
        scheduledTimer?.cancel() // Cancel previous timer if any

        let timer = DispatchSource.makeTimerSource(queue: extractionQueue)
        timer.schedule(deadline: .now(), repeating: interval)
        timer.setEventHandler {
            extractIconsSync(appListProvider: appListProvider, to: iconsOutputDir)
        }
        timer.resume()
        scheduledTimer = timer
    }

    /// Extract icons immediately (sync) and then schedule periodic background updates
    /// - Parameters:
    ///   - appListProvider: A closure returning an array of dictionaries containing `app-name` and `app-bundle-path`
    ///   - iconsOutputDir: Folder where extracted PNG icons will be saved
    ///   - interval: Time interval in seconds between background extractions (default 5.0)
    public static func extractIconsWithSchedule(appListProvider: @escaping () -> [[String: Any]],
                                                to iconsOutputDir: URL,
                                                interval: TimeInterval = 5.0) {
        extractIconsSync(appListProvider: appListProvider, to: iconsOutputDir)
        scheduleExtraction(appListProvider: appListProvider, to: iconsOutputDir, interval: interval)
    }

    // MARK: - Private Helpers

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

    // MARK: - Cache Helpers

    private static func isExtracted(_ appName: String) -> Bool {
        var result = false
        cacheQueue.sync { result = extractedApps.contains(appName) }
        return result
    }

    private static func markExtracted(_ appName: String) {
        cacheQueue.async { extractedApps.insert(appName) }
    }

    // MARK: - Bitmap Helpers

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
        URL(fileURLWithPath: dir).appendingPathComponent("\(appName).png")
    }

    private static func fail(_ path: String, _ message: String) {
        print("❌ \(path)")
        print("    \(message)\n")
    }
}
