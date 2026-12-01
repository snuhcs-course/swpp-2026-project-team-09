# 152: A sheet is laid out against the screen

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for the phone)

Native files: none. Releases: an app OTA update only.

## What happens now

After #917 and #918 the owner still sees the answer's sheet come up past low and then settle there. His recording of 2026-12-01 04:44 (`290-sheet-rises-to-middle-then-low-0444.mp4`) is 480×1040 at about 120 fps (variable). About 1.24 video px make one dp: the main button's 50 dp is 62 px. In it he presses "이어서 · 점심 뭐 먹지?" on the everyday map. The sheet's top edge per frame, in video px:

| Frame (120 fps) | 44 | 45 | 46 | 47 | 48 | 49 | 50 | 51 … |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Sheet's top edge | — (map) | 648 | **515** | **514** | **514** | **514** | 648 | 649 |

The sheet opens at low (648). For four frames, about 33 ms, it then stands **134 px (≈ 108 dp)** higher, and then goes back to low. The footer (the main button and the input) does not move in any frame. The map's camera moves at frame 50, in the same frame the sheet comes back.

The navigation is 64 dp plus the phone's 48 dp bar, 112 dp in all, and it gives way when the answer opens. The sheet was laid out against the stage. The stage ends at the navigation's top, and it grows by the navigation's height a few commits after the sheet opens (`useHideTabBarOnMain` runs in an effect, and the stage is measured by `onLayout`). That growth moved the sheet's laid-out height by 112, which reaches the screen with React's commit. It also moved the sheet's place, a translation by the same 112, which reaches the screen on the UI thread. On the phone the two arrive frames apart, and in between the sheet stood the navigation's height above low. A card without steps, the made Quest's, was laid out at half the stage, and it moved the same way by half that.

## What changes

Every sheet on `OpenCard` is laid out against the screen's height (`Dimensions.get('screen')`, under the status bar), and no longer against the stage (`useCaps`, `screenRoom`). Its whole laid-out height is then the same whatever the stage, the footer's room, and the header. When any of those changes, only its translation moves, so the change reaches the screen by one path.

| Way a sheet comes on screen | Navigation gives way after it opens? | Was | Now |
| --- | --- | --- | --- |
| "이어서 · …" chip on the everyday map | yes | **measured**: 108 dp over low for 4 frames | laid-out height unchanged; only the place moves |
| A new question from the everyday map's input | yes | same path as the chip | same as the chip |
| A notification that opens an answer from the map | yes | same path | same as the chip |
| The caption's question list, or another question from it | no, already gone | sound | sound |
| A Quest row's or a card's 일정 보기 scene (`scene-frame`, fitting) | yes | same path | same as the chip |
| A made Quest's card (`made-quest-frame`, no steps) | yes | same path, by half the growth | same as the chip |
| A 새내기 가이드 quest's guide (`guide-frame`) | yes | same path | same as the chip (no tutorial file touched) |
| A received invitation's card, a recruiting 파티's sheet | yes | their own cards, not `OpenCard`; not looked at here | unchanged |

Other candidates ruled out against the frames:

- The level kept from the last time (`card-raise.ts`): the level is reset when the frame shows, and 108 dp is no step's height.
- The time card laid out after the sheet: it is on screen from frame 45, and low does not depend on it.
- The footer's main row: it is on screen from frame 45, and low is counted with the footer room, so a change there moves nothing (the test's second case).
- The map's inset: the camera moves at frame 50 because the low height is told then. It follows the sheet; it does not move it.

## Acceptance

- [x] `frame-card-laid-once.unit`: the stage growing by the navigation's 112, the footer's room growing, and both together leave the answer sheet's laid-out height and its top edge as they were. The same holds for a made Quest's card. It failed before the fix: off by 112, 112, and 56.
- [ ] Checked on the phone: open an answer from "이어서" on the everyday map, and the sheet appears at low with no step up.

## Comments

### Agent usage (2026-12-01)

- Agent time: about 1 h 10 min, one session (open-jump), an estimate. That covers measuring the frames, tracing the cause, the test and the fix, and the checks. Integration tests ran slowly under a machine load of about 20.
- Tokens: not readable from this session's tools. The session's figures cover tickets 134 and 152 together, so they can't be split per ticket here.

PR: #944.
