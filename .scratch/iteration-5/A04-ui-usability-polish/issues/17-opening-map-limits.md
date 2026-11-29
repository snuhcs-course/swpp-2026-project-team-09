# 17: A map that opens at a place is never left hidden

Parent: [A04 spec](../spec.md)
Status: ready-for-human
Blocked by: [16](16-map-opens-at-place.md), whose `OpeningMap` this changes.

Native files: none. Releases: an app OTA update only.

## What happens now

#818's review (A04 ticket 16), from reading the native module:

- A map's first rest may never come: the module brings a camera back inside its rules a few times, then leaves it with no report, and a map that cannot start sends none. `OpeningMap` then stayed covered for good, and the cover took the touches that would have moved it and brought a report.
- A move whose rest never comes showed the map after 1.5 s but told its owner nothing: the place picker's sheet stayed empty and the private zones' map had no camera until the User panned.

## What changes

- From its mount, a covered map shows after 12 s with no rest at all: past the engine's own start, which may take 10 s (`waitTimeoutMillis` on Android, `startTimeoutMs` on iOS). A slow start, a first rest after 5 s say, still opens at the place (#822's review: a limit of 5 s ended the opening, and such a map stayed on the whole campus).
- After 1.5 s of a move with no rest, the map shows and its owner hears the rest held back, where the map stands.
- While the map starts, the cover takes no touch, so a pan under it reaches the map and brings a rest. While the map moves to where it opens, the cover takes touches, so that no blind pan leaves it elsewhere.

## Acceptance criteria

- [x] A first rest that never comes: the map shows after 12 s, and nothing is told. (`map-opens-at-place`, new; fails on #818.)
- [x] A first rest after 6 s still moves the map to the place. (New; fails on this PR's first head, e9e4d178.)
- [x] A move with no rest: the map shows after 1.5 s and the owner hears the held-back rest. (Changed; fails on #818.)
- [x] The cover lets touches through while the map starts and takes them while it moves. (New; fails on #818 and on e9e4d178.)
- [ ] On the emulator: #818's place sheet opens at the place with no frame of the campus.
- [x] No native file changes; lint, format and types pass for all of `mobile`.

## Comments

### Agent usage (2026-11-29)

- Agent time: about 40 min in this session (an estimate: 14 min of active turns, gaps over 5 minutes left out, and about 25 min waiting on test runs), from #818's review through the limits, the first PR head, #822's review, the later first rest and the cover's two states. #818's emulator check is not done yet and not counted.
- Tokens: input 100 uncached, with 62,000 cache writes and 33,900,000 cache reads; output 32,500. No subagents.
