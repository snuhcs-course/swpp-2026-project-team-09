# 78: 오늘 일정's time reads with its title, and the 지금 line goes

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for review)
Blocked by: #816 (ticket 76), whose time column this builds on.

Native files: none. Releases: an app OTA update only.

## What happens now

The user on 2026-11-29 chose option 나 of the 오늘 time proposal: the time should read with the title, not as a bold column centred against two lines. He also asked for the "지금 19:41" line and its red rule to go: it does not tick, and he sees no need for it.

## What to build

- **The row's words** (`RowWords`, for both `DayRow` and `ClassRow`):
  - the kind word on top;
  - then the time and the title on one line, the time set in the title's own style (`text.label`, ink), so "19:00 저녁 같이 먹어요" reads as one line;
  - then the place.
- **One width for the time.** The time keeps `44 × useFontScale()`, so every title starts in one place; the kind word and the place are indented to the title.
- **Unchanged.** The row's height and its parts do not change.
- **The 지금 line goes.** Its styles and its `koreaClock` call go with it. The rows over stay folded above the rest, greyed as before.

## Checked

| Place                           | Was                                     | Now                                      |
| ------------------------------- | --------------------------------------- | ---------------------------------------- |
| A 파티 / 퀘스트 row's time      | bold 15, centred against kind and title | the title's style, on the title's line   |
| A class's row (over), its time  | bold 15, greyed, centred                | the title's style, greyed, on its line   |
| A row with a place              | time centred against three lines        | time on the title's line, place under it |
| "지금 HH:MM" with its red rule  | between the rows over and the rest      | gone                                     |
| An empty day ("오늘 일정 없음") | unchanged                               | unchanged                                |
| A day with only rows over       | the fold, then "지금"                   | the fold alone                           |

## Acceptance

- [x] The time is set as the title is, on the title's line, the kind word above (integration test, failing before).
- [x] No "지금" line (integration test, failing before).
- [ ] On the phone: 오늘 일정 reads "19:00 저녁 같이 먹어요" under the kind word.

## Comments
