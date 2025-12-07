#!/usr/bin/env bash
set -euo pipefail

# Simple helper to start the static server for the 连连看小游戏.
PORT=8000
HOST=0.0.0.0

# Move to the directory where the script lives so relative paths work.
cd "$(dirname "$0")"

python -m http.server "$PORT" --bind "$HOST"
