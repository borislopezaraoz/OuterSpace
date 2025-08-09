import Foundation

public struct CommandRunner {
    /// Executes a command string and returns the output
    /// - Parameter command: The command to execute (e.g., "echo hello")
    /// - Returns: The command output as an optional string, nil if command fails
    public static func run(_ command: String) -> String? {
        let outputPipe = Pipe(), errorPipe = Pipe()
        let process = createProcess(command, outputPipe, errorPipe)
        do {
            try process.run()
            process.waitUntilExit()
            let output = readAndTrim(outputPipe), error = readAndTrim(errorPipe)
            if !error.isEmpty {
                print("CommandRunner: stderr: \(error)")
            }
            return process.terminationStatus == 0 ? output : nil
        } catch {
            print("CommandRunner: Failed to execute '\(command)': \(error)")
            return nil
        }
    }

    private static func createProcess(_ command: String, _ outputPipe: Pipe, _ errorPipe: Pipe) -> Process {
        let p = Process()
        p.launchPath = "/bin/sh"
        p.arguments = ["-c", command]
        p.standardOutput = outputPipe
        p.standardError = errorPipe
        return p
    }

    private static func readAndTrim(_ pipe: Pipe) -> String {
        let data = pipe.fileHandleForReading.readDataToEndOfFile()
        return String(data: data, encoding: .utf8)?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
    }
}
