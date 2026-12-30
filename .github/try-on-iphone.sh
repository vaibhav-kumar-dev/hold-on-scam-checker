#!/usr/bin/env bash
# Installs the release build on an iPhone simulator and uses the app.
set -euo pipefail
mkdir -p out
phone=$(xcrun simctl list devices available -j | jq -r '[.devices | to_entries[] | select(.key | contains("iOS")) | .value[] | select(.name | startswith("iPhone"))] | last | .udid')
xcrun simctl boot "$phone" || true
xcrun simctl bootstatus "$phone" -b
xcrun simctl install "$phone" build/Build/Products/Release-iphonesimulator/HoldOn.app
"$HOME/.maestro/bin/maestro" --device "$phone" test .maestro/message-and-picture.yaml || { xcrun simctl io "$phone" screenshot out/failed.png; exit 1; }
# Maestro keeps the pictures it takes in a folder of its own.
find "$HOME/.maestro/tests" -name '[0-9]-*.png' -exec cp {} out/ \; || true
