#!/usr/bin/env bash
# Installs the release build on the running emulator, turns the internet off and uses the app.
set -euo pipefail
mkdir -p out
adb install -r out/hold-on.apk
adb shell cmd connectivity airplane-mode enable
adb shell settings put secure immersive_mode_confirmations confirmed || true
cp assets/sample-picture.png .maestro/android/screenshot.png
adb logcat -c || true
wrong=""
for flow in .maestro/message-and-picture.yaml .maestro/android/picture-from-the-gallery.yaml; do
  "$HOME/.maestro/bin/maestro" test "$flow" && continue
  wrong="$wrong $flow"
  adb exec-out screencap -p > "out/failed-$(basename "$flow" .yaml).png"
done
if [ -n "$wrong" ]; then
  adb logcat -d ReactNativeJS:V ReadPicture:V AndroidRuntime:E '*:E' | grep -v "^---" | tail -400 > out/log.txt
  grep "ReadPicture\|ReactNativeJS\|AndroidRuntime" out/log.txt | tail -60 || true
  echo "Failed:$wrong"
  exit 1
fi
