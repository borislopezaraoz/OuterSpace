import Foundation

/// Encapsulates AeroSpace window manager commands and ensures valid JSON responses
public struct Aerospace {
    
    // MARK: - Constants
    
    /// Standard window attributes for AeroSpace queries
    private static let windowAttributes: [String] = [
        "monitor-id",
        "workspace", 
        "workspace-is-focused",
        "workspace-is-visible",
        "app-bundle-id",
        "app-name",
        "app-pid",
        "app-exec-path",
        "app-bundle-path",
        "window-id",
        "window-title",
        "window-is-fullscreen"
    ]
    
    // MARK: - Public API
    
    /// Lists all windows from AeroSpace with comprehensive information
    /// - Returns: Valid JSON object containing window data, or empty array on failure
    public static func listAllWindows() -> Any {
        return executeListWindows(scope: .all)
    }
    
    /// Lists only the focused window from AeroSpace
    /// - Returns: Valid JSON object containing focused window data, or empty array on failure
    public static func listFocusedWindow() -> Any {
        return executeListWindows(scope: .focused)
    }
    
    // MARK: - Private types
    
    private enum WindowScope {
        case all
        case focused
        
        var commandFlag: String {
            switch self {
            case .all: return "--all"
            case .focused: return "--focused"
            }
        }
    }
    
    // MARK: - Private implementation
    
    /// Executes list-windows command with specified scope
    private static func executeListWindows(scope: WindowScope) -> Any {
        let format = buildFormatString(attributes: windowAttributes)
        let command = buildListWindowsCommand(scope: scope, format: format)
        return executeCommand(command)
    }
    
    /// Builds the format string from an array of attributes
    private static func buildFormatString(attributes: [String]) -> String {
        return attributes
            .map { "%{\($0)}" }
            .joined(separator: " ")
    }
    
    /// Builds the complete list-windows command
    private static func buildListWindowsCommand(scope: WindowScope, format: String) -> String {
        return "aerospace list-windows \(scope.commandFlag) --json --format \"\(format)\""
    }
    
    /// Executes a command and returns parsed JSON object
    private static func executeCommand(_ command: String) -> Any {
        guard let output = CommandRunner.run(command),
              let jsonObject = parseJSON(output) else {
            return []
        }
        return jsonObject
    }
    
    /// Parses JSON string into object
    private static func parseJSON(_ jsonString: String) -> Any? {
        guard let data = jsonString.data(using: .utf8),
              let object = try? JSONSerialization.jsonObject(with: data) else {
            return nil
        }
        return object
    }
}