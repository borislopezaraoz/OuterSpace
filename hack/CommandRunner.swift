import Foundation

// ---------------------------
// CommandValue
// ---------------------------
public enum CommandValue {
    case value(Any)       // Can store String, Int, Bool, etc.
    case command(String)
}

extension CommandValue: ExpressibleByStringLiteral {
    public init(stringLiteral value: StringLiteralType) {
        self = .value(value)
    }
}

extension CommandValue: ExpressibleByIntegerLiteral {
    public init(integerLiteral value: Int) {
        self = .value(value)
    }
}

extension CommandValue: ExpressibleByBooleanLiteral {
    public init(booleanLiteral value: Bool) {
        self = .value(value)
    }
}

// ---------------------------
// CommandRunner
// ---------------------------
public class CommandRunner {
    public init() {}

    public func run(_ input: [String: CommandValue]) async -> [String: Any] {
        var results: [String: Any] = [:]

        await withTaskGroup(of: (String, Any?).self) { group in
            for (key, item) in input {
                switch item {
                case .value(let val):
                    results[key] = val
                case .command(let cmd):
                    group.addTask {
                        let output = CommandRunner.runCommand(cmd)
                        return (key, output)
                    }
                }
            }

            for await (key, output) in group {
                results[key] = output
            }
        }

        return results
    }

    private static func runCommand(_ command: String) -> String? {
        let process = Process()
        let outputPipe = Pipe()
        let errorPipe = Pipe()

        process.executableURL = URL(fileURLWithPath: "/bin/bash")
        process.arguments = ["-c", command]
        process.standardOutput = outputPipe
        process.standardError = errorPipe

        do {
            try process.run()
            process.waitUntilExit()

            let outputData = outputPipe.fileHandleForReading.readDataToEndOfFile()
            let errorData = errorPipe.fileHandleForReading.readDataToEndOfFile()

            let output = String(data: outputData, encoding: .utf8)?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
            let error = String(data: errorData, encoding: .utf8)?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""

            if process.terminationStatus != 0 || !error.isEmpty {
                return nil
            }

            return output
        } catch {
            return nil
        }
    }
}
