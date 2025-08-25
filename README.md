# TODO

- feature: persist window title overrides
- bug: when workspace is switched hud can end up in weird pinned/unpinned state
  looks unpinned but it is actually pinned
  for example: cmd-space slack enter

- bug: when new app found for first time icon doesn't show the first time
  fix: better app icon refresh, aerospace callback
  https://nikitabobko.github.io/AeroSpace/guide#on-window-detected-callback

- better logging? to file? swift standard logging?

MRU
- back and forth behaviour?
we need another script: send current workspace window list, in JS mru.sort & focus 2nd if any

manage apps??? how?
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

- productionize

- huge delay after restart, why?



brew uninstall alt-tab
brew uninstall spaceman
brew uninstall rectangle
karabiner-elements?

demo keycastr
