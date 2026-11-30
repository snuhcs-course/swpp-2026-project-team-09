# 138: A Class's row opens its building's card

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for review)
PRs: one, against `5.0/Main`.

Native files: none. Releases: an app OTA update only.

## What happens now

A press on a Class's row of the Quest list on the map brings the map to the Class's place at the "names" level, closes an open card and shows a dark notice at the bottom, "✓ 공학수학 2 · 제1공학관 118". The row on the Quest list on the whole screen does the same through `/main?quest=…`. The owner asked (2026-12-01) for the press to open the building's card instead, as a press on the building on the map does, so that the card's 길찾기 and the input's "<name>에 대해 물어보세요" come with it.

## What a Class row knows of its place

The main server makes a Class Quest from the Timetable (`class-quests.service.ts`): each of its Sub Quests has the Place of its Class time (`placeId`, the Place's point and the label "제1공학관 118", the Place's name and the room), or no place at all for a Class time without a Place. The row now keeps that `placeId`. The press finds the Place among the Places (`placesQuery`, cached for good) and hands it to `selectPlace`, the same call a press on the building makes, so the same card opens and the same request context (`tapped: place`) goes with it.

## What changes

| Case                                                      | Was                                         | Now                                                                       |
| --------------------------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------- |
| A Class at a Place                                        | map moves, open card closes, notice         | map moves, that building's card opens, no notice                          |
| A Class at a building where other things stand            | same                                        | the card a press on the building opens there (P06 ticket 92)              |
| A card already open                                       | closed                                      | replaced, as a press on the map replaces it                               |
| The same row pressed twice                                | notice again                                | the one card stays open                                                   |
| The row on the whole screen (`/main?quest=…`)             | as the map's row                            | as the map's row                                                          |
| A Class without a place, or a Place the Places do not hold | map moves if it can, card closes, notice    | the same                                                                  |
| The list collapsed, or the answer frame on screen          | no row to press                             | the same                                                                  |

The room: the building's card (`/assistant/taps`) has no line for the User's own Class, and none is added. The pressed row keeps saying it beside the card ("11:00 · 제1공학관 118"): the lists give way only to the answer frame and the guide. On a low screen with a tall card the Quest list's window can hold no row; then nothing on screen says the room.

## Acceptance

- [x] `main-class-row-card.integration`: a Class's row opens its building's card with the Place in the request and no notice, replaces an open card, stays one card on a second press, and does the same from the whole screen (failing before); a Class without a Place, or one the Places do not hold, keeps the notice.
- [x] `main-lists.integration` and `quests-screen.integration`: the Class-row cases open the card at the building in place of the notice.
- [ ] App screens (not taken: the emulator was left to other sessions).
- [ ] Checked on the phone.

## Comments

### Agent usage (2026-12-01)

- Agent time: about 2 h 20 min in one session (an estimate; most of it waiting on tests under a machine load of 14–55).
- Tokens (estimates, no subagents): input about 12 M, of which cache reads about 11.5 M and cache writes about 0.4 M; output about 45 k.
