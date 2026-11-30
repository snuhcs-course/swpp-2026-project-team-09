# 53: An end set on the time card by hand is kept, the start following it

Parent: [P01 spec](../spec.md)
Status: ready-for-human

Blocked by: [50](50-hand-time-overlap.md) (merged).

Native files: none. Releases: the main server only.

## What happens now

The user's check, 2026-11-30 (picture 211): he asked "배고파" with his own 파티 at 13:00, then dragged the end to 13:10 and let it go. The answer came back as 12:00–13:00: "손을 떼면 왜 구간 바는 원래 자리로 돌아가?"

- **The meal's start:** the planner starts at the earliest arrival and lasts an hour at most.
- **The meal's end:** a hand-set end is read as the time to reach the next item, which ends the plan a walk earlier.
- **Meet and study:** the next item's leave-by ends them a walk before the end set, in the same way.

## What changes

- An end set by hand (`window.byHand` with `until`) is when the User leaves. His own leave-by gives way to it.
- A meal starts no earlier than the longest meal before that end.
- The same holds for a meet (`keepsEnd`) and a study.

## Acceptance

- [x] `meal-hand-overlap.unit` ("keeps the end it was dragged to") and `hand-end-kept.unit` (a meet and a study), each failing before.

## Comments
