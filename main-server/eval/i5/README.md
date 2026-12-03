# The Iteration 5 chat suite

The Assistant's chat (the input bar of the map screen) is evaluated here on every feature it has in Iteration 5, in
the situations a student meets it in. The suite is the 128 cases that Iteration 5 added to `eval/cases/` beside P19's
fixed set, and 108 new cases written to fill a grid of features and situations, frozen together with a holdout of 30
reworded questions. Scoring is by rules only (`eval/score.ts`); no model grades a reply.

## What the Assistant has

The chat's tools, as `src/assistant/chat/chat-assistant.ts` gives them to the app of Iteration 5 (every capability of
`mobile/src/api/capabilities.ts`: `library`, `answer`, `area`, `meet`, `events`, `plan-set`, `quest-cancel`,
`party-change`, `pick`, `study-plan`, `study-group`, and `answers`):

| Feature                                     | Tools                                                                                                                                        | Answer kinds                                                |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| 밥 (meal)                                   | `planMeal`, `choosePlan`, `whyNotListed`, `leaveClassesOut`                                                                                  | a meal's plans on the map, chosen by number, name or dish   |
| 공부·도서관 (study)                         | `planStudy`, `planStudyGroup`, `findLibrarySpace`, `showLibrarySeats`                                                                        | ranked study places; a study together; a library answer     |
| 관정 예약 (booking)                         | `proposeLibraryBooking`, `proposeLibraryCancel`, `proposeLibraryReturn`, `findLibraryFreeSlots`, `showMyLibraryBookings`, `proposeStudyRoom` | a booking card, its cancel or return                        |
| 행사 (events)                               | `planEvents`, `searchGlobalEvents`, `resolveGlobalEvent`, `readGlobalEvent`, `findFreeTimeEvents`                                            | the events of a day on the map; one event read whole        |
| 파티 (parties)                              | `planQuests`, `planNewQuest`, `searchRecruitingQuests`, `proposeQuest` (a made 파티 changed), `proposeCancel`                                | 파티 to join, a new 파티, its change or cancel              |
| 친구 (friends)                              | `findFriend`, `planMeet`, `resolveFriend`, `findFreeFriends`                                                                                 | where a Friend is, a meeting, Friends free together         |
| 일정·빈 시간 (schedule)                     | `findDay`, `getMyDay`, `askPastTime`, `leaveClassesOut`                                                                                      | my day, a time that has passed asked back, a Class left out |
| 셔틀 (shuttle)                              | `getShuttle`, `showOnMap`                                                                                                                    | where the shuttle is, with the map button                   |
| 식당·영업시간 (restaurant)                  | `findMenu`, `restaurantHours`, `getMenus`                                                                                                    | a Restaurant's menu or hours on the map                     |
| refusals, asking back, small talk (refusal) | `refuse`, the resolvers' asking back, no tool                                                                                                | a refusal with its offers, a question, a short reply        |
| 길 (way), outside the ten                   | `findWay`, `resolvePlace`                                                                                                                    | the way to a Place                                          |

The 새내기 가이드 (`getTutorial`, `findTutorialOrder`) and the watched interests (`watchInterest`, `unwatchInterest`,
`showInterestMatches`) are tools too, and have no case in this suite.

## The grid

Each case is in one cell: its feature, and its situation:

- **one**: one question, alone, a short follow-up of two or three turns included;
- **friends**: the request involves Friends, named or not;
- **card**: asked from a map card, the words sent as `「name」(kind)에 대해: …` and an event's card with its id
  (`context.card`, P05 tickets 119 and 124);
- **several**: two or more requests in one message (P03);
- **long**: a live conversation of 5 to 8 turns, each turn asserted: follow-ups, a correction midway, a change of topic
  and back.

The cell of every case is in `suite.yaml`. The 128 cases from before were placed by their category and words
(`friends` when the words name a Friend or 친구, `several` for the three seat-and-dinner cases and one past-time case);
the new cases by their writers.

Before, the 128 Iteration 5 cases:

| Feature    | one | friends | card | several | long | All |
| ---------- | --: | ------: | ---: | ------: | ---: | --: |
| meal       |  36 |       8 |    0 |       0 |    0 |  44 |
| study      |  30 |       5 |    0 |       0 |    0 |  35 |
| booking    |   4 |       0 |    0 |       3 |    0 |   7 |
| events     |   2 |       0 |    0 |       0 |    0 |   2 |
| parties    |   6 |       0 |    0 |       0 |    0 |   6 |
| friends    |   0 |      11 |    0 |       0 |    0 |  11 |
| schedule   |   5 |       1 |    0 |       1 |    0 |   7 |
| shuttle    |   0 |       0 |    0 |       0 |    0 |   0 |
| restaurant |  14 |       0 |    0 |       0 |    0 |  14 |
| refusal    |   0 |       0 |    0 |       0 |    0 |   0 |
| way        |   2 |       0 |    0 |       0 |    0 |   2 |
| **All**    |  99 |      25 |    0 |       4 |    0 | 128 |

After, with the 108 new cases (`eval/cases/grid-*.yaml`):

