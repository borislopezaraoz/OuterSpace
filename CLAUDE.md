# OuterSpace

## Definitions

AeroSpace is an i3-like tiling window manager for macOS

OuterSpace is an HUD for Aerospace written in Swift

version1 is a previous attempt at this idea, we can reuse a lot of code from version1

# References

[Aerospace guide](https://nikitabobko.github.io/AeroSpace/guide)
[Aerospace commands](https://nikitabobko.github.io/AeroSpace/commands)
[Swift functional programming](https://adabeat.com/fp/functional-programming-in-swift-a-comprehensive-guide/)

[version1](version1) contains code we can reuse:
- HUD window: uses Cocoa and WebKit to render and HTML page with transparency and round borders, very nice we want to use reuse most of this
   - HUD contains web elements: HTML, CSS and JS. This is also reusable but we need to extend it quite a lot. Most of the development will be here, socket and swift only passes the JSON to JS
- Unix socket server: we want to reuse this but simplified and improved. Our server does not need to respond anything only pass the incoming JSON to a callback function


# Philosophy

We want to write concise and readable code with a modern and functional style. This applies to Swift and JavaScript and all code.
Define a domain language and use it consistently in code, comments, documents and communication.
Avoid duplication of code, refactor and extract very short functions, pure if possible.
Always structure code in a top down logic: first high level logic and implementation details further down.
We want the code to be extremely easy to read and understand even for someone that doesn't know Swift, use short comments when the code is not 100% clear or have any peculiarities.

Prefer [Swift functional style](https://adabeat.com/fp/functional-programming-in-swift-a-comprehensive-guide/). For example use optionals instead of returning nill or empty strings. If needed add small helper types ot functions in Utils module so the rest of the code is more functional (for example a Result type).

## Code Style Examples

### Concise but Readable - The Aerospace Module Pattern

The `Aerospace.swift` module demonstrates our preferred coding style:

**Before (90 lines, verbose):**
- Long descriptive function names with detailed documentation
- Separate functions for building commands, formats, validation
- Extensive comments explaining every step
- Multiple intermediate variables

**After (45 lines, concise):**
- Short, clear function names that express intent
- Single-responsibility functions that are self-documenting
- Raw string literals (`#"..."#`) for complex strings with interpolation
- Enum with raw values for command flags
- Guard statements for clean error handling
- Functional transformations (`map`, `joined`)

**Key principles demonstrated:**
- **Top-down reading**: Public API first, private implementation below
- **Domain language**: `list(.all)` reads like natural language
- **No redundancy**: Each concept expressed once
- **Self-documenting**: Code structure reveals intent without verbose comments
- **Functional style**: Pure functions, immutable data, transformations

This style reduces cognitive load while maintaining complete clarity. Every line serves a purpose, nothing is verbose for the sake of being explicit.

## Development Approach

- Always do the next small step, do not try to do too much or things we don't need yet.
- We go step by step and always testing and validating each step.
- When implementing new features (unit testing) always search what is the current best practice to avoid using old frameworks
- When working on a task always check first the project standards, style libraries used, etc. and be consistent. For example when creating a unit test check first how existing unit tests are written
- Always use make commands to build and test to verify applied changes

# Architecture

## Modules

### Main

This is the main program and orchestrator of the other modules.
The code here must be high level and extremely readable, implementation details are hidden in the other modules, here we are free to talk our own domain language.

### HUD

This should probably be a class because eventually we want to create 2 HUDs: one for the list of windows and one that only shows the workspace name in big letters for 0.5 seconds with transparency.
First version should focus in the window list HUD (similar to version1)

### Server

This module should provide a function that starts a Unix socket server and receives a callback function, every time a JSON message arrives to the socket it parses it and calls the callback function

### Command runner

This module should provide a function to run a command and return the output as a JSON object that can be directly passed to the HUD and the webpage as JSON object

### Utils

Utility reusable functions. For example both server and command runner needs to convert string to JSON object.
Extract here anything that is used in more than one place, prefer pure functions.


## AeroSpace <-> OuterSpace interface

OuterSpace talks with Aerospace using JSON messages in 2 ways.
The response is JSON with [list-windows schema](schema/list-windows.json).

### PULL: OuterSpace runs Aerospace commands

On startup and then every 1 minute it runs this command to refresh all data:

```
aerospace list-windows --all --json --format "%{monitor-id} %{workspace} %{workspace-is-focused} %{workspace-is-visible} %{app-bundle-id} %{app-name} %{app-pid} %{app-exec-path} %{app-bundle-path} %{window-id} %{window-title} %{window-is-fullscreen}"
```

### PUSH: Aerospace callbacks send messages to OuterSpace via a Unix socket

We will use [Aerospace callbacks](https://nikitabobko.github.io/AeroSpace/guide#callbacks):

```
on-focus-changed = ['exec-and-forget aerospace list-windows --json --focused --format "%{monitor-id} %{workspace} %{workspace-is-focused} %{workspace-is-visible} %{app-bundle-id} %{app-name} %{app-pid} %{app-exec-path} %{app-bundle-path} %{window-id} %{window-title} %{window-is-fullscreen}" | ncat -U /tmp/outerspace.sock']
```

With this callback we know:

- when a new window opens: if the `window-id` is new
- when focused workspace changes: if `workspace` != current workspace
- when focused monitor changes: if `monitor-id` != current monitor id

## Development Steps

- build the project with command `make`