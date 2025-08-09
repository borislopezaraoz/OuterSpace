import Foundation

/// Executes shell commands and returns their output
public struct CommandRunner {
    
    /// Executes a command string and returns the output
    /// - Parameter command: The command to execute (e.g., "echo hello")
    /// - Returns: The command output as an optional string, nil if command fails
    public static func run(_ command: String) -> String? {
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
            
            let outputData = outputPipe.fileHandleForReading.readDataToEndOfFile()
            let errorData = errorPipe.fileHandleForReading.readDataToEndOfFile()
            let output = String(data: outputData, encoding: .utf8)?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
            let error = String(data: errorData, encoding: .utf8)?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
            
            // print("CommandRunner: '\(command)' -> exit code: \(task.terminationStatus)")
            if !error.isEmpty {
                print("CommandRunner: stderr: \(error)")
            }
            
            // Return output only if command succeeded
            if task.terminationStatus == 0 {
                return output
            } else {
                return nil
            }
        } catch {
            print("CommandRunner: Failed to execute '\(command)': \(error)")
            return nil
        }
    }
}