| Feature    | one | friends | card | several | long | All |
| ---------- | --: | ------: | ---: | ------: | ---: | --: |
| meal       |  36 |       8 |    3 |       3 |    3 |  53 |
| study      |  30 |       5 |    3 |       3 |    3 |  44 |
| booking    |   7 |       3 |    3 |       3 |    0 |  16 |
| events     |   6 |       3 |    3 |       3 |    3 |  18 |
| parties    |   9 |       3 |    3 |       3 |    3 |  21 |
| friends    |   3 |      11 |    0 |       3 |    3 |  20 |
| schedule   |   7 |       4 |    0 |       4 |    0 |  15 |
| shuttle    |   4 |       0 |    3 |       3 |    0 |  10 |
| restaurant |  16 |       0 |    3 |       3 |    0 |  22 |
| refusal    |   6 |       3 |    3 |       3 |    0 |  15 |
| way        |   2 |       0 |    0 |       0 |    0 |   2 |
| **All**    | 126 |      40 |   24 |      31 |   15 | 236 |

Every cell with a case has at least 3, every feature of the ten at least 10, and every situation at least 10. The
cells left empty are not separate situations of their feature: no card of the app is a Friend's or a day's (friends
and schedule × card); the shuttle and a Restaurant's hours are not planned with Friends; and a long conversation about
a booking, the day, the shuttle, the hours, or a refusal is covered as the change of topic inside the 15 long cases.
The way to a Place is outside the ten features and keeps its two cases.

The holdout, `holdout.yaml`:

| Feature    | one | friends | card | several | long | All |
| ---------- | --: | ------: | ---: | ------: | ---: | --: |
| meal       |   1 |       1 |    0 |       0 |    1 |   3 |
| study      |   1 |       1 |    1 |       0 |    0 |   3 |
| booking    |   1 |       0 |    1 |       0 |    1 |   3 |
| events     |   1 |       0 |    1 |       1 |    0 |   3 |
| parties    |   1 |       1 |    1 |       0 |    0 |   3 |
| friends    |   0 |       2 |    0 |       1 |    0 |   3 |
| schedule   |   1 |       0 |    0 |       1 |    1 |   3 |
| shuttle    |   1 |       0 |    1 |       1 |    0 |   3 |
| restaurant |   1 |       0 |    1 |       1 |    0 |   3 |
| refusal    |   2 |       1 |    0 |       0 |    0 |   3 |
| **All**    |  10 |       6 |    6 |       5 |    3 |  30 |

## Where the truth comes from

Each case file names its sources in its header: the tickets and specs that define the behaviour
(`.scratch/iteration-5/**/issues/*.md`, the specs beside them, and `.scratch/iteration-4/` for what was built then),
the rules the server gives the model (`src/assistant/**`), and the root `GLOSSARY.md`. The expectations were written by
agents from those sources, and no person has checked them. `truth-check.md` is a sheet of 30 cases, drawn with a fixed
seed, for a person to check against the sources.

The holdout was written by an agent that read no case file and no expectation: only the case schema (`eval/cases.ts`,
`eval/expect.ts`), the scoring rules in `main-server/README.md`, the worlds and the same sources. Its questions are its
own wording.

## What each case asserts

Every case states, for each turn it scores, the actions accepted (TOOL, ASK, PROPOSE, REFUSE, CHAT, TOOL+ASK,
PROPOSE+ASK), the tools required and forbidden, the arguments the source fixes, and the words the reply must or must
not hold (`eval/expect.ts`). A live case is asserted turn by turn and stops at its first failed turn. The world each case
runs in is seeded fresh: `small` (`eval/world-data.ts`, 2026-10-21 14:05), `p4-answer` (`eval/p4/world.yaml`,
2026-11-02 11:30) or `p6-answer` (`eval/p6/world.yaml`, 2026-11-04 10:05). The new cases and the holdout ask as the
Iteration 5 app does (`capabilities: released-app`).

## The freeze

`suite.yaml` freezes the 236 cases and the 30 of the holdout by the hash of each one's parsed form, with its cell.
The rule is additions only: a frozen case is never changed or removed, and a case found wrong after its answers were
seen is listed under the run, not edited. `test/eval-i5-suite.unit.test.ts` fails when a frozen case is missing or
changed. `test/eval-i5-suite.integration.test.ts` checks that every seed name and event card a case gives is in its
world.

## How it runs

```sh
pnpm eval --suite i5 --world p4-answer --yes          # the suite's cases of one world, each k = 3 times
pnpm eval --suite i5 --world p6-answer --yes
pnpm eval --suite i5 --world small --yes
pnpm eval --suite i5-holdout --world p4-answer --yes  # and the holdout's, world by world
pnpm eval:i5 eval/results/<run>.json …               # the combined scorecard of the runs
```

A run of a suite takes the cases of that world and runs each `k` times (`suite.yaml`). Each world's run writes its raw
answers and its own scorecard to `eval/results/`, named by the day, the commit, the model and the settings, with
`-i5-<world>` or `-i5-holdout-<world>`. `pnpm eval:i5` reads them and writes the combined scorecard (`report.ts`):
pass rate, pass@k, and pass^k with Wilson 95% intervals and N, per feature, per situation, per cell, per layer, and the
cost, tokens, steps and latency.
