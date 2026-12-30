#!/usr/bin/env bash
# Installs the release build on the running emulator, turns the internet off and uses the app.
set -euo pipefail
mkdir -p out
# A slow test machine must not cover the app with "Launcher isn't responding".
adb shell settings put global hide_error_dialogs 1
adb install -r out/hold-on.apk
# A picture for the gallery. The phone looks for new pictures once.
adb push assets/sample-picture.png /sdcard/Pictures/screenshot.png
adb shell content call --method scan_volume --uri content://media --arg external_primary
adb shell cmd connectivity airplane-mode enable
adb shell settings put secure immersive_mode_confirmations confirmed || true
wrong=""
for flow in .maestro/message-and-picture.yaml .maestro/android/picture-from-the-gallery.yaml; do
  adb logcat -c || true
  "$HOME/.maestro/bin/maestro" test "$flow" && continue
  wrong="$wrong $flow"
  name=$(basename "$flow" .yaml)
  adb exec-out screencap -p > "out/failed-$name.png"
  adb logcat -d -s ReactNativeJS:V ReadPicture:V AndroidRuntime:E ComponentDiscovery:V | tail -80 | tee "out/log-$name.txt"
done
# Maestro keeps the pictures it takes in a folder of its own.
find "$HOME/.maestro/tests" .maestro -name '[0-9]-*.png' -exec cp {} out/ \; 2>/dev/null || true
if [ -n "$wrong" ]; then echo "Failed:$wrong"; exit 1; fi
