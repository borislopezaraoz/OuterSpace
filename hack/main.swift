import Foundation

@main
struct Main {
    static func main() async {
        let runner = CommandRunner()

        let input: [String: ValueOrCommand] = [
            "foo": "this is a plain value",
            "bar": .command("echo Hello"),
            "date": .command("date +%Y-%m-%d"),
            "enabled": true,
            "count": 100
        ]

        let out = await runner.run(input)
        print(out)
    }
}
