# 192: 퀘스트 만들기's 날짜 is a month calendar, with no limit forward

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built on `5.0/P06-192-day-calendar`, from `5.0/P06-180-quest-screen`; waits for the user's phone
check, no PR yet)
Blocked by: 180 (the 날짜 sheet lives on its branch).

Native files: none. Releases: an app OTA update only. No main server change, no migration.

## What happens now

The make form's 날짜 sheet (`mobile/src/screens/day-sheet.tsx`, 180) shows the 21 days from today in a row that
scrolls, as 메뉴's and 언제's strips do. A Quest further on than three weeks cannot be given its day.

## What changes

Decided on 2026-12-02 from the two "제안" phones of section 1 of the page "날짜 달력과 버튼 모양" (artifact
WH4jcwq4HQbViAU3FJ39a5):

- The sheet shows a month calendar: the month's title with the previous and next arrows, a week row 일–토, the days.
- A past day is dimmed and takes no press; the previous arrow is off in the current month. There is no limit forward.
- Today has a navy outline; the chosen day is a filled navy circle; Saturday is blue and Sunday red, as the day tiles
  have them.
- One quick button, `오늘`, at the head's right: plain navy words with no ground. It moves to this month and chooses
  today. No `내일`.
- The sheet keeps its pull bar, and `확인` at the bottom. Opened again, it shows the month of the chosen day.
- 메뉴's day strip and 언제's strip stay as they are (`Days`).

The month's days come from `features/quests/month-days.ts`, on Korea's calendar.

A step's time on a Quest's day kept its day through `dayIndex`, which stopped at the 21st day. A step on a Quest two
months on would have been saved on day 21. `dayIndex` now keeps any day from today on.

## After the owner's phone check (2026-12-02)

- The grid always has six week rows, so the sheet's height, the arrows and `확인` stay put as the months turn. A month
  of six rows had made the sheet taller than one of five, and a quick run of › presses could miss.
- A horizontal swipe on the grid turns the month: left for the next, right for the previous, never before the current
  month. The arrows stay. The pan starts only after 16 across and fails after 12 up or down. The sheet drags only by
  its handle and head (`pullBody={false}`), so the two never meet. The new month slides in from its side, unless the
  phone's reduce-motion setting is on.
- The calendar moved to `screens/month-calendar.tsx`.
- `지우기` beside `오늘` in the head (the owner's "넣어야지"): while a new Quest's form holds a day, it takes the day away
  with the times on it (`withoutDay`) and closes the sheet. A new Quest with a day needs a time, so a day picked by
  mistake had no way out. An edit has no `지우기`: a day taken away there would move no stored step.

## What else reads a Quest's day

- `features/party/time-range.ts` `dayIndex` and `choiceOn`: the step sheet's day on the Quest's day. Fixed here.
- `features/party/quest-day.ts` (`withDay`, `dayMovesOf`) and `features/quests/plan-days.ts` (`onDayOf`,
  `questDayWords`): no limit. `questDayWords` writes no year, so a day next year reads as "1월 5일 (화)".
- The main server checks a start only against its end (`quest-requests.dto.ts`); it sets no limit forward.

## Tests

- `__tests__/day-calendar.unit.test.tsx`: each rule above, red before the calendar.
- `__tests__/features/time-range.unit.test.ts`: a step's time keeps a Quest's day three weeks and two months on, red
  before `dayIndex` stopped clamping.
