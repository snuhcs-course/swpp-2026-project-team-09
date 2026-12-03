# App-side timings

This folder measures how long the app takes to show things, for the requirements table's SIDE figures:

- **Opening the app** (NFR-02.1 of the Wiki's Requirements and Specifications, "The map appears within 3 seconds of
  opening the app"): `measure.sh` launches the app N times on one Android device. The app's side is
  `src/telemetry/launch-timing.ts`.
- **Five presses**: opening the Friends panel, the Quest list, an event's card from the map and a Place's card, and
  switching between the bottom tabs. `press.sh` taps N times, or records a person's presses. The app's side is
  `src/telemetry/press-timing.ts`.

Both scripts print each run and then the count, p50, p90, max and the share within 3 s. The section "Declared app-side
figures" says which requirement each figure covers, and the JavaScript bundle's size is under "The bundle".

Only a development build, or a bundle served with `EXPO_PUBLIC_LAUNCH_TIMING=1`, prints the lines. A released app
prints nothing and sends nothing anywhere.

## Opening the app

### What is measured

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

### The numbers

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

#### The environment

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

## Presses

### What is measured

A press's time runs from the press reaching the app's JavaScript to the frame after what it opens is drawn with its
content. The app prints `SNUNOW_PRESS name=<name> ms=<ms>` under the log tag `ReactNativeJS`. "The frame after" is
two `requestAnimationFrame` callbacks, as for opening the app.

| Name          | The press (start)                                                                           | Shown (end)                                                                                             |
| ------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `friends`     | "친구 n ›", the Friends pill at the top left of the map                                     | The Friends panel is open with its Friends listed (`friend-panel.tsx`)                                  |
| `quests`      | The round button at the right of "퀘스트 n", which opens the Quest list on the whole screen | The 퀘스트 screen holds its Quests (`quests-screen.tsx`)                                                |
| `event-card`  | A Global Event's mark on the map (the native map's press)                                   | The event's card is shown at the bottom (`thing-card.tsx`)                                              |
| `place-card`  | A tap on a building that holds nothing else on the map                                      | The Place's card is shown with the answer about it (`place-card.tsx`; the answer comes from the server) |
| `tab-<route>` | A tab of the bottom navigation other than the current one                                   | The navigation shows that tab as the current one (`tab-bar.tsx`)                                        |

**Not included, and what the signal misses.**

- The time from the finger to the JavaScript: Android's touch handling and the bridge, about a frame. A mark's press
  also waits for the native map to find the label under the finger.
- Animations after the content is there: the Friends panel's slide, the Quest list's screen transition and the card's
  rise go on after the end.
- A tab ends when the navigation has switched; the tab's own data may still be loading then (its loading state is what
  is drawn). The first visit to a tab also mounts its screen, which the later ones do not.
- A Place's card asks the server about the Place. The app keeps the answer, so only the first tap on a Place waits
  for it; the later taps on the same Place read the kept answer.

### The numbers

Taken on 2026-12-03 with `press.sh` on the same emulator, development bundle and mock data as for opening the app.
The host's load average was 13 to 18. Each press's row is in `results-2026-12-03/press-*.csv`.

| Press                     | Count | p50      | p90      | max      | Notes                                                                                                           |
| ------------------------- | ----: | -------- | -------- | -------- | --------------------------------------------------------------------------------------------------------------- |
| Friends panel             |    20 | 1,422 ms | 1,640 ms | 2,099 ms | 12 Friends                                                                                                      |
| Quest list (whole screen) |    20 | 1,234 ms | 1,570 ms | 1,957 ms | 3 Quests                                                                                                        |
| Event's card from the map |    20 | 1,167 ms | 1,374 ms | 1,728 ms | "AI 커리어 설명회" at 301동, after the map moved there                                                          |
| Place's card              |    20 | 1,110 ms | 1,287 ms | 1,936 ms | 74동; the first tap, 1,936 ms, waited for the mock's answer (0.3 s); the others read the kept one               |
| Bottom tab switch         |    20 | 164 ms   | 698 ms   | 1,708 ms | Cycling 행사, 오늘, 내 정보, 파티, 지도. First visits 330 to 1,708 ms; the 15 later ones p50 148 ms, max 538 ms |

On this loaded emulator with the development bundle every press showed its content within 2.1 s. 행사 is the slowest
tab, about 0.5 s on every visit.

## The bundle

The JavaScript an update carries, from the Release workflow's log of `snunow/all/26.12.03-8` (run 47070224725,
2026-12-03), published from commit `eab1962b6`. This branch adds the two timing files on top of it, a few KB.

| Platform | Bundle (Hermes bytecode)                             | Source map | Assets in the update |
| -------- | ---------------------------------------------------- | ---------- | -------------------- |
| Android  | 8.9 MB, `index-b401d1dbc466c7ab5126badc99ac0ed7.hbc` | 21 MB      | 37                   |
| iOS      | 8.7 MB, `index-ecc2807ac2b71bc9c80160e6342353da.hbc` | 20 MB      | 3                    |

