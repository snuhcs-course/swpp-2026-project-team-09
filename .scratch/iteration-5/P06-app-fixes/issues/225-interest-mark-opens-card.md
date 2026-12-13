# 225: A press on an interest mark opens its card

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; a draft PR, waits for the decision to merge)

Native files: none. Releases: an app update; the main server does not change.

## What happens now

A press on an interest mark on the everyday map opens the Assistant's answer for the mark's items at once (`useMarkPresses` asked `recalculateAnswer` with `askOf(mark)`), while a press on any other event's marker, a Favorite Event's included, opens its card first. The red dot of the items the answer showed went once the answer was on screen.

## What changes

A press on a mark goes where a press on any other marker goes: the event's or the 파티's card for a mark of one item, and the place's card for several items at one point. No new card or button: the card's own buttons and asking with the card attached lead on to an answer.

- The red dot of the mark's items goes as the card opens: the items are kept as opened on this phone.
- Under the keep rule an opened match of a watched interest leaves the map, and a card whose thing leaves the map closes. So the mark's items are held on the map while the open card is the mark's or one of its items', and leave once it closes.
- `askOf` and the answer's failure toast are gone: nothing else used them.
- The marks' names, looks and grouping do not change.
- No new button: an event's card leads on by 같이 갈 사람 찾기, a recruiting 파티 of others by 참여하기, and a Quest of the User's own by 퀘스트 보기 to its scene, also when its card is opened from its mark. A recruiting 파티 of others has no scene (2026-11-29). A 일정 보기 on the cards was tried on 2026-12-13 and reverted for this rule.

| Press on an interest mark | Was                                | Now                                       |
| ------------------------- | ---------------------------------- | ----------------------------------------- |
| One item                  | the answer for it                  | its card                                  |
| Several at one point      | the answer for one day's events    | the place's card, its rows open each item |
| Red dot                   | gone once the answer was on screen | gone as the card opens                    |
| Opened watched match      | left the map under the answer      | stays while its card is open, then leaves |
| A request to the server   | `POST /assistant/answers`          | none                                      |

## Acceptance criteria

- [x] A press on a mark opens its card and asks the Assistant nothing.
- [x] The red dot goes as the card opens; the opened item stays on the map while the card is open.
- [x] Once the card closes, an opened match of a watched interest leaves the map; a hashtag match stays.
- [x] `askOf` and its tests are removed.
- [x] The mark of a 파티 the User holds opens the Quest's own card, with 퀘스트 보기.

## Comments

### Agent usage (2026-12-13)

- Agent time: about 100 minutes in one session, the reverted 일정 보기 included (an estimate).
- Tokens (one session, no subagents; measured before the PR was opened): input about 5.54M, of which 5.43M cache reads, 113K cache writes and 86 uncached; output about 20K.
