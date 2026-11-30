# 93: A number or one glyph in a round is centred at any font size

Status: ready-for-human
Blocked by: nothing.

Native files: none. Migrations: none. Releases: the app only.

## What was wrong

- The user (2026-11-30), on his phone with the font size at the 1.3 cap: "동그라미 안에 숫자 넣는 것들 있잖아. 숫자가 살짝 아래에 배치되어 있는 것 같아. 고쳐줘." He saw it in the 파티 tab's red "초대 1" and grey "내 파티 9", and in the bottom bar's red "1" on 오늘.
- The cause is the same in every round. The round has a fixed size, but its text grew with the phone's font (P06 ticket 78), its line height too. At 1.3 the line was taller than the round, and the glyph sat about 2 dp below the middle. Android's font padding adds to it.
- On the sessions emulator before the fix, the glyph's middle measured from its round's middle, in px (1 dp = 2.625 px):

| Round                     | Font 1.0 | Font 1.3   |
| ------------------------- | -------- | ---------- |
| 파티 tab, "내 파티" count | −0.5     | +4.5 (low) |
| 파티 tab, "초대" count    | −0.5     | +4.5 (low) |
| Bottom bar, 오늘's count  | +0.5     | +5.5 (low) |

## What changes

- One component draws a number or one glyph in a round or a pill of a fixed height: `RoundGlyph` (`round-number.tsx`). It does what `RoundNumber` already did for the map's numbers (P04 ticket 88). The glyph does not grow with the font. Its line is as high as the round's inside, and it is centred both ways without Android's font padding. `RoundNumber` now draws through it.
- Every round of this kind takes it. The places checked:

| Place                                                                                                  | Was                                                      | Now                                                                                |
| ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `SegmentedTabs` count (파티 tab: 내 파티, 초대, 지난 일정)                                             | grew with the font, own line height                      | `RoundGlyph`, 20                                                                   |
| `BottomNav` red count (오늘)                                                                           | grew with the font, own line height                      | `RoundGlyph`, 16                                                                   |
| `BottomNav` round tab's ringed count                                                                   | grew with the font, own line height                      | `RoundGlyph`, 16 (20 less its ring)                                                |
| `MapCount` (map count badge)                                                                           | grew with the font, own line height                      | `RoundGlyph`, 18                                                                   |
| `MapStudyCluster` count                                                                                | grew with the font, own line height                      | `RoundGlyph`, 30                                                                   |
| `Avatar` initials                                                                                      | grew with the font                                       | `RoundGlyph`, the avatar's diameter                                                |
| An answer's face initials and its "?"/"✓" badge (`map-answer-face.tsx`, moved out of `map-answer.tsx`) | grew with the font                                       | `RoundGlyph`, 32 and 14                                                            |
| An answer's numbered dots, meal candidates' rounds                                                     | `RoundNumber`                                            | unchanged, now through `RoundGlyph`                                                |
| A reply's step number (`reply-steps.tsx`, several requests in one message)                             | grew with the font                                       | `RoundGlyph`, 20                                                                   |
| The "+" of a person who can be added (`map-person.tsx`, also in the captured marker picture)           | grew with the font                                       | `RoundGlyph`, 14                                                                   |
| `QuestSteps` step number                                                                               | grew with the font                                       | `RoundGlyph`, 22                                                                   |
| 파티 card's waiting count (`mine-card.tsx`)                                                            | grew with the font, own line height                      | `RoundGlyph`, 22                                                                   |
| Tutorial numbers (`guide-panel`, `guide-parts`, `guide-bubble`)                                        | grew with the font, own line height                      | `RoundGlyph`, 20, 22, 26                                                           |
| Tutorial step's number on the map (`map-tutorial-pin.tsx`)                                             | grew with the font, own line height                      | `RoundGlyph`, the round less its ring (30, 22, 24)                                 |
| Official banner's "1 / 3" (`official-banner.tsx`), a pill 28 high                                      | grew with the font, own line height                      | `RoundGlyph`, 28                                                                   |
| `candidate-rows`, `meal-menu` numbers                                                                  | `RoundNumber`                                            | unchanged                                                                          |
| `seat-map` seat numbers                                                                                | font padding already off, not in a round of a fixed size | unchanged                                                                          |
| `Badge`                                                                                                | a text label in a pill that grows with it                | unchanged                                                                          |
| `map-mark-badge.tsx`                                                                                   | a "!" in a red round                                     | PR 832 (merged before this one) made it a red dot with no glyph: nothing to centre |
| Map marker pictures                                                                                    | captured from the same components                        | follow the components                                                              |

## Acceptance criteria

- [x] `round-glyph.unit` (new): the 파티 tab's counts, the bottom bar's count and the round tab's ringed one, the map's count badge, a study cluster's count, a step's number, a reply's step number, the "+" of a person who can be added, a tutorial step's number on the map, the official banner's "1 / 3" and a person's initials each draw unscaled, as high as their round's inside, centred both ways, with no font padding. Each failed before its fix: 6 cases, then the tutorial step's and the banner's, then the reply's step number and the "+" (from review).
- [x] The unit tests of every changed component pass (48 files).
- [ ] After pictures on the sessions emulator at 1.0 and 1.3: the emulator could not start the app under the Mac's load when the PR was opened; they follow in the PR.
- [ ] Checked on the phone at 1.3 after the Release.
