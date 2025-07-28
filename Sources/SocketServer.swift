import Foundation

/// Starts a Unix socket server at the given path.
/// Calls `onMessage(json)` for each valid JSON message received.
func startSocketServer(path: String = "/tmp/outerspace.sock", onMessage: @escaping (Any) -> Void) {
    try? FileManager.default.removeItem(atPath: path) // Clean old socket
    
    DispatchQueue.global(qos: .background).async {
        let serverSocket = socket(AF_UNIX, SOCK_STREAM, 0)
        guard serverSocket != -1 else {
            print("❌ Failed to create socket")
            return
        }
        
        var addr = sockaddr_un()
        addr.sun_family = sa_family_t(AF_UNIX)
        let pathSize = MemoryLayout.size(ofValue: addr.sun_path)
        _ = withUnsafeMutablePointer(to: &addr.sun_path.0) { ptr in
            path.withCString { cString in
                strncpy(ptr, cString, pathSize)
            }
        }
        
        let addrSize = MemoryLayout<sockaddr_un>.size
        let bindResult = withUnsafePointer(to: &addr) { ptr in
            ptr.withMemoryRebound(to: sockaddr.self, capacity: 1) { sockaddrPtr in
                bind(serverSocket, sockaddrPtr, socklen_t(addrSize))
            }
        }
        
        guard bindResult == 0 else {
            print("❌ Failed to bind socket to \(path)")
            close(serverSocket)
            return
        }
        
        guard listen(serverSocket, 5) == 0 else {
            print("❌ Failed to listen on socket")
            close(serverSocket)
            return
        }
        
        print("🟢 Listening on \(path)")
        
        while true {
            let clientSocket = accept(serverSocket, nil, nil)
            guard clientSocket != -1 else { continue }
            
            DispatchQueue.global(qos: .background).async {
                handleClient(clientSocket, onMessage: onMessage)
            }
        }
    }
}

/// Handles a client connection, reads JSON messages and calls the callback.
private func handleClient(_ socket: Int32, onMessage: @escaping (Any) -> Void) {
    defer { close(socket) }
    
    var buffer = Data()
    let readBuffer = UnsafeMutablePointer<UInt8>.allocate(capacity: 1024)
    defer { readBuffer.deallocate() }
    
    while true {
        let bytesRead = read(socket, readBuffer, 1024)
        guard bytesRead > 0 else { break }
        
        buffer.append(readBuffer, count: bytesRead)
        
        // Process complete lines
        while let newlineIndex = buffer.firstIndex(of: UInt8(ascii: "\n")) {
            let lineData = buffer.prefix(upTo: newlineIndex)
            buffer = buffer.dropFirst(newlineIndex + 1)
            
            if let line = String(data: lineData, encoding: .utf8) {
                parseJSON(line).map { json in
                    DispatchQueue.main.async {
                        onMessage(json)
                    }
                }
            }
        }
    }
}

/// Tries to parse JSON from a string, logs and returns nil on failure.
private func parseJSON(_ text: String) -> Any? {
    guard let data = text.data(using: .utf8) else { return nil }
    do {
        return try JSONSerialization.jsonObject(with: data)
    } catch {
        print("❌ Invalid JSON: \(text)")
        return nil
    }
}
