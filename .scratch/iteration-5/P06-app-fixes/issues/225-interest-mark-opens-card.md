# 225: A press on an interest mark opens its card

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; a draft PR, waits for the decision to merge)

Native files: none. Releases: an app update; the main server does not change.

## What happens now

A press on an interest mark on the everyday map opens the Assistant's answer for the mark's items at once (`useMarkPresses` asked `recalculateAnswer` with `askOf(mark)`), while a press on any other event's marker, a Favorite Event's included, opens its card first. The red dot of the items the answer showed went once the answer was on screen.

## What changes

A press on a mark goes where a press on any other marker goes: the event's or the 파티's card for a mark of one item, and the place's card for several items at one point, whose rows open each item's card.

The card of a mark's recruiting 파티 leads on to its answer (asked for on 2026-12-13; an event has no scene of its own, so an event's card keeps 자세히 보기 and 같이 갈 사람 찾기, P06 ticket 106): "일정 보기", the outlined cell beside 참여하기 or 참여 신청 where 자세히 보기 stood. It asks the recalculation for the 파티's Quest (`{ kind: 'quests' }`, as a press on a mark of parties did) and opens the answer in the answer frame; a failure says "답을 가져오지 못했어요". The button is the one added action of a card (`useMeet`, beside 만나기 of a Friend's card), on a card that carries an `answer`, which `cardsWithMarks` gives a party's card only.

- The red dot of the mark's items goes as the card opens: the items are kept as opened on this phone.
- Under the keep rule an opened match of a watched interest leaves the map, and a card whose thing leaves the map closes. So the mark's items are held on the map while the open card is the mark's or one of its items', and leave once it closes.
- `askOf` is gone; an event's answer is not asked from a card, and a 파티's is its card's `answer`.
- The marks' names, looks and grouping do not change.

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
- [x] 일정 보기 on a mark's 파티 card opens its answer, and says so when it cannot be had; an event's card has none and keeps 자세히 보기.

## Comments

### Agent usage (2026-12-13)

- Agent time: about 85 minutes in one session (an estimate).
- Tokens (one session, no subagents; measured before the PR was opened): input about 5.54M, of which 5.43M cache reads, 113K cache writes and 86 uncached; output about 20K.
