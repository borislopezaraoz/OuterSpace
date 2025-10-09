#!/bin/bash
set -euo pipefail

#========================================
# 🪐 OuterSpace Dev Watcher
# Streams logs, watches for code changes,
# rebuilds & restarts automatically.
#========================================

#----------------------------------------
# Helper functions
#----------------------------------------

# Timestamped logger
logger() {
    printf "%s %s\n" "$(date '+%H:%M:%S.%3N')" "$1"
}
export -f logger

# Format log stream
format_logs() {
    awk 'NR>2 {
        # timestamp
        time = $2

        # log level → emoji
        match($0, / [IED]  /)
        level = substr($0,RSTART+1,1)
        if(level=="I") level="ℹ️"
        else if(level=="D") level="🐛"
        else if(level=="E") level="❌"

        # extract [OuterSpace:Category]
        match($0, /\[OuterSpace:[^]]+\]/)
        category = substr($0, RSTART+1, RLENGTH-2)
        sub(/^[^:]+:/, "", category)
        maxlen = 10
        if(length(category) > maxlen) category = substr(category,1,maxlen)
        else category = sprintf("%-*s", maxlen, category)

        # message after category
        msg = substr($0, RSTART + RLENGTH + 1)

        # print nicely formatted line
        printf "%s %s %s %s\n", time, level, category, msg
        fflush()
    }'
}
export -f format_logs

# Stream logs
start_log_stream() {
    log stream --predicate 'subsystem == "OuterSpace"' --debug --style compact | format_logs
}

# Watch files and rebuild/restart on changes
start_file_watcher() {
    find Code | entr -dpcc bash -c '
        logger "🔄 Change detected"
        afplay /System/Library/Sounds/Funk.aiff
        if make all; then
            make restart
            afplay /System/Library/Sounds/Glass.aiff
        else
            afplay /System/Library/Sounds/Basso.aiff
        fi
    '
}

# Clean up background jobs and helpers
cleanup() {
    kill 0 2>/dev/null || true
    unset -f logger format_logs
}

#----------------------------------------
# Main script
#----------------------------------------

printf "\033c"                            # Clear screen
trap cleanup EXIT                          # Ensure cleanup on exit

logger "📜 Streaming OuterSpace logs..."
start_log_stream &                         # Run log stream in background

logger "👀 Watching Code changes..."
start_file_watcher                         # Block here until interrupted
