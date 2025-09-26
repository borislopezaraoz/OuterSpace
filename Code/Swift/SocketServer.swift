import os
import Foundation

private let log = PublicLogger(subsystem: "OuterSpace", category: "SocketServer")

/// A simple UNIX domain socket server that listens on a given path
/// and passes received messages as strings to a callback.
public enum SocketServer {

    /// Starts the socket server on the given filesystem path.
    /// - Parameters:
    ///   - path: Filesystem path for the UNIX socket.
    ///   - callback: Closure called with each received message.
    public static func start(path: String, callback: @escaping (String) -> Void) {
        unlink(path) // Remove any existing socket file

        guard let serverSocket = createSocket() else { return }
        guard bindSocket(serverSocket, to: path) else {
            close(serverSocket)
            return
        }

        listen(serverSocket, 10)
        log.info("Server listening on \(path)")

        acceptLoop(serverSocket, callback: callback)
    }

    /// Creates a UNIX domain socket.
    private static func createSocket() -> Int32? {
        let socketFD = socket(AF_UNIX, SOCK_STREAM, 0)
        guard socketFD >= 0 else {
            perror("socket")
            return nil
        }
        return socketFD
    }

    /// Binds the socket to the specified filesystem path.
    private static func bindSocket(_ socketFD: Int32, to path: String) -> Bool {
        var addr = sockaddr_un()
        addr.sun_family = sa_family_t(AF_UNIX)

        let pathCChars = path.utf8CString
        let pathBytes = pathCChars.map { UInt8(bitPattern: $0) }

        withUnsafeMutableBytes(of: &addr.sun_path) { sunPathBuffer in
            sunPathBuffer.copyBytes(from: pathBytes)
        }

        let result = withUnsafePointer(to: &addr) {
            $0.withMemoryRebound(to: sockaddr.self, capacity: 1) {
                bind(socketFD, $0, socklen_t(MemoryLayout<sockaddr_un>.size))
            }
        }

        if result != 0 {
            perror("bind")
            return false
        }
        return true
    }

    /// Accepts connections in a loop and processes messages.
    private static func acceptLoop(_ serverSocket: Int32, callback: @escaping (String) -> Void) {
        DispatchQueue.global(qos: .background).async {
            while true {
                let clientSocket = accept(serverSocket, nil, nil)
                if clientSocket < 0 {
                    perror("accept")
                    continue
                }

                handleClient(clientSocket, callback: callback)
                close(clientSocket)
            }
        }
    }

    /// Reads data from a client socket and passes it to the callback.
    private static func handleClient(_ clientSocket: Int32, callback: @escaping (String) -> Void) {
        var buffer = [UInt8](repeating: 0, count: 1024 * 1024)
        let bytesRead = read(clientSocket, &buffer, buffer.count)
        if bytesRead > 0,
           let message = String(bytes: buffer.prefix(bytesRead), encoding: .utf8) {
            callback(message)
        }
    }
}
