import Foundation
import AppKit

public struct AppIconExtractor {

    // MARK: - Public

    public static func extractIcons(_ input: String, to outputDir: String = "/tmp/OuterSpace/web/img") {

        let fileManager = FileManager.default
        let tmpWeb = URL(fileURLWithPath: outputDir)
        if !fileManager.fileExists(atPath: tmpWeb.path) {
            try? fileManager.createDirectory(at: tmpWeb, withIntermediateDirectories: true)
        }

        let appPaths = input.split(separator: "\n")
            .map { $0.trimmingCharacters(in: .whitespacesAndNewlines) }
            .filter { !$0.isEmpty }

        for appPath in appPaths { process(appPath, to: outputDir) }
    }

    // MARK: - Private

    private static func process(_ appPath: String, to outputDir: String) {
        let outputURL = makeOutputURL(for: appPath, in: outputDir)

        if !FileManager.default.fileExists(atPath: appPath) {
            fail(appPath, "path does not exist"); return
        }
        if FileManager.default.fileExists(atPath: outputURL.path) {
            ok(appPath); return
        }
        guard let bitmap = loadBitmap(for: appPath) else {
            fail(appPath, "could not rasterize icon"); return
        }
        guard let pngData = bitmap.representation(using: .png, properties: [:]) else {
            fail(appPath, "failed to create PNG data"); return
        }
        do {
            try pngData.write(to: outputURL)
            ok(appPath)
        } catch {
            fail(appPath, "failed to save PNG: \(error.localizedDescription)")
        }
    }

    private static func ok(_ path: String) {
        print("✅ \(path)")
    }

    private static func fail(_ path: String, _ message: String) {
        print("❌ \(path)")
        print("    \(message)\n")
    }

    private static func loadBitmap(for path: String) -> NSBitmapImageRep? {
        let icon = NSWorkspace.shared.icon(forFile: path)
        let size = NSSize(width: 512, height: 512)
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

    private static func makeOutputURL(for path: String, in dir: String) -> URL {
        let name = URL(fileURLWithPath: path).deletingPathExtension().lastPathComponent
        return URL(fileURLWithPath: dir).appendingPathComponent("\(name).png")
    }
}
