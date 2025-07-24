import Foundation

/// Executes shell commands and returns their output
public struct CommandRunner {
    
    /// Executes a command string and returns the output
    /// - Parameter command: The command to execute (e.g., "echo hello")
    /// - Returns: The command output as a string, or empty string if command fails
    public static func run(_ command: String) -> String {
        let task = Process()
        let outputPipe = Pipe()
        let errorPipe = Pipe()
        
        task.standardOutput = outputPipe
        task.standardError = errorPipe
        task.arguments = ["-c", command]
        task.launchPath = "/bin/sh"
        
        do {
            try task.run()
            task.waitUntilExit()
            
            // Return output only if command succeeded
            if task.terminationStatus == 0 {
                let data = outputPipe.fileHandleForReading.readDataToEndOfFile()
                return String(data: data, encoding: .utf8)?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
            } else {
                return ""
            }
        } catch {
            return ""
        }
    }
}