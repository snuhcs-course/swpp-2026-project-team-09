# Time to the map on opening the app

This folder measures NFR-02.1 of the Wiki's Requirements and Specifications, "The map appears within 3 seconds of
opening the app". `measure.sh` launches the app N times on one Android device and prints each launch's time and the
count, p50, p90, max and the share within 3 s. The app's side is `src/telemetry/launch-timing.ts`.

## What is measured

A launch is the time from its start to its end.

**Start**

| Launch | The start                                                                                                          | Where it comes from                                                                 |
| ------ | ------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| Cold   | The app's process starts: no process ran before (`am force-stop`)                                                  | Android's log, `ActivityManager: Start proc <pid>:com.bonnieandclaude.snunow/…`     |
| Warm   | Android is asked to bring the app, whose process still runs in the background, to the foreground (home, then open) | Android's log, `ActivityTaskManager: START u0 {… cmp=com.bonnieandclaude.snunow/…}` |

A cold start's request to Android comes a little before its process starts: the time Android takes to fork the
process is left out. Both instants are stamped by the device's own clock, as the app's line is.

**End**: the first frame of the main screen's map with the campus map and the User's own marks drawn, the User signed
in already. The app prints one line for it, `SNUNOW_LAUNCH kind=cold|warm shown=<ms> …`, under the log tag
`ReactNativeJS`:

- A cold launch ends at the frame after both of these: the native map module reported its camera for the first time
  (its engine started and placed the campus camera), and the map's own marks were known and handed to the map in the
  same render (`ready` of `useMainLayers`: the Quests, Parties, Friends with their positions, events and invitations,
  each answered or failed). "The frame after" is two `requestAnimationFrame` callbacks after the later of the two: the
  first runs before the frame that holds that render, the second after it.
