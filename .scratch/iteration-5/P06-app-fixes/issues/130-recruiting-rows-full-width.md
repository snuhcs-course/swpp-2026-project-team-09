# 130: The 모집 중인 파티 rows run from side to side, their words 20 in

Status: ready-for-human

Native files: none. Migrations: none. Releases: none.

Depends on ticket 126 (PR 908), which starts the rows at the head's rule.

## What was wrong

Reported on 2026-11-30 after ticket 126's flush rows were seen on the phone: in the sheet behind "모집 중인 파티 N", a pressed row's shade began and ended 20 dp inside the sheet, at the body's side padding, so it read as a cut box rather than a row.

The side padding was the recruiting sheet's own (`styles.body.paddingHorizontal`), not the shared `BottomSheet`'s, whose body has no side padding.

## What changes

- The recruiting sheet's body drops its side padding. Each row carries the 20 dp inside, so its ground and pressed shade run from edge to edge while its words and chevron stay where they were, under the head's words.
- The dividing line stays 20 dp in from each side, on an inner view under the words: the same as before, and the usual inset line under a full-width press shade.
- The "+ 파티 모집" button and the empty, loading and error states keep their 20 dp side room in a wrapper.
- No other sheet changes.
- The room tests of ticket 126 move into `events-sheet-room.integration.test.tsx`.

## Acceptance criteria

- [x] A row stands 0 in from the sheet's body; its title stands 20 in; the button stands 20 in.
- [x] The event detail sheet keeps its 12 dp room under the rule and its 20 dp at the sides.
- [ ] On the phone, a pressed row's shade meets both sides of the sheet.

## Comments

### Agent usage (2026-12-01)

- Agent time: about 50 min in one session, counting from the change request on 2026-11-30 (an estimate; about 25 min of it went to integration test runs under load).
- Tokens (estimate; the app shows no per-session totals): input about 3 M, of which cache reads about 2.9 M and cache writes about 0.1 M; output about 15 k. No subagents.
