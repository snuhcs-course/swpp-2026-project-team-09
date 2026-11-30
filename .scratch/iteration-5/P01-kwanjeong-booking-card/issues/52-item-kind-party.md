# 52: The User's day names a Quest with others 파티 and one alone 일정, never by its title

Parent: [P01 spec](../spec.md)
Status: ready-for-human

Blocked by: [50](50-hand-time-overlap.md) (merged).

Native files: none. Releases: the main server only.

## What happens now

The user, 2026-11-30, deciding the time card's design: "시간축에 표시해야 하는 것도 파티명 전체보다는 그냥 파티 등으로 해도 되고". On his check the same day, his own 공개 파티 at 13:00 read "13:00 140동" on the map's mark and "13:00 140동 일정까지" in the sentence: "13:00에 뭐가 있는지가 없어".

A day's item said only whether it is a Class. Every Quest was "일정", and the map's mark of the next item gave no kind for one.

## What changes

- A day's item carries `withOthers`, which is true when its Quest has other Holders.
- `itemKind` gives 수업, 파티 or 일정. The lanes, the time card's notes and the overlap use it.
- The next item's map mark reads "13:00 파티 · 140동" (`itemClock`) for every kind of answer, and so do the words to the model and the server's sentence: "13:00 140동 파티까지".

## Acceptance

- [x] `party-word-on-lanes.unit`, `next-item-kind.unit` (a 파티 next), and `hand-overlap.unit` (the overlap by its kind).

## Comments
