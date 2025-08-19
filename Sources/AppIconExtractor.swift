import Foundation
import AppKit

public struct AppIconExtractor {

    public static func extractIcons(_ input: String, to outputDir: String = "/tmp/OuterSpace/img") {
        input.split(separator: "\n")
            .map { $0.trimmingCharacters(in: .whitespacesAndNewlines) }
            .filter { !$0.isEmpty }
            .forEach { extractIcon(from: $0, to: outputDir) }
    }

    // MARK: - Private helpers

    private static func extractIcon(from appPath: String, to outputDir: String) {
        guard FileManager.default.fileExists(atPath: appPath) else {
            print("✗ Path does not exist: \(appPath)")
            return
        }

        let outputURL = makeOutputURL(for: appPath, in: outputDir)
        if FileManager.default.fileExists(atPath: outputURL.path) {
            return // already saved, nothing to do
        }

        guard let bitmap = loadBitmap(for: appPath) else {
            print("✗ Could not rasterize icon: \(appPath)")
            return
        }

        guard let pngData = bitmap.representation(using: .png, properties: [:]) else {
            print("✗ Failed to create PNG data: \(appPath)")
            return
        }

        do {
            try pngData.write(to: outputURL)
        } catch {
            print("✗ Failed to save PNG for \(appPath): \(error)")
        }
    }

    /// Always rasterizes the icon to a bitmap (512x512 by default).
    private static func loadBitmap(for appPath: String) -> NSBitmapImageRep? {
        let icon = NSWorkspace.shared.icon(forFile: appPath)
        let size = NSSize(width: 512, height: 512)
        icon.size = size

        guard let rep = NSBitmapImageRep(
            bitmapDataPlanes: nil,
            pixelsWide: Int(size.width),
            pixelsHigh: Int(size.height),
            bitsPerSample: 8,
            samplesPerPixel: 4,
            hasAlpha: true,
            isPlanar: false,
            colorSpaceName: .deviceRGB,
            bytesPerRow: 0,
            bitsPerPixel: 0
        ) else {
            return nil
        }

        NSGraphicsContext.saveGraphicsState()
        NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
        icon.draw(in: NSRect(origin: .zero, size: size))
        NSGraphicsContext.restoreGraphicsState()

        return rep
    }

    private static func makeOutputURL(for appPath: String, in dir: String) -> URL {
        let name = URL(fileURLWithPath: appPath).deletingPathExtension().lastPathComponent
        return URL(fileURLWithPath: dir).appendingPathComponent("\(name).png")
    }
}
