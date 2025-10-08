import Foundation

// ---------------------------
// ValueOrCommand
// ---------------------------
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

// ---------------------------
// CommandRunner
// ---------------------------
public final class CommandRunner {
    private let pool = ProcessPool(size: 4)

    public init() {}

    public func run(_ input: [String: ValueOrCommand]) async -> [String: Any] {
        var results: [String: Any] = [:]

        await withTaskGroup(of: (String, Any?).self) { group in
            for (key, item) in input {
                switch item {
                case .value(let val):
                    results[key] = val
                case .command(let cmd):
                    group.addTask {
                        let output = await self.pool.runCommand(cmd)
                        return (key, output)
                    }
                }
            }
            for await (key, output) in group { results[key] = output }
        }
        return results
    }
}

// ---------------------------
// ProcessPool
// ---------------------------
private actor ProcessPool {
    private let size: Int
    private var ready: [PreSpawnedProcess] = []

    init(size: Int) {
        self.size = size
        Task { await fillPool() }
    }

    func runCommand(_ cmd: String) async -> String? {
        let process = await acquire()
        let result = process.run(cmd)
        await replace(process)
        return result
    }

    // Get a process, waiting if none is ready
    private func acquire() async -> PreSpawnedProcess {
        while ready.isEmpty { try? await Task.sleep(nanoseconds: 10_000_000) }
        return ready.removeFirst()
    }

    private func replace(_ old: PreSpawnedProcess) async {
        let new = PreSpawnedProcess()
        ready.append(new)
    }

    private func fillPool() async {
        ready = (0..<size).map { _ in PreSpawnedProcess() }
    }
}

// ---------------------------
// PreSpawnedProcess
// ---------------------------
private struct PreSpawnedProcess {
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
            return processResult(process, out: outputPipe, err: errorPipe)
        } catch {
            return nil
        }
    }

    private func processResult(_ process: Process, out: Pipe, err: Pipe) -> String? {
        let output = out.read()
        let error = err.read()
        guard process.terminationStatus == 0, error.isEmpty else { return nil }
        return output
    }
}

private extension Pipe {
    func read() -> String {
        let data = fileHandleForReading.readDataToEndOfFile()
        return String(data: data, encoding: .utf8)?
            .trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
    }
}
