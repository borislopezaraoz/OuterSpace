import Foundation
import AppKit

public struct AppIconExtractor {

    // MARK: - Public

    public static func extractIcons(to outputDir: URL) {
        // TODO receive app list
        guard let apps = Aerospace.listApps() else { return }
        apps.forEach { app in
            if let path = app["app-bundle-path"] as? String,
               let name = app["app-name"] as? String {
                DispatchQueue.global(qos: .userInitiated).async {
                    extractIcon(appPath: path, appName: name, outputDir: outputDir)
                }
            }
        }
    }

    // MARK: - Private

    private static func extractIcon(appPath: String, appName: String, outputDir: URL) {
        let outputURL = makeOutputURL(for: appName, in: outputDir.path)

        if !FileManager.default.fileExists(atPath: appPath) {
            fail(appPath, "path does not exist"); return
        }
        if FileManager.default.fileExists(atPath: outputURL.path) {
            return
        }
        guard let bitmap = loadBitmap(for: appPath) else {
            fail(appPath, "could not rasterize icon"); return
        }
        guard let pngData = bitmap.representation(using: .png, properties: [:]) else {
            fail(appPath, "failed to create PNG data"); return
        }
        do {
            try pngData.write(to: outputURL)
        } catch {
            fail(appPath, "failed to save icon \(outputURL): \(error.localizedDescription)")
        }
    }

    private static func fail(_ path: String, _ message: String) {
        print("❌ \(path)")
        print("    \(message)\n")
    }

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

    private static func makeOutputURL(for appName: String, in dir: String) -> URL {
        return URL(fileURLWithPath: dir).appendingPathComponent("\(appName).png")
    }
}
