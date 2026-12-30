#!/usr/bin/env bash
# Installs the release build on the running emulator, turns the internet off and uses the app.
set -euo pipefail
mkdir -p out
adb install -r out/hold-on.apk
adb shell cmd connectivity airplane-mode enable
adb shell settings put secure immersive_mode_confirmations confirmed || true
"$HOME/.maestro/bin/maestro" test .maestro/message-and-picture.yaml .maestro/android/picture-from-the-gallery.yaml || { adb logcat -d -t 400 > out/log.txt; adb exec-out screencap -p > out/failed.png; exit 1; }
