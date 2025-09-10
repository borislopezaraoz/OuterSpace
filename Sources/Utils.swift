import Foundation

struct Utils {

    static func runInBackground(_ qos: DispatchQoS.QoSClass = .userInitiated, _ block: @escaping () -> Void) {
        DispatchQueue.global(qos: qos).async(execute: block)
    }

    static func runAfterDelay(_ action: @escaping () -> Void, delay: TimeInterval = 0.04) {
        DispatchQueue.main.asyncAfter(deadline: .now() + delay, execute: action)
    }

    /// Convert a JSON string to a dictionary
    static func jsonStringToDictionary(_ json: String) -> [String: Any]? {
        (try? JSONSerialization.jsonObject(with: Data(json.utf8))) as? [String: Any]
    }

    static func jsonStringToArray(_ json: String) -> [[String: Any]]? {
        (try? JSONSerialization.jsonObject(with: Data(json.utf8))) as? [[String: Any]]
    }

    /// Copies all files from a source directory URL to a destination path on disk.
    /// Existing files at the destination with the same name are overwritten.
    static func copyContents(from srcURL: URL, to dstPath: String) throws {
        let fm = FileManager.default
        try ensureFolder(dstPath)
        let contents = try fm.contentsOfDirectory(at: srcURL, includingPropertiesForKeys: nil)
        for file in contents {
            let dst = URL(fileURLWithPath: dstPath).appendingPathComponent(file.lastPathComponent)
            if fm.fileExists(atPath: dst.path) {
                try fm.removeItem(at: dst)
            }
            try fm.copyItem(at: file, to: dst)
        }
    }

    /// Deletes any existing folder at the destination and copies a folder from the app bundle to that destination.
    /// Throws if the folder does not exist in the bundle or if copying fails.
    static func recreateBundleFolder(named folderName: String, to dstURL: URL) throws {
        if FileManager.default.fileExists(atPath: dstURL.path) {
            try FileManager.default.removeItem(at: dstURL)
        }

        try ensureFolder(dstURL.path)

        guard let srcURL = Bundle.main.resourceURL?.appendingPathComponent(folderName) else {
            throw NSError(
                domain: "FileUtils",
                code: 1,
                userInfo: [NSLocalizedDescriptionKey: "Bundle folder '\(folderName)' not found"]
            )
        }

        try copyContents(from: srcURL, to: dstURL.path)
    }

    /// Ensures a folder exists at the given path, creating it if necessary.
    static func ensureFolder(_ path: String) throws {
        let fm = FileManager.default
        if !fm.fileExists(atPath: path) {
            try fm.createDirectory(atPath: path, withIntermediateDirectories: true)
        }
    }
}
