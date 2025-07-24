// swift-tools-version: 6.1
// The swift-tools-version declares the minimum version of Swift required to build this package.

import PackageDescription

let package = Package(
    name: "OuterSpace",
    platforms: [
        .macOS(.v10_15)
    ],
    targets: [
        .executableTarget(
            name: "OuterSpace",
            resources: [.copy("../web")]),
        .testTarget(
            name: "OuterSpaceTests",
            dependencies: ["OuterSpace"]),
    ]
)
