# 58: The time card's range widens while a handle is held past its edge

Parent: [P01 spec](../spec.md)
Status: ready-for-human

Blocked by: 57 (a start set by hand past the serving must be the leave, not an empty window).

Native files: none. Releases: the main server first, then an app OTA update.

## What happens now

The handles cannot leave the range the bar shows: the free time around the span, and at most the main server's range. A lunch's range ends at 14:30, when its serving ends.

## What changes

Decided by the user, 2026-12-01 (points 6 and 7, "2 나"):

- A handle held past the track's edge widens the range under it, frame by frame. It goes faster the further the finger is past the edge and stops where the finger lets go, both ways. It goes no further than the reply's new `band.reach`, or the range from an older main server.
- A meal's `reach` runs past its serving to the day's limit (23:30). A Restaurant may serve between meals.
- A Restaurant whose serving has ended at the time chosen drops out as a dropped row. With none left, the answer is the existing one with no plan, whose band reaches as far.
- `band.range` stays what an older app draws.
- No words are shown at a limit.

## Acceptance

- [x] Server `meal-band-reach.unit`, failing before.
- [x] App `band-reach.unit` (the module was new, so it failed first) and `band-edge-slide.unit`.

## Comments

### Agent usage (2026-12-01)

One Claude Code session (Opus 5.5, no subagents) built P01-56, P01-57 and P01-58 together, from 2026-12-01 04:05 to 06:35 KST, about 2.5 hours of agent time. The share below is an estimate by the work each took.

- Agent time: about 40 minutes (estimate).
- Tokens (this ticket's estimated share of the session's): input 150 uncached, with 21.5M cache reads and 123k cache writes; output 58k.
- The whole session: input 512 uncached, 80,777,365 cache reads, 463,384 cache writes; output 216,510.
