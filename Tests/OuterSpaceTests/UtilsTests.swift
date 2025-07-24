import Testing
@testable import OuterSpace

@Test func testReverseString() {
    #expect(reverseString("hello") == "olleh")
    #expect(reverseString("") == "")
    #expect(reverseString("a") == "a")
    #expect(reverseString("Hello OuterSpace!") == "!ecapSretuO olleH")
}