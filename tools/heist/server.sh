#!/bin/sh
# The match server on port 8787 with matches of 40 seconds, for tools/heist/live.js. It runs from a copy, so nothing here changes.
set -e; R=$(cd "$(dirname "$0")/../.." && pwd); T=$(mktemp -d); cp -r "$R/rumble-server" "$R"/*rules.js "$R/soccer3d.html" "$T"; sed -i 's/MATCH={time:240/MATCH={time:40/' "$T/heist-rules.js"
cd "$T/rumble-server"; node tools/build-game.mjs; exec npx --yes wrangler dev --port 8787
