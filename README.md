# TODO

- rename windows bugs:
    - keyboard events conflicts -> new mode T

- bug: when workspace is switched hud can end up in weird pinned/unpinned state
  looks unpinned but it is actually pinned
  for example: cmd-space slack enter
- solution -> exec-on-workspace-change -> pinned=true
- problem: now when alt-j then change workspace -> pinned

- move to workspace from HUD: shift YUIOP
- a -> close All windows but current? with confirmation?
- better app icon refresh, aerospace callback
  https://nikitabobko.github.io/AeroSpace/guide#on-window-detected-callback

- better logging? to file? swift standard logging?

- some hint when window is renamed and some form of restoring name

MRU

- aerospace callback on window focus
- keep MRU per workspace?
- when HUD is shown, keep the last focused
- merge
- back and forth?
