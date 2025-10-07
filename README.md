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

make file nuke target

shortcut to show only windows of the current app (current workspace)

show build timestamp in HUD, debug mode?
show other metrics? render time?

cmd-comma -> settings tree

swift reloads html when changed no need to restart swift

improve Makefile -> on code change rebuild and deploy and keep retrying
fast feedback -> always activate after rebuilding, why not working sometimes?
feedback -> notifications? sound?
avoid too many changes -> builds

disable MRU, user reorders windows with drag & drop
or alt-arrows
drag & drop to move windows around
shift-arrows to select also comma to select
then alt-arrows to move windows around

show latency in HUD, time to first render, time to render
how to optimize rendering
never recreate elements, more agressive caching
input box on top of existing element, no replace

try to re-render only what changed, not everything
only thing that changes is cursor
premature optimization? probablye YES

bug in MRU? i see windows not used above windows MRU

cursor hand on node

merge alpha/beta to Switcher:
- from alpha -> rename/restore & close window, resize window height
- from beta -> themes
- rename: fallback to sort windows is title, rename will override title
  - the title the user sees does not match the order
- cleanup -> delete alpha & beta

rename nodes: persist, save & restore
use arrows: <- exit -> focus window
fix logs: strings or objects? list? pretty print anything in swift

alt J -> focus workspaces level, release alt -> focus
alt K -> focus windows level, release alt -> focus
alt L -> Lead key -> pinned mode -> release alt -> nothing

show how many windos in a workspace: number, dots, little squares?
vimium mode? focus quickly any node

persist everything: tree and title overrides (2 files)
when to save:
- on load save input from aerospace
- on node rename save title overrides
- on window moved?
how to save?
- in the background
- swift can save list of window to a file on receive from aerospace
how to restore?
- automatically or user action? "do you want to restore status from <date>" show preview
- move windows to their workspaces according to JSON file
- some window ids may not exist anymore -> ignore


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

toggle alt behaviour
in JS: config map with global config
from swift send message set config key=value
ex. set config select on alt release = true|false

another shortcut -> focus level 0 workspaces?

new UI:
- fix sizes, test long list of windows, scrollbars?
- focus -> or window preview in 3rd level?!
- close window -> hide immediately and rename append `...closing` (in case is slow to close)
- rename

clean up and remove dead code
give up on previews? show windows previews as alt-tab?

some apps should float, not belong to any workspace (or a special WS?), quick access
ex. spotify, slack, trello
float/unfloat apps (windows?) with a key
floating windows are on top and have shortcuts: 1234567890 or qwertyuiop
an app marked as floating -> all windows from that app go to the floating tree
a window marked as floating -> only that window goes to floating tree

tree nav: more levels? mental map?
work: task1, task2
personal: project1, project2
drag & drop to reorganize quickly
create & move workspaces quickly


make OuterSpace a macos service (?), keep alive, autorestart on crash

- create new workspace with name
- rename workspace
- how to reorganize windows without complicating UI -> tricky, drag & drop?

- bug: ∆
  - do not use aerospace focus, instead show preview of windows (like alt-tab?)
  - delay: very short works or not??? depends on keyboard??? test!
- recalculate size from screen always when showing
- clamp window size width?
- move hud with M key, rotate center/4 corners (with margins)
  - in case HUD is getting in the way
- feature: rename workspaces

- bug: cmd-v doesn't work when renaming window

- feature: persist window title overrides & workspaces->windows
- bug: when workspace is switched hud can end up in weird pinned/unpinned state
  looks unpinned but it is actually pinned
  for example: cmd-space slack enter

- bug: when new app found for first time icon doesn't show the first time
  fix: better app icon refresh, aerospace callback
  https://nikitabobko.github.io/AeroSpace/guide#on-window-detected-callback

manage apps??? how?
- meta key
- app shortcuts that respect workspaces?

5 fixed workspaces, good enough?
leader key + key -> any number of workspaces

- hide mode names in Aerospace.swift: mode names hardcoded in JS & HUD -> no good
- rename Aerospace.swift -> AeroSpace.swift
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
