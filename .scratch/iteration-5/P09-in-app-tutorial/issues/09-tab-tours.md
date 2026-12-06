# 09: The tabs' own tours

Status: ready-for-human (built; waits for review)
Blocked by: 08.

Native files: none. Releases: an app OTA update only.

Spec: [../spec.md](../spec.md). Decision: ADR 0016. Words: `GLOSSARY.md`, "The Tour". The design page's tab tours replace ticket 05's 행사 part.

## What to build

A short tour on each tab's real screen, the first time the User opens the tab after the Tour ended or was skipped. No Practice and no band: 샤샤's bubble and a lit hole over the real thing.

- **Steps.** 파티 3 (the 찾기/내 파티/초대 tabs, a 모집글, the write button), 행사 3 (the filters, ★, a row's 파티), 오늘 3 (답할 것, 오늘 퀘스트, 예약), 내 정보 4 (the Timetable, its two ways in, 위치 공유, 친구 관리). The map tab has none.
- **Once per tab.** The phone keeps the tabs seen per User id; a sign-out forgets them. (Ticket 10 keeps the steps seen instead, so that a step left out is shown later.)
- **A step whose thing is missing is left out**, chosen again at each 다음 so a thing that loads late still shows.
- **The lit thing takes its own press**, which ends the tour and opens what it opens. Leaving the tab or Android's back button also ends it.
- **Scrolling.** A lit thing outside the screen's room is scrolled into view (오늘, 내 정보).
- **Replay.** 내 정보's "앱 둘러보기" opens a sheet: "처음부터 둘러보기" (the Tour) or one of the four tabs.

## Acceptance criteria

- [x] Each tab's steps light their things on the real screen; the integration test fails when one is not lit.
- [x] No Practice data shows and the main server is asked as usual.
- [x] A tab's tour shows once, not on the map, also after a restart.
- [x] A press on the lit thing ends the tour and opens its screen.
- [x] Leaving the tab ends its tour.
- [x] 내 정보's four steps are reached by scrolling.
- [x] "앱 둘러보기" replays a chosen tab's tour.
- [x] Unit tests of the rules and of the stored record.

## Comments

### Built (2026-12-05)

- Changes from the design page:
  - "앱 둘러보기" opens a chooser sheet instead of starting the Tour at once, so the tabs' tours can be seen again too.
  - A tab's tour ends when the User leaves the tab.
  - The steps are chosen again at each 다음, not once at the start, since 오늘's 예약 loads after the tour starts.
- With no 모집글 recruiting, 파티's tour has two steps.
- Android's back button ends the tour; no app-level test of it was added.

### Agent usage (2026-12-05)

- Agent time: about 1.2 hours in one session, after 08, including the waits for Jest and the emulator (an estimate).
- Tokens, up to the PR's opening: 346 input not cached, 45,736,874 cache reads, 275,390 cache writes; 114,048 output. No subagents.