The sizes are the files as exported, before any compression in transfer. To read them for a later Release, open its
run of the Release workflow, step "Publish the bundle", and look for the lines under "android bundles".

## Declared app-side figures

Every figure with a time or a period in the Wiki's Requirements and Specifications that the app has a part in, and
what covers it. "Pass-fail" means the requirement is a rule a test checks, not a number to measure.

| Requirement                                                                                      | Kind                         | Covered by                                                                                                                                                                                                                        | Real phone needed          |
| ------------------------------------------------------------------------------------------------ | ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| NFR-01.1 Location updated about every 5 s with the app open, about every 30 s locked (Android)   | Figure (a period)            | Not by this folder. The intervals asked for are constants (`POSITION_EVERY_MS` 5,000 ms in `use-phone.ts`, `BACKGROUND_EVERY_MS` 30,000 ms in `background-rules.ts`); what Android delivers, above all when locked, needs a phone | Yes, for the locked period |
| NFR-01.2 A Friend's exact location reaches the map within 2 s                                    | Figure (end to end)          | Not by this folder: it crosses two phones, the socket server and the network                                                                                                                                                      | Yes, two phones            |
| NFR-02.1 The map appears within 3 s of opening the app                                           | Figure                       | `measure.sh`, "Opening the app"                                                                                                                                                                                                   | Yes, against Production    |
| NFR-02.2 SNU Now AI spends at most 30 s on each message                                          | Pass-fail (a cap)            | The main server's limit on each message; the app only waits for it                                                                                                                                                                | No                         |
| NFR-03.1 Shuttle every 15 s, menus twice a day, events every 6 h                                 | Pass-fail (server schedules) | The servers' collection schedules, not the app                                                                                                                                                                                    | No                         |
| NFR-04.1 Only the latest location, kept at most 10 min                                           | Pass-fail (server storage)   | The server's expiry, not the app                                                                                                                                                                                                  | No                         |
| Section 7.1 A failed action's message stays three seconds                                        | Pass-fail                    | The notice's duration, `SHOWN_MS` (3,000 ms) in `toast.tsx`                                                                                                                                                                       | No                         |
| FR thresholds: 15 min together, 30 min at an event, a shuttle at least 3 min faster than walking | Pass-fail (rules)            | The servers' and the app's rule tests                                                                                                                                                                                             | No                         |

The five presses above declare no figure in the requirements. They are extra figures for the SIDE table.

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

For the presses, open the app on the map and run, for example:

```bash
ANDROID_SERIAL=emulator-5554 scripts/launch-timing/press.sh friends 20 friends.csv --close 193,189
```

`--close` presses the screen's "닫기" (or Back) after each line; the points are the emulator's (1080 × 2400). The
runs of 2026-12-03 used `quests --close 985,190`, `place-card --close 560,760`, `tab- 324,2292 756,2292 972,2292
108,2292 540,2292`, and, after pressing the 'AI 커리어 설명회' Quest row (857,488) and closing its card,
`event-card --close 395,1200`.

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

### The presses on a phone

With the phone set up as in steps 1 to 3 above, a person presses and the script records each line. Run one command,
then press 20 times, closing what opened each time (its "닫기" or Back), and wait about two seconds between presses.

```bash
ANDROID_SERIAL=R5KL405QDTF scripts/launch-timing/press.sh friends 20 phone-friends.csv
ANDROID_SERIAL=R5KL405QDTF scripts/launch-timing/press.sh quests 20 phone-quests.csv
ANDROID_SERIAL=R5KL405QDTF scripts/launch-timing/press.sh event-card 20 phone-event.csv
ANDROID_SERIAL=R5KL405QDTF scripts/launch-timing/press.sh place-card 20 phone-place.csv
ANDROID_SERIAL=R5KL405QDTF scripts/launch-timing/press.sh tab- 20 phone-tabs.csv
```

- `friends`: press "친구 n ›" at the top left of the map.
- `quests`: press the round button at the right of "퀘스트 n" at the top right.
- `event-card`: press a starred event's mark on the map (star an event in 행사 first if the map shows none; a mark in
  a group needs the group pressed once to spread it).
- `place-card`: tap a building with no mark on it. Tap a different building each time to time the server's answer
  every time; the same building again reads the kept answer.
- `tab-`: press the bottom tabs in turn: 행사, 오늘, 내 정보, 파티, 지도, and so on.

On the emulator the script tapped by itself; the points are in `press.sh`'s usage and differ on every screen size, so
a phone is pressed by hand.

`ANDROID_SERIAL` must always be given: the script refuses to run without it, so it never picks a device by itself.
