# 26: 오늘 일정 draws no line for now

Status: ready-for-human
Blocked by: nothing.

Native files: none. Migrations: none. Releases: the app (an EAS Update).

## What changes

- The user (2026-11-30) asked for the red "now" line in the 오늘 tab to go. 오늘 일정 drew a row of "지금 HH:MM" in red with a red rule between the folded rows that are over ("지난 일정 N개") and the rows to come.
- The row, its styles and the now unused import are removed from `screens/today/day.tsx`. The rows that are over stay folded above the rows to come, in the same order.

## Acceptance criteria

- [x] `today-day-now.unit` (new): the day card shows no "지금" row between the folded rows and the rows to come. Fails before.
- [x] `today.integration`: its fold case no longer expects "지금 13:00" (updated by reading, not run).

## Comments
