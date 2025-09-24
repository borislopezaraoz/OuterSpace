import Foundation

struct Utils {

    /// Convert a JSON string to a dictionary
    static func jsonStringToDictionary(_ json: String) -> [String: Any]? {
        (try? JSONSerialization.jsonObject(with: Data(json.utf8))) as? [String: Any]
    }

    /// Convert a JSON string to an array
    static func jsonStringToArray(_ json: String) -> [[String: Any]]? {
        (try? JSONSerialization.jsonObject(with: Data(json.utf8))) as? [[String: Any]]
    }

    /// Ensures a folder exists at the given path, creating it if necessary.
    static func ensureFolder(_ path: String) throws {
        let fm = FileManager.default
        if !fm.fileExists(atPath: path) {
            try fm.createDirectory(atPath: path, withIntermediateDirectories: true)
        }
    }
}
