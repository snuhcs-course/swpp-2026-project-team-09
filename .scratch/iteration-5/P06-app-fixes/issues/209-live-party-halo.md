# 209: an activated 파티's mark breathes in green instead of showing its member count

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for the phone)

Native files: none. Releases: an app OTA update only.

## What happens now

An activated 파티 (a Quest of the User's with a Party) is marked on the map by the 파티's navy round, which carries the Party's member count as a badge at its lower right: a lone "1" right after the User activates it. The owner (2026-12-03) wants a special effect in its place: a green halo that breathes, as the mark asking for the User's answer already does, green being enough to tell the two apart.

## What changes

The mark of an activated 파티 carries no count badge and breathes with a green halo. The halo is `AskingHalo` as it is (its colour was already a parameter): one breath in and out over 2.6 s, growing 1.28 out of every side, brightening from 0.55 to 1, and still while the phone asks for less motion. Its colour is the 활성 파티 pill's dot, `onKey.live`. The card still says the size ("파티 · 2/4명").

Activated means the Quest has a Party, open or closed (`partyOf` finds one). A Quest held with no Party, a recruiting 파티 the User does not hold, and an invitation keep their looks and their counts.

| Case                                     | Was                              | Now                                                                                                                                      |
| ---------------------------------------- | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Activated open 파티, not chosen          | navy round with the member count | navy round, no count, green breathing halo                                                                                               |
| Activated closed 파티, not chosen        | navy round, no count             | navy round, green breathing halo                                                                                                         |
| Activated 파티, chosen                   | 32 with the navy chosen halo     | 32, no navy halo, the green breathing halo stays; its card opens                                                                         |
| Far (24, whole campus in view)           | the small round with the count   | the small round, the green halo around it                                                                                                |
| Named (the "names" level)                | the navy capsule with its name   | the same capsule, the green halo around the capsule                                                                                      |
| Zoomed out beside other marks            | merged into a group, halo lost   | never joins a group: its own mark at every zoom, its green halo, drawn over the marks and groups near it (order 1.5, under a chosen one) |
| A recruiting 파티 the User does not hold | count badge                      | unchanged                                                                                                                                |
| Every other mark's count badge           | as it was                        | unchanged                                                                                                                                |

How the three halos now differ:

- Asking for the User's answer (a received invitation): the mark's own colour, breathing.
- A live 파티: green (`onKey.live`), breathing; chosen or not. After the owner's phone found the first one hard to see (2026-12-03), it has its own, stronger measures in `AskingHalo`'s `live` look: a solid ring of 2 right around the mark that stays, and outside it a glow of blur 14, spread 4 at alpha 0.9 that grows 2.5 out at the full breath (the asking halo: blur 9, spread 2, alpha 0.6, 1.28, no ring). Under reduced motion the ring and a steady glow stay.
- Chosen: the kind's own colour, still. A live 파티 chosen leaves it out and keeps the green breath; it is told as chosen by its size (32) and its open card.

Where: `quest-cards.ts` marks the card `live` and drops the count; `use-things.ts` adds `liveMarks` to the halos the map's halo layer draws; the look carries `live` (`marker-looks.tsx`), and `MapTag`/`MapMark` draw a chosen live mark without the chosen halo (`haloless`).

## Acceptance

- [x] An activated 파티's mark has no count and is live, open and closed; its card keeps the size (`live-party-mark.unit`, failing first).
- [x] Its halo is at its place in `onKey.live`, chosen or not (`live-party-mark.unit`, failing first).
- [x] A chosen live 파티, far, near and named, draws no navy chosen halo (`live-party-mark.unit`, failing first).
- [x] The green halo breathes, and is still under reduced motion (`live-party-mark.unit`; passed before the change, as `AskingHalo` already took its colour).
- [x] An activated 파티 never joins a group, far out or at one place with another; the others still merge (`mark-groups.unit`, failing first), and it lies over them (`live-party-mark.unit`).
- [ ] The owner's phone: the green breath around an activated 파티, no "1".

## Comments
