#!/bin/bash

# Clear screen + scrollback
printf "\033c"

# Timestamped logger with emojis
logger() { printf "%s %s\n" "$(date '+%H:%M:%S.%3N')" "$1"; }
export -f logger

logger "📜 Streaming OuterSpace logs..."

# Stream logs with formatting in the background
log stream --predicate 'subsystem == "OuterSpace"' --debug --style compact | awk 'NR>2 {
    # timestamp
    time = $2

    # log level → emoji
    match($0, / [IED]  /)
    level = substr($0,RSTART+1,1)
    if(level=="I") level="ℹ️"
    else if(level=="D") level="🐛"
    else if(level=="E") level="❌"

    # extract [OuterSpace:Category] and format
    match($0, /\[OuterSpace:[^]]+\]/)
    category = substr($0, RSTART+1, RLENGTH-2)   # drop brackets
    sub(/^[^:]+:/, "", category)                  # remove app prefix
    maxlen = 10
    if(length(category) > maxlen) category = substr(category,1,maxlen)
    else category = sprintf("%-*s", maxlen, category)

    # extract message starting right after the category
    msg = substr($0, RSTART + RLENGTH + 1)

    # print nicely formatted line
    printf "%s %s %s %s\n", time, level, category, msg
    fflush()
}' &

logger "👀 Watching Code changes..."

# Cleanly kill background log stream on exit
trap "kill 0" EXIT

# Watch files and rebuild
find Code | entr -dpcc bash -c '
    logger "🔄 Change detected"
    afplay /System/Library/Sounds/Funk.aiff
    if make all; then
        make restart
        logger "✅ Build succeeded"
        afplay /System/Library/Sounds/Glass.aiff
    else
        logger "❌ Build failed"
        afplay /System/Library/Sounds/Basso.aiff
    fi
'
