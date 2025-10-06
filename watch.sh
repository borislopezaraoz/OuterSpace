#!/bin/bash

find Code | entr -dpc sh -c '
  afplay /System/Library/Sounds/Funk.aiff
  if make all; then
    afplay /System/Library/Sounds/Glass.aiff
    make restart
  else
    afplay /System/Library/Sounds/Basso.aiff
  fi
'
