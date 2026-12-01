# 156: One notice part

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for the phone)

Native files: none. Migrations: none. Releases: an app OTA update only.

## What was wrong

The app drew a line it shows by itself in two looks. The Toast was an opaque ink bar from side to side with a check
mark by default, 2400 ms or 4000 ms with an action, no fade, and it took no touch; on the main map it stood 78 above the
navigation, over the map's credit, the 편의기능 button and the guide's pill. The hints over the map and the cards were a
translucent one line. Failures showed the check mark. The owner approved one rule on 2026-12-01.

## What changes

| Thing | Was | Now |
| --- | --- | --- |
| Look | ink bar, 16 to 16, radius 12 | `NoticeLine`: ink at 62%, white words, fully rounded, as wide as its words, centred, two lines at most |
| Time | 2400 ms, 4000 ms with an action, or a caller's own | 3000 ms for every notice |
| Touch | none; only the action word | a press on the line dismisses it; the action word acts and dismisses |
| Motion | none | fades in and out with the panels' 280 ms (`useSlide`) |
| Icon | check unless given | none unless the caller says `success` (check) or `failure` (alert) |
| Place | each screen's own sum | one function, `noticePlace` (`src/screens/notice-place.ts`) |
| Hints (sheet, pick, guide) | their own Text | the same `NoticeLine`, in their own places |

Places, was → now:

| Screen kind | Was | Now |
| --- | --- | --- |
| 지도, no card | 78 above the navigation, 16 from the sides: over the credit, the 편의기능 button, the guide's pill | 8 above the credit line (`mapInset` + `CREDIT_ROOM`), 72 from each side, clear of the 편의기능 button and the zoom control |
| 지도, a card open | 8 above the card, over the credit on it | 8 above the credit on the card |
| 지도, answer framed | 8 above the answer sheet's top, over the credit on it | 8 above the credit on the sheet |
| Other tabs | 16 above the tab bar | unchanged |
| A screen with a footer | 24 above it | unchanged |
| Keyboard up | on the keyboard, plus what was claimed | unchanged |

## Acceptance

- [x] `toast.unit`: the look, no icon by default, 3000 ms with and without an action, a press dismisses, the action
      acts once, a new notice replaces the one before, the fade starts see-through (failing before).
- [x] `notice-place.unit`: the place on each screen kind (failing before).
- [x] Every call site sets its icon by what its words say.
- [x] README: the Toast paragraphs follow the rule; the "대화를 지웠어요 · 되돌리기" toast the code lacks is gone.
- [ ] On the phone: a copy in 친구 추가, a failed route, a notice over an open card, the shuttle switch-on at night.
