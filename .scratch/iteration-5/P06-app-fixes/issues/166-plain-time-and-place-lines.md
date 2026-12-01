# 166: The 행사 detail's time and place lines are plain, as a 파티's

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for review)

Native files: none. Releases: an app OTA update only.

## What happens now

The user's phone on 2026-12-01: in the 행사 detail sheet the time line ("내일 10:00") and the place line are bold (SemiBold 14), while the 파티 모집글's box shows the same kind of lines in the regular weight (Regular 15). The two screens drew their lines with their own copies: the sheet's `Fact` and the 모집글's `InfoLine` and `InfoBox` in `post-content.tsx`.

## What changes

One part: `InfoLine` and `InfoBox` move to the design system (`src/design-system/info-line.tsx`), with the line's text style as `infoText`. The 모집글, the room, 찾기's and 내 파티's cards and the 행사 detail sheet all draw them. The sheet's `Fact`, its own box and the `eventText.value` style go. A line may carry a `name` ("언제", "어디") that a screen reader reads before its words, as the sheet's lines did.

| Where a time or place line is drawn                                             | Was                                                | Now                                                                                |
| ------------------------------------------------------------------------------- | -------------------------------------------------- | ---------------------------------------------------------------------------------- |
| 행사 detail sheet (행사 tab, the map's 자세히 보기, a 파티's event line)        | its own `Fact`, SemiBold 14/21, 18 icon, gap 10    | the 모집글's `InfoBox` and `InfoLine`: Regular 15/22, 16 icon, gap 8               |
| 파티 모집글 and the room's box                                                  | `InfoLine` in `post-content.tsx`, Regular 15/22    | the same, from the design system                                                   |
| 찾기's and 내 파티's cards                                                      | `InfoLine` small, Regular 14/20                    | the same, from the design system                                                   |
| 행사 tab's rows and 관련 행사 고르기's rows (`EventFact`, `eventText.line`)     | Medium 13/18                                       | Regular 13/18: the weight of a 파티 card's lines; the size stays for the dense row |
| 초대's cards (`Line` in `post-card.tsx`)                                        | Regular 15/22, muted                               | as it was: the same weight (its muted colour is its own)                           |
| 모집 중인 파티 sheet's rows                                                     | `text.caption` (Medium 12), one meta line, no icon | as it was: the app's caption for a row's small line, not a box line                |
| The room's 일정 rows (`plan-steps.tsx`)                                         | Regular 13/18                                      | as it was                                                                          |
| The map's and an answer's event card (`EventCard`), the 행사 card (`EventItem`) | `text.body`, Regular 15/22                         | as it was                                                                          |
| 파티 만들기's 언제 and 어디서 (`plan-box.tsx`)                                  | Medium 15/22                                       | as it was: a form field's value, as the other fields'                              |
| An answer's travel box (`chat-travel-box.tsx`)                                  | SemiBold 13, blue                                  | as it was: the answer's leave-by time, drawn as its key fact                       |
| The room's activation box (`activation-box.tsx`)                                | Bold 15 for "on" words                             | as it was: the box's heading line, not a time or place line                        |

## Acceptance

- [x] The 행사 detail's time and place are Regular 15/22, as the 모집글's (`event-detail-sheet.integration`, failing before).
- [x] `InfoLine`'s words are `infoText`: Regular 15 in a box, 14 on a card; a link keeps the weight in blue; a named line is read by its name (`design-system/info-line.unit`).
- [x] The 행사 tab's row lines are Regular 13 (`events-tab.integration`).
