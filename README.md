new project using Tree
my own quicksilver
browse file system
find | fzf loop GUI
object action (complement)
ex. file open sublime

# TODO

npm install -g esbuild

copying web files to ~/OuterSpace becomes a build task in Makefile not runtime
it can be considered part of "installation"
makes sense?
simplify Swift code, no need to worry about copying web files
Makefile copy web files directly to ~/OuterSpace (not app resources) and runs something like:
  esbuild $(WEB_DIR)/OuterSpace3/src/app.js --bundle --outfile=$(WEB_DIR)/OuterSpace3/src/app.bundle.js --format=iife --sourcemap
convert JS modules to one bundle -> no webserver needed, no CORS issues
everything works
need to split JS code: main/test
test code should not go to "prod" (~/OuterSpace/web). lib code (jasmine) same
we still want to test with modules and jasmine (with python server?)
`npm jasmine` command in makefile

measure time from key press to HUD displayed

toggle alt behaviour
in JS: config map with global config
from swift send message set config key=value
ex. set config select on alt relese = true|false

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

- better logging? to file? swift standard logging?
crashing! what happened?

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
