pgrep -lf "make log-stream"
pkill -f "make log-stream"

new project using Tree
my own quicksilver
browse file system
find | fzf loop GUI
object action (complement)
ex. file open sublime

use miller columns for everything:
- file browser -> actions -> open in terminal/sublime/copy/move -> then select target etc
  - / -> fzf filter, implement as part of tree generic & reusable
- settings cmd-, -> change themes / load backup / change other settings
- other goodies:
  - calculator
  - alarms/reminders
  - todos/tasks
  - journal
  - integrate with other commands/tools, linux principle, pipe in|out???

# TODO

use the new command runner with pool of processes
combine with Utils.concurrentDict

let x = {
  foo: "plain value",
  bar: { lambda calling command runner or anything }
}

- only send state to JS when opening for the first time (ready)
  - read state.json if none or error read default.json
- when activating (not first time) -> don't send any state
  - JS owns the state after first load
- create centralized State in JS
- every time state is updated send from JS to Swift
- swift Switcher.saveState()
  - every 3 seconds
  - on exit (called from main)

bug: rename window -> hide -> show again -> we load the old name
because switcher loads the file on start and then sends it to JS
review and redesign the whole state.json life cycle

convention: each page has a state saved and loaded automatically
- Web/Switcher/default.json <- default initial state in repo
- Web/Switcher/state.json <- current state saved/loaded by the app

exit hook -> save state: title overrides, mru, settings, etc. ex. toggle alt behaviour -> part of state
also save every 3 seconds (extract generic task scheduler from app icon extractor)

applicationDidFinishLaunching -> switcher.start -> load state -> send to JS
JS does cleanup: delete window ids that don't exist, etc.

open first time -> html loaded -> JS activate -> JS list windows
open again -> activate -> JS activate


whole refactor again? or only replace Aerospace.swift?
generalize running any command from JS
swift <-> contract API <-> JS

API is a JSON file read by swift
JS just sends messages
Swift validates and executes
data driven -> less code


if returns=JSON -> convert and return
if no returns -> don't wait???

{
  listWindows: {
    kind: command,
    command: "aerospace list-windows ....",
    returns: "JSON"
  },
  {
    focusWindow: {
    args: [
      { name: "windowId", type: "String", required: true }
    ]
    actions: [
      { kind: "internal", action: "hide" },
      { kind: "command", command: "aerospace focus window..." }
    ]
  }
  },
  {
    "focusWorkspace": {
      args: [
        { name: "workspace", type: "String", required: true }
      ]
    actions: [
      { kind: "internal", action: "hide" },
      { kind: "command", command: "aerospace focus workspace..." }
    ]
  }
  },
load state -> JSON
save state
// internal do we need to declare these?
  "hide": {
    kind: "native"
  }
  "show": {
    kind: "native"
    height: int optional???
  }
}



prioritize backlog according to impact

save/load is done but not very pretty
improve design / generalize saving/loading state
include save/load MRU and other things?

use this pattern more: function instead of class (like MRU)

organize JS better again
globalState.js ?
it should be more clear what are independent "functions container modules"
and what are interdependent modules and how they are connected
HOW?

make file nuke target

shortcut to show only windows of the current app (current workspace)

show build timestamp in HUD, debug mode?
show other metrics? render time?

cmd-comma -> settings tree

swift reloads html when changed no need to restart swift

fast feedback -> always activate after rebuilding, why not working sometimes?

disable MRU, user reorders windows with drag & drop
or alt-arrows
drag & drop to move windows around
shift-arrows to select also comma to select
then alt-arrows to move windows around

show latency in HUD, time to first render, time to render
how to optimize rendering
never recreate elements, more agressive caching
input box on top of existing element, no replace

merge alpha/beta to Switcher:
- from alpha -> restore & close window, resize window height
- from beta -> themes
- rename: fallback to sort windows is title, rename will override title
  - the title the user sees does not match the order
- cleanup -> delete alpha & beta

fix logs: strings or objects? list? pretty print anything in swift

alt J -> focus workspaces level, release alt -> focus
alt K -> focus windows level, release alt -> focus
alt L -> Lead key -> pinned mode -> release alt -> nothing

show how many windos in a workspace: number, dots, little squares?
vimium mode? focus quickly any node


keep 10 fixed workspaces: 12345 67890 || qwert yuiop
rename workspaces and show them like:
① task foo ② task bar ⓪ task bla
etc https://symbl.cc/en/unicode/blocks/enclosed-alphanumerics/#subblock-2460
alt-X focus workspace X and shows HUD

define our own hotkeys when HUD is visible
lead key -> open HUD, then 1 key -> go to workspace

mouse:
- drag & drop window to workspace

TODO we can only activate not send a payload
Use Apple Events / open with a URL
open "outerspace://activate?mode=special"
https://chatgpt.com/share/68ddce29-b1b8-8005-ac63-f5db3f75a6e3

another shortcut -> focus level 0 workspaces?

check activity monitor. are we leaving processes open?

persist tree of workspaces and windows (both with custom names) when?
on startup restore, how?
also save/restore MRU

alt-b -> go to mru browser window in focused workspace (first window? or show HUD with only browser windows)
if none open new browser window in current workspace
alt-t -> same for terminal & others...?s

MRU knows too much?
receive makeKey & fallbackSortKey from app.js
MRU just returns a compare function -> Tree should do the actual sorting

scroll bars: one or per level?

show how many windows next to workspace name

bug: when workspace is empty -> shows another workspace focused
outerspace pull in parallel: workspaces & windows


new UI:
- fix sizes, test long list of windows, scrollbars?
- focus -> or window preview in 3rd level?!
- close window -> hide immediately and rename append `...closing` (in case is slow to close)

give up on previews? show windows previews as alt-tab?

some apps should float, not belong to any workspace (or a special WS?), quick access
ex. spotify, slack, trello
float/unfloat apps (windows?) with a key
floating windows are on top and have shortcuts: 1234567890 or qwertyuiop
an app marked as floating -> all windows from that app go to the floating tree
a window marked as floating -> only that window goes to floating tree

make OuterSpace a macos service (?), keep alive, autorestart on crash

- create new workspace with name
- how to reorganize windows without complicating UI -> tricky, drag & drop?

- recalculate size from screen always when showing
- move hud with M key, rotate center/4 corners (with margins)
  - in case HUD is getting in the way

- bug: cmd-v doesn't work when renaming window

manage apps??? how?
- meta key
- app shortcuts that respect workspaces?

- make default browser, copy URL to clipboard and open HUD

- productionize: install with homebrew

brew uninstall alt-tab
brew uninstall spaceman
brew uninstall rectangle
karabiner-elements?

demo keycastr

got rid of modules
only con: deps a bit confusing? pollute global namespace??
https://chatgpt.com/share/68d50c2f-b4c4-8005-bc9f-5070133eed3f
