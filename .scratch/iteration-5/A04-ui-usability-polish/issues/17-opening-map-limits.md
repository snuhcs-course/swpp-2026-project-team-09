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

- From its mount, a covered map shows after 5 s with no rest at all, the engine's start counted in.
- After 1.5 s of a move with no rest, the map shows and its owner hears the rest held back, where the map stands.
- The cover takes no touch, so a pan under it reaches the map.

## Acceptance criteria

- [x] A first rest that never comes: the map shows after 5 s, and nothing is told. (`map-opens-at-place`, new; fails on #818.)
- [x] A move with no rest: the map shows after 1.5 s and the owner hears the held-back rest. (Changed; fails on #818.)
- [x] The cover takes no touch. (New; fails on #818.)
- [ ] On the emulator: #818's place sheet opens at the place with no frame of the campus.
- [x] No native file changes; lint, format and types pass for all of `mobile`.

## Comments
