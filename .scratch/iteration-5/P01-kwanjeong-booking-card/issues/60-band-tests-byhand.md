# 60: The band's integration tests follow a time set by hand

Parent: [P01 spec](../spec.md)
Status: ready-for-human

Native files: none. Releases: none (tests only).

## What happens now

Fourteen cases of `answer-band-let-go`, `answer-band-move` and `answer-band-a6` fail on `5.0/Main`. They run only in the nightly. They failed in the same way before P01-57 and P01-58: they were left stale by P01-51 (2026-11-30), which:

- sends a band moved whole as a time set by hand (`byHand: true`), and fixes both ends of one let go into the User's own item;
- runs the folded track on past the User's own items, so the meet of board a5 lies on 12:00–14:05, not 12:00–13:15;
- says no words over the User's own item while the band moves: the hatch shows it.

## What changes

The tests only. The app is right in every case.

## Acceptance

- [x] `answer-band-let-go` 10/10, `answer-band-move` 8/8 and `answer-band-a6` 3/3, each run alone.
- [x] The other `answer-band-*` and `answer-time-*` integration files pass on `5.0/Main` as they are.
