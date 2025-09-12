new project
my own quicksilver
browse file system
find | fzf loop GUI
object action (predicate)
ex. file open sublime

# TODO

toggle alt behaviour
in JS: config map with global config
from swift send message set config key=value
ex. set config select on alt relese = true|false

keep the focused window selected (or better full MRU)
another shortcut -> focus level 0 workspaces?

new UI:
- MRU for windows and workspaces
- fix round borders
- fix sizes, test long list of windows, scrollbars?
- focus -> or window preview in 3rd level?!
- close window -> hide immediately and rename append `...closing` (in case is slow to close)
- rename

clean up and removed dead code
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

- better logging? to file? swift standard logging?
crashing! what happened?

make OuterSpace a macos service (?), keep alive, autorestart on crash

- show list of workspaces to the left (MRU order?)

JK up/down select window HL right/left move between selecting windows or
workspaces similar to browsing a file system in a GUI, going up and down
levels (Finder View/As Columns)

DO ALL THIS WITHOUT EXIT/SHOW AGAIN OUTERSPACE
there is flicker, focus issues & AeroSpace mode gets stuck in O
we should stay in OuterSpace -> more stable (HUD on screen and controlling keyboard events)

- create new workspace with name
- rename workspace
- reorder or just MRU?
- how to reorganize windows without complicating UI -> tricky, drag & drop?

workspaces:
- dynamic, lead key + user defined key
- HUD list of workspaces + one key
- alt-f switch to workspace
  - create workspace, define name and key, shows name in menu bar
- shift-alt-f move window to workspace
- on new window select workspace
- when HUD/windows H/L cycle workspaces

- bug: ∆
  - do not use aerospace focus, instead show preview of windows (like alt-tab?)
  - delay: very short works or not??? depends on keyboard??? test!
- recalculate size from screen always when showing
- clamp window size width?
- move hud with M key, rotate center/4 corners (with margins)
  - in case HUD is getting in the way
- feature: rename workspaces

- cmd-v doesn't work when renaming window

- feature escape should focus the window that was previously focused
- feature: persist window title overrides
- bug: when workspace is switched hud can end up in weird pinned/unpinned state
  looks unpinned but it is actually pinned
  for example: cmd-space slack enter

- bug: when new app found for first time icon doesn't show the first time
  fix: better app icon refresh, aerospace callback
  https://nikitabobko.github.io/AeroSpace/guide#on-window-detected-callback


bug: we should still send focused window id in list-windows
sometimes gets out of sync, race condition between workspace change & focus change

MRU
- back and forth behaviour?
we need another script: send current workspace window list, in JS mru.sort & focus 2nd if any

keep full history: navigate with alt H/L, too confusing?
better: H/L to cycle through workspaces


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
