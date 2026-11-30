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
