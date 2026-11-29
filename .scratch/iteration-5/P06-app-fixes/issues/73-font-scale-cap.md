# 73: the app's words follow the phone's font size up to a cap, and 오늘's times stay on one line

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for review)
Blocked by: None.

Native files: none. Releases: an app OTA update only.

## What happens now

The user on 2026-11-29, on a Samsung phone with its font-size slider on the 5th of 9 dots: in 오늘, "19:00" wrapped to "19:0 / 0".

- **No cap.** The app sets no cap on the phone's font scaling. Only three Texts set `allowFontScaling={false}`.
- **A fixed column.** 오늘's time column was fixed at 44.

## What to build

- One cap, in one place: `src/design-system/scaled-text.tsx`.
  - Its `Text` is React Native's with `maxFontSizeMultiplier = MAX_FONT_SCALE` (1.3). All 230 files that took `Text` from `react-native` take it from there.
  - A lint rule forbids `Text` from `react-native` elsewhere.
  - `TextEntry`, the one place that draws a `TextInput`, takes the same cap.
- Why not `Text.defaultProps`: in React Native 0.86 `Text` is a function component, and React 19 ignores `defaultProps` on those. Only Jest's mock would apply them.
- `useFontScale()` gives the phone's scale, capped, for widths that hold words.
- 오늘's time column is `44 × useFontScale()` wide and one line, so every row's column keeps one width.

## The cap's value

The user's real scale was not read: that needs a log in the phone-preview build or an adb `settings get`, outside this session's limits. 1.3 is proposed; if his scale is read and is higher, `MAX_FONT_SCALE` is the one number to change.

## Checked

| Place                                   | Was                               | Now                                       |
| --------------------------------------- | --------------------------------- | ----------------------------------------- |
| Every `Text` (230 files)                | follows the phone's scale, no cap | the design system's `Text`, capped at 1.3 |
| `TextEntry` (every text field)          | no cap                            | capped at 1.3                             |
| 오늘 일정's time column                 | width 44, wraps at larger sizes   | `44 × scale`, one line                    |
| Seat numbers, the round number          | `allowFontScaling={false}`        | unchanged (their own setting wins)        |
| The other screens at the cap (emulator) | not yet walked                    | the second PR                             |

## Acceptance

- [ ] The design system's `Text` caps the scaling and keeps a Text's own setting (unit test).
- [ ] 오늘's time is one line in a column as wide as the scaled words (integration test, failing before).

## Comments
