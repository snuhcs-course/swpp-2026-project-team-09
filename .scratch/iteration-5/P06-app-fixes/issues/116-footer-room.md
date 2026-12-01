# 116: The room over a sheet's footer is the side margin

Parent: [P06 spec](../spec.md)
Status: ready-for-human

Native files: none. Releases: an app OTA update only.

## What happens now

The owner's phone on 2026-11-30, the meal answer at low: the first list row is cut, then a plain white strip stands over the main button "일정에 넣기". He asks why there is room over the button, and that it match the side margin as one shared rule.

The strip is two things:

- The band at low, which hides a row or line cut in half. Its rule is P05 ticket 122's `lowBandOf` (#964), with a content's first whole row (`lowEnd`) from #967. This ticket keeps that rule as it is.
- The room the sheet keeps over its footer. It is 12 (`space[3]`) over the answer card's input and over a scene's buttons, while the sheet's sides are 16 (`OPEN_EDGE`). The guide's sheet and the made Quest's frame already keep 16.

## What changes

| Place                              | Was                                     | Now                                      |
| ---------------------------------- | --------------------------------------- | ---------------------------------------- |
| The answer card, every kind        | `inputTop + space[3]`                   | `inputTop + OPEN_EDGE`                   |
| The party scene and the invitation | `bottom + space[4] + footer + space[3]` | `bottom + space[4] + footer + OPEN_EDGE` |
| Low's top edge                     | where it is                             | the same; low's content shows 4 less     |

Checked: every sheet drawn by `FrameCard`. The answer card and `SceneFrame` (the party scene, the received invitation, and the quest scene) change. `MadeQuestFrame` (`bottom + space[4]`) and the 새내기 가이드 sheet (`… + OPEN_EDGE`) already keep 16. The map's place card floats with no footer.

## Acceptance

- [x] The answer card's room over its footer is 16: low shows 4 less with its edge in place (`answer-raise.integration`, failing before).
- [x] The invitation's room over 거절 · 수락 is 16 (`invitation-card.integration`, failing before).
- [ ] The owner's phone: the meal answer at low, 16 over "일정에 넣기".

## Comments
