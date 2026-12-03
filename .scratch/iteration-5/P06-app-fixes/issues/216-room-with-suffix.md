# 216: A room printed with 에브리타임's "(무선랜제공)", or ending in a letter, is kept

Parent: [P06 spec](../spec.md)
Status: in-progress (built; review)

Native files: none. Releases: a server Release only.

## Why

The first run on the new test set (ticket 215: 40 pictures, 3 readings each, PR 1005's code, Claude Haiku 5.5) read every block of a 에브리타임 timetable with its room left empty, in almost every reading:

- 에브리타임 prints a room as `11-215(무선랜제공)`. Where the block is narrow, the room is left-aligned and cut at the block's right edge (`36-106A(무선`, `302-311-1(무`).
- The model reads the room as printed, as its prompt asks. In everytime-r01 it read `11-215(무선랜제공)` letter for letter.
- `checkedRoom` then refuses it. `ROOM_PATTERN` takes digits and hyphens only, and a letter only before a part's digits (`B101`, `L309`). It refuses the bracket, and a letter after the digits (`36-106A`, which SNUTT prints too). The room becomes `null`, and the class is saved without one.

So 156 of the run's 1,128 blocks lost a room that the model had read right:

| | Blocks all right | Rooms right |
| --- | --- | --- |
| SNUTT | 91.2% | 95.1% |
| 에브리타임 | 24.2% | 26.4% |

The user sees the same thing. A timetable imported from 에브리타임 has no rooms, and the class's building cannot be found on the map.

## What changes

`checkedRoom` (`main-server/src/timetable-reading/reading-checks.ts`):

- It takes off a note in brackets at the end of the room, closed or cut short: `11-215(무선랜제공)` → `11-215`, `36-106A(무선` → `36-106A`.
- `ROOM_PATTERN` takes a letter after a part's digits: `36-106A`.

Text that is no room still gives `null`, for example `온라인(비대면)` or `(무선랜제공)` alone. The prompt is unchanged; the model still copies the room as printed.

The test set's truth keeps the room as the app keeps it, without the note (ticket 215's PR, 65 rooms).

## Effect

The same 120 saved readings, scored again with this check and the truth without the note. No model call was made again.

| | Before | After |
| --- | --- | --- |
| Rooms right | 78.5% | 96.3% |
| Blocks all right | 75.0% | 92.5% |
| Whole timetables all right | 69/120 | 86/120 |
| 에브리타임, blocks all right | 24.2% | 88.6% |
| SNUTT, blocks all right | 91.2% | 93.7% |

This fix was found by looking at the test set's results. So the "after" figures no longer come from pictures the reading has never seen, at least for rooms. They are reported as such, and the next unseen pictures measure it again.

## Acceptance

- [x] `test/timetable-reading-checks.unit.test.ts`: a room with the note, whole or cut, keeps the room; a room ending in a letter is kept; a note alone or other text gives none. The old cases still pass.
- [x] The timetable-reading unit tests pass, each file alone, including `timetable-reading-answers.unit.test.ts` on the old set's saved answers.
- [x] `tsc`, `oxlint` and `prettier` pass.

## Comments

### Agent usage (2026-12-04)

- Agent time: about 30 min (an estimate): this session, with the rescoring run in the benchmark's scratch worktree.
- Tokens: the app does not report the split for this session. Estimate: about 3M input, nearly all of it cache reads, about 0.1M cache writes, and about 15,000 output.
