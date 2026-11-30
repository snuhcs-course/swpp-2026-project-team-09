# 143: People on the map as the one face round

Status: ready-for-human
Blocked by: 129 (the anchors and the badge part it moves onto).

Native files: none. Migrations: none. Releases: an app OTA update only.

## What was wrong

A person was drawn twice over (the map-marks design of 2026-11-30, its photo `now-chosen-pill`): on the everyday map a teardrop of 36 filled with the presence colour, standing on its tip, 1.18 times larger with a white and a navy ring when chosen, a green dot of 11 at the lower right for a Friend at the exact level and a "+" of 14; in an answer a face round of 36 in the friend green with its own "?" and "✓" of 14 and its own green dot. Stale was 45% and faded 55%.

## What changes

One face for both: `MapPerson` draws the map mark's face round (`MapMark` shape `face`), and an answer's `FaceSymbol` is that same component in the friend green.

| What                        | Was                                      | Now                                                 |
| --------------------------- | ---------------------------------------- | --------------------------------------------------- |
| Everyday person             | teardrop 36 (far 24), filled, on its tip | face round 32 (far 24) on its centre                |
| Rim                         | presence fill, white ring                | rim of 2 in the presence colour, pale ground inside |
| Chosen                      | 1.18×, white ring 3 + navy ring 6        | 40 with the halo in the rim's colour                |
| Stale / faded               | 45% / 55%                                | 45% / 45%                                           |
| Green dot (exact level)     | 11, lower right                          | gone (also from the look names and the person card) |
| "+", "✓", "?"               | 14, two components                       | 16 at the upper right, the shared badge part        |
| Answer face                 | 36                                       | 32, the same component                              |
| `faceBox` (label avoidance) | a pin 44 wide, 52 above the point        | a round of 40 on its centre, with the name under it |

The name under a face is the map's own text under the picture, so it follows the smaller picture by itself.

## Acceptance

- [x] The face round's sizes, rim, halo, dim and badges (`map-person.unit`, failing before).
- [x] An answer's face is the same round at 32 with the badge at the upper right and no green dot (`map-answer.unit`, failing before).
- [x] A person's look sits on its centre, carries no green dot and is 40 with the halo when chosen (`marker-looks.unit`, failing before).
- [x] No face carries the exact level's dot on the everyday map or under an answer (`main-friend-levels.integration`, `answer-marks-faces.unit`, `map-adapter-people.unit`).

## Comments

### Agent usage (2026-12-01)

- Agent time: about 1.25 h, an estimate. One session built 128, 129, 143 and 131 in about 4.5 hours, much of it waiting on tests slowed by the machine's load; this is this ticket's share.
- Tokens, for the four tickets together (one session, no subagents): input 70,936,151, of which 70,390,707 cache reads and 544,834 cache writes and 610 uncached; output 176,585.
