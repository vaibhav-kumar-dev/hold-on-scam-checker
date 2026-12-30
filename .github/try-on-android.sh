#!/usr/bin/env bash
# Installs the release build on the running emulator, turns the internet off and uses the app.
set -euo pipefail
mkdir -p out
adb install -r out/hold-on.apk
adb shell cmd connectivity airplane-mode enable
adb shell settings put secure immersive_mode_confirmations confirmed || true
cp assets/sample-picture.png .maestro/android/screenshot.png
use() { "$HOME/.maestro/bin/maestro" test "$1"; }
use .maestro/message-and-picture.yaml && use .maestro/android/picture-from-the-gallery.yaml || { adb logcat -d -t 400 > out/log.txt; adb exec-out screencap -p > out/failed.png; exit 1; }
