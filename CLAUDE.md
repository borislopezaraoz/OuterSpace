# OuterSpace

## Definitions

AeroSpace is an i3-like tiling window manager for macOS

OuterSpace is an HUD for Aerospace written in Swift

# References

[Aerospace guide](https://nikitabobko.github.io/AeroSpace/guide)
[Aerospace commands](https://nikitabobko.github.io/AeroSpace/commands)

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

### HUD

Contains the WebKit "webpage", it passes messages back and forth between the "webpage" and the Main module.

### SocketServer

This module provides a function that starts a Unix socket server and receives a callback function, every time a message arrives to the socket it calls the callback function with it

### Command runner

This module provides a function to run a command and returns the output.

### Utils

Extract here anything that is used in more than one place, prefer pure functions.


### AeroSpace

This modules in an adapter that handles the communication between AeroStar and OuterSpace.

OuterSpace talks with Aerospace using JSON messages in 2 ways.
The format is JSON with [list-windows schema](schema/list-windows.json).

### PULL: OuterSpace runs Aerospace commands

On startup OuterSpace runs this command to refresh all windows data:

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
