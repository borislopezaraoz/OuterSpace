import Foundation

public enum SocketServer {

    public static func start(path: String, callback: @escaping (String) -> Void) {
        unlink(path) // Remove existing socket file if any

        let serverFD = socket(AF_UNIX, SOCK_STREAM, 0)
        guard serverFD >= 0 else {
            perror("socket")
            return
        }

        var addr = sockaddr_un()
        addr.sun_family = sa_family_t(AF_UNIX)

        // Convert CChar array (Int8) to UInt8 array safely
        let pathCChars = path.utf8CString // [CChar]
        let pathBytes = pathCChars.map { UInt8(bitPattern: $0) } // [UInt8]

        withUnsafeMutableBytes(of: &addr.sun_path) { sunPathBuffer in
            sunPathBuffer.copyBytes(from: pathBytes)
        }

        let bindResult = withUnsafePointer(to: &addr) {
            $0.withMemoryRebound(to: sockaddr.self, capacity: 1) {
                bind(serverFD, $0, socklen_t(MemoryLayout<sockaddr_un>.size))
            }
        }

        guard bindResult == 0 else {
            perror("bind")
            close(serverFD)
            return
        }

        listen(serverFD, 10)
        print("Server listening on \(path)")

        DispatchQueue.global(qos: .background).async {
            while true {
                let clientFD = accept(serverFD, nil, nil)
                if clientFD < 0 {
                    perror("accept")
                    continue
                }

                var buffer = [UInt8](repeating: 0, count: 1024 * 1024)
                let bytesRead = read(clientFD, &buffer, buffer.count)
                if bytesRead > 0 {
                    let bytes = buffer.prefix(bytesRead)
                    if let message = String(data: Data(bytes), encoding: .utf8) {
                        callback(message)
                    } else {
                        let hex = bytes.map { String(format: "%02X", $0) }.joined(separator: " ")
                        print("❌ Invalid UTF-8 received (\(bytesRead) bytes): [\(hex)]")
                    }
                }

                close(clientFD)
            }
        }
    }

}
