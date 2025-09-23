import Foundation
import AppKit

final class SimpleHTTPServer {
    private var process: Process?
    private var port: Int?

    init() {
        // Observe Cocoa app termination to stop the server automatically
        NotificationCenter.default.addObserver(
            self,
            selector: #selector(stopServer),
            name: NSApplication.willTerminateNotification,
            object: nil
        )
    }

    deinit {
        stop()
        NotificationCenter.default.removeObserver(self)
    }

    // MARK: - Public API

    /// Start the server exposing the given directory path
    /// Returns the URL of the server, e.g., http://localhost:12345
    func start(exposing path: String) throws -> URL {
        let port = try findFreePort()
        self.port = port
        try startServer(path: path, port: port)
        return URL(string: "http://localhost:\(port)")!
    }

    /// Stop the server if running
    @objc func stop() {
        process?.terminate()
        process = nil
    }

    // MARK: - Private Methods

    private func findFreePort() throws -> Int {
        let script = """
        import socket
        s = socket.socket()
        s.bind(('', 0))
        print(s.getsockname()[1])
        s.close()
        """
        let output = try runPythonScript(script)
        guard let port = Int(output.trimmingCharacters(in: .whitespacesAndNewlines)) else {
            throw NSError(domain: "SimpleHTTPServer", code: 1, userInfo: [NSLocalizedDescriptionKey: "Failed to parse free port"])
        }
        return port
    }

    private func startServer(path: String, port: Int) throws {
        let serverProcess = Process()
        serverProcess.executableURL = URL(fileURLWithPath: "/usr/bin/python3")
        serverProcess.arguments = ["-m", "http.server", "\(port)", "--directory", path]
        serverProcess.standardOutput = nil
        serverProcess.standardError = nil

        try serverProcess.run()
        self.process = serverProcess
    }

    private func runPythonScript(_ script: String) throws -> String {
        let process = Process()
        process.executableURL = URL(fileURLWithPath: "/usr/bin/python3")
        process.arguments = ["-c", script]

        let pipe = Pipe()
        process.standardOutput = pipe
        try process.run()
        process.waitUntilExit()

        let data = pipe.fileHandleForReading.readDataToEndOfFile()
        guard let output = String(data: data, encoding: .utf8) else {
            throw NSError(domain: "SimpleHTTPServer", code: 2, userInfo: [NSLocalizedDescriptionKey: "Failed to read script output"])
        }
        return output
    }

    // MARK: - Notification Handler

    @objc private func stopServer() {
        stop()
    }
}
