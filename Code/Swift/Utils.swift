import Foundation

private let log = PublicLogger(subsystem: OUTERSPACE, category: "Utils")

func append(_ base: URL, _ path: String) -> URL {
    return base.appendingPathComponent(path)
}

enum JSONParsingError: Error {
    case invalidType
}

func parseJSON<T>(_ data: Data) throws -> T {
    try JSONSerialization.jsonObject(with: data) as? T ?? { throw JSONParsingError.invalidType }()
}

func parseJSON<T>(_ string: String) throws -> T {
    try parseJSON(Data(string.utf8))
}

func loadJSON<T>(from url: URL) throws -> T {
    try parseJSON(Data(contentsOf: url))
}

func saveJSON(data: Any, to url: URL) throws {
    let jsonData = try JSONSerialization.data(withJSONObject: data, options: [.prettyPrinted])
    try jsonData.write(to: url, options: .atomic)
}

/// Attempts to load JSON from URLs in order, returning the first successful load
func loadJSONWithFallback<T>(_ urls: URL...) throws -> T {
    var lastError: Error?
    var lastErrorMessage: String?
    for url in urls {
        do {
            return try loadJSON(from: url)
        } catch {
            log.warn("Failed to load JSON from \(url)")
            lastError = error
            lastErrorMessage = "Failed to load JSON from \(url): \(error)"
        }
    }
    log.error(lastErrorMessage!)
    throw lastError!
}

/// Ensures a folder exists at the given path, creating it if necessary.
func ensureFolder(_ url: URL) throws {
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
func ensureFileExists(_ url: URL) throws {
    var isDir: ObjCBool = false
    if !FileManager.default.fileExists(atPath: url.path, isDirectory: &isDir) {
        throw FileError.doesNotExist(path: url.path)
    }
    if isDir.boolValue {
        throw FileError.isDirectory(path: url.path)
    }
}

func timestamp() -> Int {
    return Int(Date().timeIntervalSince1970 * 1000)
}

/// Resolves a dictionary of closures concurrently and returns the result.
/// Synchronous closures run in parallel on background threads.
func concurrentDict(_ dictionary: [String: () -> Any?]) async -> [String: Any?] {
    await withTaskGroup(of: (String, Any?).self) { group in
        for (key, closure) in dictionary {
            group.addTask { (key, closure()) }
        }
        var result = [String: Any?]()
        for await (key, value) in group { result[key] = value }
        return result
    }
}
