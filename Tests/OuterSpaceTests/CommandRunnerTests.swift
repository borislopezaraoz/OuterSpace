import Testing
@testable import OuterSpace

@Test func testRunEchoCommand() {
    let result = CommandRunner.run("echo hello")
    #expect(result == "hello")
}

@Test func testRunEmptyCommand() {
    let result = CommandRunner.run("")
    #expect(result == "")
}

@Test func testRunInvalidCommand() {
    let result = CommandRunner.run("nonexistentcommand123")
    #expect(result == nil)
}