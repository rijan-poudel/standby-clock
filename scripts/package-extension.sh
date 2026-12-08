#!/usr/bin/env bash
# Build an unpackable Chrome extension ZIP with the manifest at its root.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$ROOT/dist"
OUTPUT="$ROOT/dist/standby-clock-extension.zip"
rm -f "$OUTPUT"
cd "$ROOT/browser-extension"
zip -q -r "$OUTPUT" manifest.json background.js popup.html detached.html newtab.html css js icons fonts -x '*.DS_Store'
echo "Created $OUTPUT"
