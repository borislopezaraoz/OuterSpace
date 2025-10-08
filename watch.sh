#!/bin/bash

# Clear screen + scrollback
printf "\033c"

# Timestamped logger with emojis
logger() { printf "%s %s\n" "$(date '+%H:%M:%S.%3N')" "$1"; }
export -f logger

logger "📜 Streaming OuterSpace logs..."

# Stream logs with formatting in the background
log stream --predicate 'subsystem == "OuterSpace"' --debug --style compact | awk 'NR>2 {
    # extract timestamp
    time = $2

    # extract level (I/E/D) and replace with emoji
    match($0, / [IED]  /)
    level = substr($0,RSTART+1,1)
    if(level=="I"){emoji="ℹ️"}
    else if(level=="2"){emoji="🐛"}
    else if(level=="E"){emoji="❌"}
    else{emoji=level}

    # extract [OuterSpace:Category]
    match($0, /\[OuterSpace:[^]]+\]/)
    tag = substr($0,RSTART,RLENGTH)

    # extract message
    msg = substr($0,RSTART+RLENGTH+1)

    # print formatted line
    printf "%s %s %s %s\n", time, emoji, tag, msg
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
