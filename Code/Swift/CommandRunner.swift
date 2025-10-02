import os
import Foundation

private let log = PublicLogger(subsystem: OUTERSPACE, category: "CommandRunner")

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
            let output = readAndTrim(outputPipe)
            let error = readAndTrim(errorPipe)

            if process.terminationStatus != 0 || !error.isEmpty {
                log.error("""
                CommandRunner Error
                  Command : \(command)
                  Stderr  : \(error.isEmpty ? "<none>" : error)
                  ExitCode: \(process.terminationStatus)

                """)
                return nil
            }

            return output
        } catch {
            log.error("""
            CommandRunner Exception
              Command : \(command)
              Error   : \(error.localizedDescription)

            """)
            return nil
        }
    }

    private static func createProcess(_ command: String, _ outputPipe: Pipe, _ errorPipe: Pipe) -> Process {
        let process = Process()
        
        let components = command.split(separator: " ").map(String.init)
        guard let executable = components.first else { return process }
        
        process.executableURL = URL(fileURLWithPath: executable)
        process.arguments = Array(components.dropFirst())
        
        process.standardOutput = outputPipe
        process.standardError = errorPipe
        return process
    }

    private static func readAndTrim(_ pipe: Pipe) -> String {
        let data = pipe.fileHandleForReading.readDataToEndOfFile()
        return String(data: data, encoding: .utf8)?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
    }
}
