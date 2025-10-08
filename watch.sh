#!/bin/bash

make log-stream &

find Code | entr -dpcc sh -c '
  afplay /System/Library/Sounds/Funk.aiff
  if make all; then
    make restart
    afplay /System/Library/Sounds/Glass.aiff
  else
    afplay /System/Library/Sounds/Basso.aiff
  fi
'
