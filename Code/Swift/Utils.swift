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

    static func resolveDictParallel(_ dictionary: [String: () -> Any], completion: @escaping ([String: Any]) -> Void) {
        let group = DispatchGroup()
        var result = [String: Any]()
        let lock = NSLock()

        for (key, closure) in dictionary {
            group.enter()
            DispatchQueue.global().async {
                let value = closure()
                lock.lock()
                result[key] = value
                lock.unlock()
                group.leave()
            }
        }

        group.notify(queue: .main) {
            completion(result)
        }
    }

}
