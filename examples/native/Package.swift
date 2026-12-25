// swift-tools-version: 5.9
import PackageDescription

// Native kit example: the reference server-URL model, the
// standard settings form, and a token/component gallery.
// Compile-checked for macOS and iOS; apps vendor these files
// like they vendor the design tokens.
let package = Package(
    name: "DesignSystemNativeExample",
    platforms: [.macOS(.v14), .iOS(.v17)],
    products: [
        .library(name: "DesignSystemExample", targets: ["DesignSystemExample"])
    ],
    targets: [
        .target(name: "DesignSystemExample", path: "Sources/DesignSystemExample")
    ]
)
