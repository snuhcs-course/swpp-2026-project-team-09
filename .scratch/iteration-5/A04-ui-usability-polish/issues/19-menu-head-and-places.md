# 19: The 메뉴 screen's head is a tab's, and each meal's place comes back on Android

Parent: [A04 spec](../spec.md)
Status: ready-for-human
Blocked by: none. It follows [18](18-menu-meals-swipe.md).

Native files: none. Releases: an app OTA update only.

## What happens now

- **The head.** Asked by the user on 2026-11-29 ("X에는 동그라미를 별로 넣고 싶지는 않아 … 다른 탭처럼 메뉴 폰트 맞추고 하단에 가로줄로 구분선 넣고 싶기도 하네"; the middle board of `notes-ko/handoff/menu-sheet`). The 메뉴 screen's head is a sub-screen's: ✕ at the left, "메뉴" in the smaller title, and no line under the head.
- **The places.** #823's review (ticket 18), by reading:
  - Each meal's place was given back in a layout effect. React Native's Android dispatcher runs a frame's view commands before its mount items, so the scroll ran while the meal before was still mounted. A shorter list cut the place to its length, and the cut place was then heard as the meal's own.
  - A fling's last report could likewise land on the meal shown next.
  - The places were kept for every day alike, so a meal not yet seen on a day opened at another day's place.

## What changes

- The head is a tab's, as 파티's and 오늘's:
  - "메뉴" in the tabs' title at the left, in the tabs' row, with the tabs' hairline under the head;
  - ✕ "닫기" at the right, an icon with no round, where 파티 has its magnifier, in its touch area of 48.
  - It closes by ✕ and by Android's back, as before; there is no pull down.
  - The screen stays a full screen, and nothing else on it changes.
  - `AppBar` takes `leaveAtEnd`, and `FullScreenPanel` takes `tabHead`.
- A meal's place is given back on the next frame, once its own list is laid out. Until then the list's scroll is not heard. The places start afresh when another day is chosen.
- Other full screens closed by ✕ at the left of their head, left as they are for the user to decide: 퀘스트, 친구 초대, the timetable's class form, the legal documents, and the library's login.
- The 메뉴 screen's tests of tickets 18 and 19 move to `menus-meals-and-head`, as `menus-screen` passed its 300 lines.

## Acceptance criteria

- [x] The head is a tab's: the tabs' title, the hairline under it, and ✕ 닫기 after the title; ✕ closes. (`menus-meals-and-head`, new; the head's case fails on Main.)
- [x] A scroll heard between the change of meal and the place given back is not kept: back at a long meal, a cut place does not stick. (New; fails on Main.)
- [x] A meal not yet seen on another day opens at its top. (New; fails on Main.)
- [ ] On the emulator: a picture of the head after; a long meal scrolled, a short one, and back, its place kept; each move watched for a jump.
- [x] No native file changes; lint, format and types pass for all of `mobile`.

## Comments

### Agent usage (2026-11-29)

- Agent time: about 50 min in this session (an estimate: about 20 min of active turns, gaps over 5 minutes left out, and about 30 min waiting on test runs), from the head through #823's review, the moved tests, the red checks against Main and #825's review. The emulator check is not done yet and not counted.
- Tokens, roughly, as the session's turns for ticket 17 fall in the same hours: input 100 uncached, with 60,000 cache writes and 37,000,000 cache reads; output 35,000. No subagents.
