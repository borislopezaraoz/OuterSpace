import Foundation

private let log = PublicLogger(subsystem: OUTERSPACE, category: "Utils")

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

    static func saveJSON(to url: URL, data: Any) throws {
        let jsonData = try JSONSerialization.data(withJSONObject: data, options: [.prettyPrinted])
        try jsonData.write(to: url, options: .atomic)
    }

    static func loadJSON(from url: URL) throws -> Any {
        let jsonData = try Data(contentsOf: url)
        return try JSONSerialization.jsonObject(with: jsonData)
    }

    /// Attempts to load JSON from URLs in order, returning the first successful load
    static func loadJSONWithFallback(_ urls: URL...) -> Any? {
        for url in urls {
            if let data = try? loadJSON(from: url) {
                return data
            }
        }
        return nil
    }

    static func append(_ base: URL, _ path: String) -> URL {
        return base.appendingPathComponent(path)
    }

}
