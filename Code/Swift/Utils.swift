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
    static func ensureFolder(_ url: URL) throws {
        let fileManager = FileManager.default
        if !fileManager.fileExists(atPath: url.path) {
            try fileManager.createDirectory(at: url, withIntermediateDirectories: true)
        }
    }

    enum FileError: Error {
        case doesNotExist(path: String)
        case isDirectory(path: String)
    }

    /// Ensures that a file exists at the given URL. Throws if it does not exist or is a directory.
    static func ensureFileExists(_ url: URL) throws {
        var isDir: ObjCBool = false
        if !FileManager.default.fileExists(atPath: url.path, isDirectory: &isDir) {
            throw FileError.doesNotExist(path: url.path)
        }
        if isDir.boolValue {
            throw FileError.isDirectory(path: url.path)
        }
    }

    static func timestamp() -> Int {
        return Int(Date().timeIntervalSince1970 * 1000)
    }

    /// Resolves a dictionary of closures concurrently and returns the result.
    /// Synchronous closures run in parallel on background threads.
    static func concurrentDict(_ dictionary: [String: () -> Any]) async -> [String: Any] {
        await withTaskGroup(of: (String, Any).self) { group in
            for (key, closure) in dictionary {
                group.addTask { (key, closure()) }
            }
            var result = [String: Any]()
            for await (key, value) in group { result[key] = value }
            return result
        }
    }

    static func save(to url: URL, data: Any) throws {
        let jsonData = try JSONSerialization.data(withJSONObject: data, options: [.prettyPrinted])
        guard let jsonString = String(data: jsonData, encoding: .utf8) else {
            throw NSError(domain: "EncodingError", code: -1)
        }
        let jsString = "const data = \(jsonString);\n"
        try jsString.write(to: url, atomically: true, encoding: .utf8)
    }

}
