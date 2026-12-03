#!/usr/bin/env bash
################################################################################
# AI-generated with Claude
#
# 2026-12-03  Opus 5.5   prompted by fyoon46
################################################################################

# Measures NFR-02.1, "The map appears within 3 seconds of opening the app", on one Android device: launches the app
# N times, cold or warm, and prints each launch's time and the count, p50, p90, max and the share within 3 s. The
# definitions and how to run it on a phone are in README.md beside this file.
#
#   ANDROID_SERIAL=emulator-5554 scripts/launch-timing/measure.sh cold 20 [results.csv]
#   ANDROID_SERIAL=emulator-5554 scripts/launch-timing/measure.sh warm 20 [results.csv]
#   scripts/launch-timing/measure.sh summary results.csv
#
# The device must hold a build that prints the launch line (a development build, or a bundle served with
# EXPO_PUBLIC_LAUNCH_TIMING=1), signed in already, with the map as the screen the app opens on.

set -euo pipefail

PACKAGE=com.bonnieandclaude.snunow
LIMIT_MS=3000
WAIT_S=60
ADB="${ADB:-adb}"

summary() {
  # Nearest-rank percentiles over the third column, the launch's milliseconds.
  awk -F, -v limit="$LIMIT_MS" '
    NR > 1 && $3 != "" { ms[++n] = $3; if ($3 <= limit) within++ }
    END {
      if (n == 0) { print "no launches"; exit 1 }
      for (i = 1; i <= n; i++) for (j = i + 1; j <= n; j++) if (ms[j] < ms[i]) { t = ms[i]; ms[i] = ms[j]; ms[j] = t }
      p50 = ms[int((50 * n + 99) / 100)]; p90 = ms[int((90 * n + 99) / 100)]
      printf "count %d  p50 %d ms  p90 %d ms  max %d ms  within %d ms: %d of %d (%.0f%%)\n",
        n, p50, p90, ms[n], limit, within, n, 100 * within / n
    }' "$1"
}

if [[ "${1:-}" == summary ]]; then
  summary "$2"
  exit 0
fi

KIND="${1:-}"
COUNT="${2:-20}"
OUT="${3:-launch-$KIND-$(date +%Y%m%dT%H%M%S).csv}"
if [[ "$KIND" != cold && "$KIND" != warm ]]; then
  echo "usage: $0 cold|warm [count] [results.csv] | $0 summary results.csv" >&2
  exit 2
fi
if [[ -z "${ANDROID_SERIAL:-}" ]]; then
  echo "Set ANDROID_SERIAL to the one device to measure (adb devices lists them)." >&2
  exit 2
fi
export ANDROID_SERIAL

ACTIVITY="$("$ADB" shell cmd package resolve-activity --brief "$PACKAGE" | tail -n 1 | tr -d '\r')"

# The device's clock, which stamps both Android's log and the app's line.
device_now() {
  "$ADB" shell 'echo $EPOCHREALTIME' | tr -d '\r'
}

# Android's log since `since` (seconds), each line led by its time in seconds.
log_since() {
  "$ADB" logcat -d -v epoch -s ActivityManager:I ActivityTaskManager:I ReactNativeJS:I |
    awk -v since="$1" '$1 + 0 >= since + 0'
}

# Milliseconds from a log line's seconds.
ms_of() {
  awk '{ printf "%d", $1 * 1000 }'
}

# The launch's start in milliseconds: the process's start for a cold launch, the request to show the app for a warm one.
start_of() {
  if [[ "$KIND" == cold ]]; then
    grep -m 1 "Start proc [0-9]*:$PACKAGE/" <<<"$1" | ms_of
  else
    grep -m 1 "START u0 .*cmp=$PACKAGE/" <<<"$1" | ms_of
  fi
}

# Waits for the app's line of this launch and prints it.
await_line() {
  local since="$1" waited=0 line
  while ((waited < WAIT_S * 2)); do
    line="$(log_since "$since" | grep -m 1 "SNUNOW_LAUNCH kind=$KIND" || true)"
    if [[ -n "$line" ]]; then
      echo "$line"
      return 0
    fi
    sleep 0.5
    waited=$((waited + 1))
  done
  return 1
}

field() {
  sed -n "s/.* $1=\([0-9]*\).*/\1/p" <<<"$2"
}

open_app() {
  "$ADB" shell am start -W -n "$ACTIVITY" | tr -d '\r' | sed -n 's/^TotalTime: //p'
}

if [[ "$KIND" == warm ]]; then
  # The app is opened and its map shown once before the warm launches.
  "$ADB" shell am force-stop "$PACKAGE"
  since="$(device_now)"
  open_app >/dev/null
  KIND=cold await_line "$since" >/dev/null || { echo "The app printed no launch line." >&2; exit 1; }
  sleep 3
fi

echo "run,kind,ms,first_frame_ms,start_ms,shown_ms,js_ms,map_ms,marks_ms" >"$OUT"
for run in $(seq 1 "$COUNT"); do
  if [[ "$KIND" == cold ]]; then
    "$ADB" shell am force-stop "$PACKAGE"
  else
    "$ADB" shell input keyevent KEYCODE_HOME
  fi
  sleep 3
  since="$(device_now)"
  first_frame="$(open_app)"
  if ! line="$(await_line "$since")"; then
    echo "run $run: no launch line within $WAIT_S s" >&2
    echo "$run,$KIND,,$first_frame,,,,," >>"$OUT"
    continue
  fi
  log="$(log_since "$since")"
  start="$(start_of "$log")"
  shown="$(field shown "$line")"
  js="$(field js "$line")"
  map="$(field map "$line")"
  marks="$(field marks "$line")"
  ms=$((shown - start))
  echo "$run,$KIND,$ms,$first_frame,$start,$shown,$js,$map,$marks" >>"$OUT"
  printf 'run %2d  %s  %5d ms  (Android first frame %s ms)\n' "$run" "$KIND" "$ms" "$first_frame"
  sleep 2
done

echo "$OUT"
summary "$OUT"
