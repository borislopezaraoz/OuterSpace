import Foundation

// Constants
private let poolWaitIntervalNs: UInt64 = 10_000_000

// ValueOrCommand
public enum ValueOrCommand {
    case value(Any)
    case command(String)
}

extension ValueOrCommand: ExpressibleByStringLiteral {
    public init(stringLiteral value: StringLiteralType) { self = .value(value) }
}
extension ValueOrCommand: ExpressibleByIntegerLiteral {
    public init(integerLiteral value: Int) { self = .value(value) }
}
extension ValueOrCommand: ExpressibleByBooleanLiteral {
    public init(booleanLiteral value: Bool) { self = .value(value) }
}

// CommandRunner
public class CommandRunner {
    private let pool: ProcessPool

    public init(poolSize: Int = 4) {
        self.pool = ProcessPool(size: poolSize)
    }

    public func run(_ input: [String: ValueOrCommand]) async -> [String: Any] {
        var results: [String: Any] = [:]

        await withTaskGroup(of: (String, Any?).self) { group in
            for (key, item) in input {
                switch item {
                case .value(let val):
                    results[key] = val
                case .command(let cmd):
                    group.addTask {
                        let output = await self.pool.run(cmd)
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
}

// ProcessPool
actor ProcessPool {
    private var ready: [PreSpawnedProcess] = []

    init(size: Int) {
        Task { await fillPool(size) }
    }

    func run(_ command: String) async -> String? {
        // Wait until a process is ready
        while ready.isEmpty { try? await Task.sleep(nanoseconds: poolWaitIntervalNs) }

        // Take one, run command, then replace it
        let process = ready.removeFirst()
        let output = process.run(command)
        Task { await replace(process) }
        return output
    }

    private func fillPool(_ size: Int) async {
        for _ in 0..<size {
            ready.append(PreSpawnedProcess())
        }
    }

    private func replace(_ process: PreSpawnedProcess) async {
        ready.append(PreSpawnedProcess())
    }
}

// PreSpawnedProcess
final class PreSpawnedProcess {
    func run(_ command: String) -> String? {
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

            let output = read(from: outputPipe)
            let error = read(from: errorPipe)

            if process.terminationStatus != 0 || !error.isEmpty {
                return nil
            }

            return output
        } catch {
            return nil
        }
    }

    private func read(from pipe: Pipe) -> String {
        String(data: pipe.fileHandleForReading.readDataToEndOfFile(),
               encoding: .utf8)?
            .trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
    }
}
