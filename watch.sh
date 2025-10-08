#!/bin/bash

logger() {
    printf "%s %s\n" "$(date '+%H:%M:%S.%3N')" "$1"
}

export -f logger

# Start log stream with formatting
logger "📜 Streaming OuterSpace logs..."
log stream --predicate 'subsystem == "OuterSpace"' --info --style compact | awk 'NR>2 {
    # extract timestamp
    time = $2
    # extract level (I/E/D)
    match($0, / [IED]  /)
    level = substr($0, RSTART+1, 1)
    # extract [OuterSpace:Category]
    match($0, /\[OuterSpace:[^]]+\]/)
    tag = substr($0, RSTART, RLENGTH)
    # extract message
    msg = substr($0, RSTART + RLENGTH + 1)
    # print formatted line
    printf "%s %s %s %s\n", time, level, tag, msg
    fflush()
}' &

logger "Watching Code changes..."

# Watch files and rebuild
find Code | entr -dpcc bash -c '
  logger "Change detected"
  afplay /System/Library/Sounds/Funk.aiff
  if make all; then
    make restart
    afplay /System/Library/Sounds/Glass.aiff
  else
    afplay /System/Library/Sounds/Basso.aiff
  fi
'
