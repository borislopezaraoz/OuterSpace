new project using Tree
my own quicksilver
browse file system
find | fzf loop GUI
object action (complement)
ex. file open sublime

# TODO

check activity monitor
are we leaving processes open?

measure time from key press to HUD displayed

not HUD! just normal window (ignored by outerspace)
keyboard shortcut just open outerspace, or click on dock
instead of: shortcut -> send JSON to outerspace
shortcut -> open aerospace -> aerospace pulls JSON (measure time to show)
we can get rid of socket


alt-t -> go to mru terminal window in focused workspace or open new terminal window in current workspace
alt-b -> same for browser

MRU knows too much?
receive makeKey & fallbackSortKey from app.js
MRU just returns a compare function -> Tree should do the actual sorting

scroll bars: one or per level?

show how many windows next to workspace name

bug: when workspace is empty -> shows another workspace focused
outerspace pull in parallel: workspaces & windows

mouse:
- cursor hand or arrow? no text cursor, no text selection
- select with click
- drag & drop window to workspace

resize window height
themes

merge Outerspaces to OuterSpace3:
- from OuterSpace2 -> MRU, themes
- from OuterSpace -> rename/restore & close window
- rename: fallback to sort windows is title, rename will override title
- cleanup -> delete OuterSpace & OuterSpace2

keep 10 fixed workspaces: 12345 67890 || qwert yuiop
rename workspaces and show them like:
① task foo ② task bar ⓪ task bla
etc https://symbl.cc/en/unicode/blocks/enclosed-alphanumerics/#subblock-2460
alt-X focus workspace X and shows HUD

persist tree of workspaces and windows (both with custom names) when?
on startup restore, how?

toggle alt behaviour
in JS: config map with global config
from swift send message set config key=value
ex. set config select on alt release = true|false

another shortcut -> focus level 0 workspaces?

new UI:
- fix round borders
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

- rename organize ~/bin scripts
- hide mode names in Aerospace.swift: mode names hardcoded in JS & HUD -> no good
- rename Aerospace.swift -> AeroSpace.swift
- make default browser, copy URL to clipboard and open HUD
- refactor CSS -> themes
- refactor JS -> modules?
- refactor JS -> better keyboard events handling

- productionize: install with homebrew




brew uninstall alt-tab
brew uninstall spaceman
brew uninstall rectangle
karabiner-elements?

demo keycastr



got rid of modules
only con: deps a bit confusing? pollute global namespace??
https://chatgpt.com/share/68d50c2f-b4c4-8005-bc9f-5070133eed3f
