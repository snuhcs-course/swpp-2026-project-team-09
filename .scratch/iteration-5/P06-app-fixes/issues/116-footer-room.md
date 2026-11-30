# 116: The room over a sheet's footer is the side margin, with no blank strip

Parent: [P06 spec](../spec.md)
Status: ready-for-human

Native files: none. Releases: an app OTA update only.

## What happens now

The owner's phone on 2026-11-30, the meal answer at low: the first list row is cut, then a plain white strip about one row high stands over the main button "일정에 넣기". He asks why there is room over the button, and that it match the side margin as one shared rule. The 새내기 가이드 drew a similar remark.

At low the sheet laid a solid strip in its own colour (`LowBand`, `Caps.band`) over the footer, to hide a line of words cut in half. Its height was counted in body-text lines (`text.bodyLg.lineHeight`) with the fade (`FADE`, 12) above it. A list's rows are not lines of words, so the strip covered the cut row with white: over the meal answer 12 high, the fade's own place made solid, and with the 12 (`space[3]`) the sheet kept over the footer, 24 of plain white, not the 16 of its sides.

The phone with the first fix (dd58caa7e), a meal with a Friend at low over one "만들고 초대 보내기": the third line of words faded over 12 and was cut at the floor's top, with 16 of plain white under it. The fade stood above the room and the floor covered the whole room, so the room read as a blank strip.

## What changes

| Place                                   | Was                                        | Now                                                                 |
| --------------------------------------- | ------------------------------------------ | ------------------------------------------------------------------- |
| At low, over the footer                 | a white strip under the last whole line    | none: the content runs under the soft fade                          |
| The fade and the floor                  | fade of 12 over the room, floor to its top | fade of 16 filling the room, floor from the footer's top down       |
| A long content's end, fully scrolled    | 12 over the room                           | at the room's top                                                   |
| A fitting content (scene, typing)       | its height and 12 under it                 | its height                                                          |
| Room between the content and the footer | 12, plus the strip at low                  | 16, `OPEN_EDGE`, the sheet's side margin (`barRoomOver(footerTop)`) |
| The answer card, every kind             | `inputTop + space[3]`                      | `barRoomOver(inputTop)`                                             |
| The party scene and the invitation      | `bottom + space[4] + footer + space[3]`    | `barRoomOver(bottom + space[4] + footer)`                           |
| The made Quest's frame (no footer)      | `bottom + space[4]`                        | `barRoomOver(bottom)`, the same 16                                  |
| Low's, middle's, and high's top edges   | where they are                             | the same: low's edge is still measured over the old footer of 132   |

Checked: every sheet drawn by `FrameCard` (the answer card, `SceneFrame` for the party scene, the received invitation and the quest scene, and `MadeQuestFrame`). The map's place card is a floating card (`CardFrame`), not a sheet with a footer and a fade; it is unchanged.

The 새내기 가이드 sheet of #854, after this merges, drops its private room: `space[2]` in `ACTIONS_ROOM` and both `space[4]` and `space[2]` in its `barRoom`, for `barRoomOver(actions === null ? bottom : bottom + space[2] + ACTION_HEIGHT)`.

## Acceptance

- [x] At low no strip stands over the footer, over the meal answer's footer or the input alone, and the fade fills the room down to the footer's top, the floor under it (`sheet-footer-room.unit`, failing before).
- [x] The room over the footer is `OPEN_EDGE`, the content's side inset (`sheet-footer-room.unit`, failing before; `invitation-card.integration` for the scene's 거절 · 수락).
- [x] Low's, middle's, and high's top edges are unchanged (`sheet-footer-room.unit`).
- [ ] The owner's phone: the meal answers at low run under the fade down to "일정에 넣기" and "만들고 초대 보내기", no plain white between.

## Comments
