import Foundation

print("OuterSpace starting...")

Task { @MainActor in
    let hud = HUD()
    hud.show()
    print("HUD displayed. Press Ctrl+C to exit.")
}

// Keep the application running
RunLoop.main.run()