- A warm launch ends at the frame after the app came to the foreground (React Native's `AppState` turned `active`),
  with both already there.

The line also gives, for a cold launch, the JavaScript's first instant (`js`, when the timing module was evaluated),
`map` and `marks`, so a launch can be split into the native start with the bundle's loading, the map engine's start
and the data.

**Not included**: sign-in and Onboarding (the User is signed in already); the system's splash animation before the
process starts; a launch put in the background before its map was shown, which prints no line.

**What the JavaScript signal misses.** Nothing tells the JavaScript when Kakao's map tiles are on the screen. The
native module (`modules/snu-now-map`) sends only `onThingPress` and `onCameraIdle`, and changing it would change the
app's native part. So:

- The end is when the map engine is ready and has placed its camera, not when the last tile was fetched and drawn.
  On the emulator the tiles were on the screen in the screenshots taken right after each line, but a phone on a slow
  network can show grey squares after the line.
- The marks are handed to the native view in that render; the module draws its labels on its own thread a frame or
  so later.
- A warm launch's end does not see whether the native map took up its drawing again. The module takes care of that
  itself (it finishes the map manually), and a black map after a warm start would not show in the numbers.

The script's `first_frame_ms` column is Android's own `TotalTime` from `am start -W`: the app's first frame of any
kind, the splash screen included. It is a lower bound for comparison, not the requirement's end.

## The numbers

Taken on 2026-12-03 with `measure.sh`, 20 launches of each kind, one after another. Each launch's row is in
`results-2026-12-03/`. Percentiles are nearest-rank.

| Bundle                  | Launch | Count |    p50 |    p90 |    max | Within 3 s     |
| ----------------------- | ------ | ----: | -----: | -----: | -----: | -------------- |
| Development             | Cold   |    20 | 14.1 s | 21.9 s | 24.3 s | 0 of 20, 0%    |
| Development             | Warm   |    20 |  1.2 s |  2.2 s |  3.3 s | 19 of 20, 95%  |
| Release-like JavaScript | Cold   |    20 | 15.0 s | 19.6 s | 25.8 s | 0 of 20, 0%    |
| Release-like JavaScript | Warm   |    20 |  1.1 s |  1.4 s |  2.1 s | 20 of 20, 100% |

Where a cold launch's time goes (medians of the 20, in seconds; the phases are medians each, so they do not add up):

| Bundle       | Process start to JavaScript | JavaScript to the map's camera | JavaScript to the marks | Later of the two to the frame | Android's first frame (splash) |
| ------------ | --------------------------: | -----------------------------: | ----------------------: | ----------------------------: | -----------------------------: |
| Development  |                         5.2 |                            7.5 |                     6.2 |                           1.8 |                            6.0 |
| Release-like |                         8.7 |                            5.6 |                     4.2 |                           0.7 |                            6.8 |

**Reading them.** On this emulator a warm launch meets the requirement and a cold one misses it by a factor of
about five. These are not the phone's numbers: the emulator was starved and the computer was loaded by other work
(below). Android alone took 6 to 7 s to draw the app's splash frame, before any of the app's JavaScript ran, and the
release-like bundle was no faster than the development one, most likely because the computer's load changed more
between the two series than the bundle did. The figure that answers NFR-02.1 is the real phone's, against the Production server.

### The environment

| What     | Value                                                                                                                                                                                                                       |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Device   | Android emulator 37.1.11, AVD `SNUNow_Sessions`: `sdk_gphone64_arm64`, Android 16 (API 36) Google Play arm64-v8a, 1080 × 2400 at 420 dpi, 4 cores, 2 GB RAM (it was using 745 MB of swap), headless                         |
| Computer | MacBook with Apple M1, 8 cores, 16 GB, macOS 26.6.2. Load average 20 to 33 during the development series and 11 to 49 during the release-like one, from other sessions' builds, tests and emulator work; little free memory |
| App      | The installed debug build, version 1.0.4 (native part built 2026-11-26), JavaScript from this branch, served by Metro on the same computer through `adb reverse`                                                            |
| Bundles  | Development: Metro's development bundle (`__DEV__` on). Release-like: Metro's bundle with the app's development mode off and minified (`js_dev_mode_debug=false`, `js_minify_debug=true`), `EXPO_PUBLIC_LAUNCH_TIMING=1`    |
| Data     | The app's mock data (no main server, no socket server), a mock User signed in, the campus walk as the User's position. The map showed 12 Friends, 3 Quests, Parties, events and the shuttle line                            |
| Network  | None for the data. Kakao's map tiles came over the emulator's network                                                                                                                                                       |

**What differs from the requirement's setting.**

- **The server.** The preview build asks the Production server, and signing in there needs a Google account of
  SNU. The sessions' emulator holds no Google account and none was added, so these runs answer from the app's mock
  data, which answers after 0.3 s each. Against Production the marks wait for the network instead.
- **The build.** A debug build loads its JavaScript from Metro as text on every cold start and runs it without
  precompiled Hermes bytecode; a released APK holds the bytecode in the app. Even the release-like bundle is parsed
  from text here, so a released app starts its JavaScript sooner than either. A release build was not made here,
  since it would need a native build.

## How to repeat it

### On the emulator

1. Start a development build of the app on the emulator and sign in (README.md of `mobile`, "Build the app for
   Android"). For the mock data, start Metro without the server settings:

   ```bash
   EXPO_PUBLIC_MAIN_SERVER_URL= EXPO_PUBLIC_SOCKET_SERVER_URL= EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID= EXPO_PUBLIC_CAMPUS_WALK=1 pnpm expo start --port 8081
   ```

2. Open the app once and wait for the map, so that Metro has built the bundle.
3. In `mobile`:

   ```bash
   ANDROID_SERIAL=emulator-5554 scripts/launch-timing/measure.sh cold 20 cold.csv
   ANDROID_SERIAL=emulator-5554 scripts/launch-timing/measure.sh warm 20 warm.csv
   ```

   `ADB` names adb when it is not on the PATH, such as `ADB=~/Library/Android/sdk/platform-tools/adb`. Each launch
   prints one line; the last line is the summary. `measure.sh summary cold.csv` prints it again from the file.

For the release-like JavaScript (no development checks, minified), serve the bundle that way and turn the app's
development mode off:

```bash
EXPO_PUBLIC_LAUNCH_TIMING=1 pnpm expo start --port 8081 --clear
adb shell am force-stop com.bonnieandclaude.snunow
adb shell run-as com.bonnieandclaude.snunow sh -c 'cat > shared_prefs/com.bonnieandclaude.snunow_preferences.xml' <<'EOF'
<?xml version='1.0' encoding='utf-8' standalone='yes' ?>
<map><string name="debug_http_host">localhost:8081</string><boolean name="js_dev_mode_debug" value="false" /><boolean name="js_minify_debug" value="true" /></map>
EOF
```

Put the file back as it was afterwards (without the two `js_` entries) to return to development mode.

### On a phone, against the Production server

The preview build on a phone asks the Production server, so its numbers include the network. Its Metro must serve
JavaScript that holds `src/telemetry/launch-timing.ts`: check that the app prints the line before step 4 (after
opening the app, `adb -s <serial> logcat -d -s ReactNativeJS:I | grep SNUNOW_LAUNCH`). With the phone on USB:

1. On the phone: Settings > About phone > tap Build number seven times; then Settings > System > Developer options >
   turn on USB debugging. Connect the cable and accept "Allow USB debugging?" on the phone.
2. On the Mac, find the phone's serial:

   ```bash
   adb devices
   ```

   The phone is the line that is not `emulator-…`, such as `R5KL405QDTF device`.

3. Start the preview build's Metro as usual, open SNU Now on the phone, sign in if it asks, and wait until the map
   shows. Leave the phone unlocked with the screen on (Developer options > Stay awake helps), on the network the
   figure is for (say which: Wi-Fi or LTE).
4. In `mobile` of a checkout that holds this folder, with the phone's serial:

   ```bash
   ANDROID_SERIAL=R5KL405QDTF scripts/launch-timing/measure.sh cold 20 phone-cold.csv
   ANDROID_SERIAL=R5KL405QDTF scripts/launch-timing/measure.sh warm 20 phone-warm.csv
   ```

   The phone opens and closes SNU Now by itself for about ten minutes; leave it alone meanwhile. A run that prints
   `no launch line` has an empty row and is left out of the summary: run again if more than one or two are.

5. Record the two summary lines with the phone's model and Android version (Settings > About phone), the network,
   the build (the preview build is a development build: its JavaScript comes from Metro over Wi-Fi, so a cold
   launch also waits for the bundle's download), and the date.

`ANDROID_SERIAL` must always be given: the script refuses to run without it, so it never picks a device by itself.
