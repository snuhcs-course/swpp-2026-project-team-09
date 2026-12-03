#!/usr/bin/env bash
################################################################################
# AI-generated with Claude
#
# 2026-12-03  Opus 5.5   prompted by fyoon46
################################################################################

# Times presses in the app on one Android device: from the press reaching the app to the frame after what it opens is
# drawn with its content (README.md beside this file). Reads the app's `SNUNOW_PRESS name=<name> ms=<ms>` lines.
#
#   ANDROID_SERIAL=<serial> scripts/launch-timing/press.sh <name> <count> <results.csv> [--close] [x,y ...]
#
# With points, the script taps them in turn, waits for the line whose name starts with <name>, and with --close
# presses the "닫기" button on the screen before the next tap. Without points a person presses, and the script
# records each line as it comes. `measure.sh summary results.csv` prints the summary again.

set -euo pipefail

NAME="${1:-}"
COUNT="${2:-20}"
OUT="${3:-}"
shift 3 || true
CLOSE=false
if [[ "${1:-}" == --close ]]; then
  CLOSE=true
  shift
fi
POINTS=("$@")
ADB="${ADB:-adb}"
WAIT_S=$(( ${#POINTS[@]} > 0 ? 60 : 300 ))
HERE="$(cd "$(dirname "$0")" && pwd)"

if [[ -z "$NAME" || -z "$OUT" ]]; then
  echo "usage: $0 <name> <count> <results.csv> [--close] [x,y ...]" >&2
  exit 2
fi
if [[ -z "${ANDROID_SERIAL:-}" ]]; then
  echo "Set ANDROID_SERIAL to the one device to measure (adb devices lists them)." >&2
  exit 2
fi
export ANDROID_SERIAL

device_now() {
  "$ADB" shell 'echo $EPOCHREALTIME' | tr -d '\r'
}

# The first press line since `since` whose name starts with NAME.
await_line() {
  local since="$1" waited=0 line
  while ((waited < WAIT_S * 2)); do
    line="$("$ADB" logcat -d -v epoch -s ReactNativeJS:I |
      awk -v since="$since" '$1 + 0 >= since + 0' |
      grep -m 1 "SNUNOW_PRESS name=$NAME" || true)"
    if [[ -n "$line" ]]; then
      echo "$line"
      return 0
    fi
    sleep 0.5
    waited=$((waited + 1))
  done
  return 1
}

# Taps the middle of the first "닫기" the screen shows, or presses Back when there is none.
close_shown() {
  local bounds
  "$ADB" shell uiautomator dump /sdcard/press-ui.xml >/dev/null
  bounds="$("$ADB" shell cat /sdcard/press-ui.xml | tr '>' '\n' | grep 'content-desc="닫기"' |
    sed -n 's/.*bounds="\[\([0-9]*\),\([0-9]*\)\]\[\([0-9]*\),\([0-9]*\)\]".*/\1 \2 \3 \4/p' | head -n 1)"
  if [[ -n "$bounds" ]]; then
    read -r left top right bottom <<<"$bounds"
    "$ADB" shell input tap $(((left + right) / 2)) $(((top + bottom) / 2))
  else
    "$ADB" shell input keyevent KEYCODE_BACK
  fi
}

echo "run,name,ms" >"$OUT"
for run in $(seq 1 "$COUNT"); do
  since="$(device_now)"
  if ((${#POINTS[@]} > 0)); then
    point="${POINTS[$(((run - 1) % ${#POINTS[@]}))]}"
    "$ADB" shell input tap "${point%,*}" "${point#*,}"
  elif ((run == 1)); then
    echo "Press now; each press that opens <$NAME> is recorded ($COUNT in all)."
  fi
  if ! line="$(await_line "$since")"; then
    echo "run $run: no line within $WAIT_S s" >&2
    echo "$run,$NAME," >>"$OUT"
    continue
  fi
  name="$(sed -n 's/.* name=\([^ ]*\).*/\1/p' <<<"$line")"
  ms="$(sed -n 's/.* ms=\([0-9]*\).*/\1/p' <<<"$line")"
  echo "$run,$name,$ms" >>"$OUT"
  printf 'run %2d  %-12s %5d ms\n' "$run" "$name" "$ms"
  sleep 1
  if $CLOSE; then
    close_shown
  fi
  sleep 2
done

echo "$OUT"
"$HERE/measure.sh" summary "$OUT"
