# 87: A Quest that started on an earlier day and has not ended stands under 지난 일정

Status: ready-for-human
Blocked by: nothing.

Native files: none. Migrations: none. Releases: the app (an EAS Update).

## What was wrong

- The user (2026-11-30), on the 퀘스트 screen opened from the map: under "오늘 · 11월 30일 (월)" stood two Quests that started the day before at 19:00 and 21:00, with a clock time only, above that day's 09:30 class.
- A step with a start and no end does not end until its owner removes the Quest, and `toQuestGroups` filed every not-ended Quest of an earlier day under today (its first group ran from minus infinity to today).
- He chose option (a) of the picture `.scratch/iteration-5/notes-ko/handoff/past-quests/index.html`: a head of their own above today, the date with the time.

## What changes

- `toQuestGroups` gets a first group, "지난 일정", for a not-ended Quest whose next step started on an earlier Korea day. "오늘 · …" holds only today's. The rows keep the list's order, so the oldest come first.
- A row's `time` for such a start reads "11/29 19:00". A start of today or later is unchanged.
- After #839's review: only a step with no end still ahead (none, or one that passed) goes under 지난 일정 (`pastDay`). A step that started earlier and is going on now, such as an exhibition of weeks or a step over midnight, stays under 오늘, its time with its date, as it stood before.

## Same kind of list, checked

| List | Was | Now |
|---|---|---|
| 퀘스트 screen (from the map and from 내 정보) | under 오늘, "19:00" | under 지난 일정 above 오늘, "11/29 19:00", oldest first |
| The map's floating 퀘스트 list (no heads) | first rows, line "11/29(일) 19:00 · place" | unchanged: no heads to file under; its line already has the date |
| 오늘 tab, 오늘 일정 | left out (only `daysAway === 0`) | unchanged |
| 파티 tab, 내 파티 | under 오늘, "11/29(일) 19:00" | unchanged: the tab already has a 지난 일정 group, last, for ended Quests that have no room; no second group there (the orchestrator, 2026-11-30): once the server's end-rule PR fills old rows, these Quests end by themselves. |

## Acceptance criteria

- [x] `quest-rows.unit`: such Quests stand under 지난 일정 above today, oldest first, and today holds only today's; their time has the date. Fails before.
- [x] `quest-rows.unit`: an exhibition still on and a step over midnight stay under 오늘 with their date; one whose end passed goes to 지난 일정. Fails before the review fix.

## Comments

### Agent usage (2026-11-30)

- Agent time: about 40 minutes in one session, the local test runs included (an estimate).
- Tokens (no subagents): input 7,727,430, of which cache reads 7,612,188 and cache writes 115,122 (120 uncached); output 19,734.
