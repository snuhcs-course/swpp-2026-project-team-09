# 196: Google's Location Accuracy dialog comes back after every "No thanks"

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for the phone)

Native files: none. Releases: an app OTA update only.

## What happens now

On an Android phone with Google's Location Accuracy off and location sharing on, Google's dialog "For a better experience, your device will need to use Location Accuracy" opens while the app is in front. "No thanks" closes it, and it opens again within about 3 seconds, after every "No thanks", for as long as the app stays in front with sharing on. Only "Turn on" ends it, and that agrees to Google's processing of the phone's sensor and wireless data. Found on the sessions emulator while picturing P06-182.

Why: `position/phone.ts` started its watch with `Location.watchPositionAsync` and did not set `mayShowUserSettingsDialog`, which expo-location sets to true by default. expo-location's documentation for it reads: "Specifies whether to ask the user to turn on improved accuracy location mode which uses Wi-Fi, cell networks and GPS sensor. @default true, @platform android". On Android, when the network provider is off, a watch that may show the dialog shows Google's settings dialog before it starts, and "No thanks" fails the watch (`LocationModule.kt`, `watchPositionImplAsync`). The dialog is its own activity, so closing it brings SNU Now back to the front. `position/use-phone.ts` starts a failed watch again whenever the app comes to the front (`useFront` → `retry`), and the new watch shows the dialog again.

## What changes

| Place                             | Was                                    | Now                                                                                                           |
| --------------------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| The position watch (`watchPhone`) | may show Google's dialog (the default) | `mayShowUserSettingsDialog: false`: the phone gives what it allows, and the app never opens the dialog itself |

The other expo-location calls were checked: `startLocationUpdatesAsync` (background sending) and `getLastKnownPositionAsync` never show the dialog, and `getCurrentPositionAsync` is not used.

What the User gets with Location Accuracy off: the position the phone gives without it. On the sessions emulator (network provider off, GPS on), after "While using the app" no Google dialog showed in 20 seconds, and a position came by GPS: 내 정보 said "캠퍼스 밖이라 위치가 공유되지 않아요", as the emulator's fixed spot is off campus. Where the phone gives no position at all, the map's own "위치를 찾는 중이에요" already says so when 내 위치 is pressed; nothing new is needed.

## Acceptance

- [x] The watch never lets Google's dialog open (`position-accuracy-dialog.integration`, failing first).
- [x] With Location Accuracy off, one watch starts and stays, with no loop after the dialog's answer, and the User shows on the map (`position-accuracy-dialog.integration`, failing first; the test phone now shows the dialog as Android does).
- [x] The sessions emulator with Location Accuracy off: no Google dialog after the permission, and a position by GPS. Pictures in the orchestrator's notes folder, `p06-196/`.
- [ ] The owner's phone with Location Accuracy off: no Google dialog while sharing.

## Comments

### Agent usage (2026-12-02)

- Agent time: about 45 min (an estimate), with the emulator check.
- Tokens: not read out in this session; no subagents.
