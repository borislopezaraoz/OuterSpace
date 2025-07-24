import Foundation

/// A simple, persistent Unix socket server that receives a JSON string
/// and passes it to a handler function along with the client socket fd.
/// Designed to support a HUD UI by receiving commands and replying after user interaction.
final class SocketServer {
    private let socketPath = "/tmp/aerospace-hud.sock"
    private var onMessage: ((String, Int32) -> Void)?

    /// Starts the server and listens for incoming client connections.
    /// - Parameter onMessage: Called with the JSON string and client fd.
    func start(onMessage: @escaping (String, Int32) -> Void) {
        self.onMessage = onMessage
        removeOldSocket()
        let serverFD = createAndBindSocket()
        listen(serverFD, 5)
        print("🧠 Listening on \(socketPath)")
        acceptClients(on: serverFD)
    }

    // MARK: - Private

    /// Deletes any existing socket file at the path.
    private func removeOldSocket() {
        unlink(socketPath)
    }

    /// Creates a Unix domain socket and binds it to `socketPath`.
    private func createAndBindSocket() -> Int32 {
        let fd = socket(AF_UNIX, SOCK_STREAM, 0)
        guard fd >= 0 else {
            perror("socket")
            exit(1)
        }

        var addr = sockaddr_un()
        addr.sun_family = sa_family_t(AF_UNIX)

        _ = withUnsafeMutablePointer(to: &addr.sun_path) {
            $0.withMemoryRebound(to: CChar.self, capacity: socketPath.utf8CString.count) {
                strncpy($0, socketPath, socketPath.utf8CString.count)
            }
        }

        let addrSize = socklen_t(MemoryLayout.size(ofValue: addr))
        let result = withUnsafePointer(to: &addr) {
            $0.withMemoryRebound(to: sockaddr.self, capacity: 1) {
                bind(fd, $0, addrSize)
            }
        }

        guard result == 0 else {
            perror("bind")
            exit(1)
        }

        return fd
    }

    /// Accepts incoming clients on a background thread.
    private func acceptClients(on serverFD: Int32) {
        DispatchQueue.global().async {
            while true {
                var clientAddr = sockaddr()
                var len: socklen_t = socklen_t(MemoryLayout<sockaddr>.size)
                let clientFD = accept(serverFD, &clientAddr, &len)
                if clientFD < 0 {
                    perror("accept")
                    continue
                }

                print("📡 Client connected (fd: \(clientFD))")
                DispatchQueue.global().async {
                    self.handleClient(fd: clientFD)
                }
            }
        }
    }

    /// Reads incoming data from the client and calls the handler.
    private func handleClient(fd: Int32) {
        var buffer = [UInt8](repeating: 0, count: 8192)
        let bytesRead = read(fd, &buffer, buffer.count)

        guard bytesRead > 0 else {
            print("⚠️ Client closed connection or read failed")
            close(fd)
            return
        }

        let data = Data(buffer.prefix(bytesRead))
        guard let json = String(data: data, encoding: .utf8) else {
            print("❌ Failed to decode UTF-8 JSON")
            close(fd)
            return
        }

        print("📨 Received JSON: \(json)")

        DispatchQueue.main.async {
            self.onMessage?(json, fd)
        }
    }
}
