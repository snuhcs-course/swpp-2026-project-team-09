# 126: A sheet's body takes the pull again after scrolled content is gone, and a list of rows starts at the head's rule

Status: ready-for-human

Native files: none. Migrations: none. Releases: none.

## What was wrong

Reported on 2026-11-30 from the 행사 tab on an Android phone; the first fault is intermittent and was not reproduced on a phone.

1. A sheet sometimes could not be pulled down by its body although its content stood at its top. The body's pull (`useBodyPan`) refuses while `scrollTop > 0`. `scrollTop` was made once per `BottomSheet`, written only by `SheetScroll`'s `onScroll`, and never set back. So a sheet closed while its content was scrolled reopened with the old offset, and content with no `SheetScroll` (a short text, an empty, loading or error state) never wrote it again: every body pull was refused, while the handle and the head still pulled. The same held when a scrolled list gave way to an empty state while open. A fling back to the top could also end on a fraction above 0, as the end of a drag or a fling was not read.
2. In the sheet behind "모집 중인 파티 N", 12 dp of white stood between the head's rule and the first row: the shared sheet body's top padding, above rows that carry their own vertical padding.

## What changes

- `useScrollTop` sets the offset back to 0 whenever the sheet opens or closes; `SheetScroll` sets it to 0 when it mounts and unmounts and also writes it on `onScrollEndDrag` and `onMomentumScrollEnd`; "at the top" is an offset under `AT_TOP` (0.5).
- `BottomSheet` takes `rows`: a body that starts with rows divided by lines starts right at the rule. The recruiting sheet passes it. The other sheets under a head keep the room: their content is text or a bordered box.

## Acceptance criteria

- [x] After scrolling to 200 and closing, a reopened sheet with content that cannot scroll closes on a body pull.
- [x] A scrolled list replaced by an empty state while open lets the body pull the sheet.
- [x] A last offset of 0.4 counts as the top; a drag or fling end writes the offset.
- [x] A pull after `scrollTo(200)` still does nothing.
- [x] The recruiting sheet's first row starts at the head's rule (emulator pictures before and after).

## Comments

### Agent usage (2026-11-30)

- Agent time: about 1 h 10 min in one session (an estimate; it includes about 6 min of a 340 s integration test run).
- Tokens (estimate; the app shows no per-session totals): input about 5.5 M, of which cache reads about 5.2 M and cache writes about 0.25 M; output about 30 k. No subagents.
