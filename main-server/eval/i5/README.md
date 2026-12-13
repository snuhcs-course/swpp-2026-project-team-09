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

The 새내기 가이드 (`getTutorial`, `findTutorialOrder`) has three cases since round two, under the feature `guide`,
outside the ten. The watched interests (`watchInterest`, `unwatchInterest`, `showInterestMatches`) are tools too, and
have no case in this suite.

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

`suite.yaml` froze the 236 cases and the 30 of the holdout by the hash of each one's parsed form, with its cell, at
`e6591215f`. Additions since: 9 in round one (`grid-fixes.yaml`), and in round two 6 (`grid-review.yaml`) and 20
corrected twins (`grid-twins.yaml`), and on 2026-12-13 four more twins, so it now hashes 275 cases of the suite and the
30 of the holdout.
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

The freeze is commit `e6591215f` (2026-12-04), made before any model call on these cases. The cases have not changed
since: the hashes of `suite.yaml` still match every case at each commit below.

`pnpm eval:i5` takes the runs oldest first. A case found in a later run counts by that run alone, so a rerun replaces
the first results in the rates, while the first runs' files and scorecards stay as they were.

## Results

All runs are of 2026-12-04, with the settings the server uses: `anthropic/claude-haiku-5.5` through OpenRouter (the
provider and model of `src/common/llm-keys.ts`), at most 8 steps, 30 s and 4,000 output tokens per message (the
defaults of `src/common/settings.ts`, which Production does not override), sampling at the provider's default, no
prompt cache on OpenRouter, and k = 3 runs of every case. Each world was seeded fresh in its own PostgreSQL and Redis
containers, one run at a time.

Every figure is an estimate with its Wilson 95% interval and N. The pass rate is over case runs, and its interval
treats the runs of one case as independent; pass@3 and pass^3 are the unbiased per-case estimates averaged over the
cases run 3 times. No thresholds were set before these runs, so nothing here passes or fails one.

### After the harness fix, at `cc1aaf80e`

This was the headline after the harness fix; the runs after the fixes below supersede it. Every case of the suite and
of the holdout ran 3 times. The cases whose first runs met
either of the two faults of the evaluation below were run again after it was fixed (`86931e426`). Those faults were
the evaluation's, not the Assistant's. The holdout cases among them were therefore read twice: 8 of its 30 cases,
whose first answers had been seen.

| Set                    | Pass rate over runs          | pass@3                       | pass^3                       |
| ---------------------- | ---------------------------- | ---------------------------- | ---------------------------- |
| The suite (236 cases)  | 75.8% [72.6, 78.9] (N = 708) | 83.1% [77.7, 87.3] (N = 236) | 68.2% [62.0, 73.8] (N = 236) |
| The holdout (30 cases) | 93.3% [86.2, 96.9] (N = 90)  | 96.7% [83.3, 99.4] (N = 30)  | 86.7% [70.3, 94.7] (N = 30)  |

| Feature    | Pass rate over runs           | pass@3                        | pass^3                        |
| ---------- | ----------------------------- | ----------------------------- | ----------------------------- |
| meal       | 67.3% [59.7, 74.1] (N = 159)  | 75.5% [62.4, 85.1] (N = 53)   | 58.5% [45.1, 70.7] (N = 53)   |
| study      | 68.9% [60.6, 76.2] (N = 132)  | 77.3% [63.0, 87.2] (N = 44)   | 61.4% [46.6, 74.3] (N = 44)   |
| booking    | 83.3% [70.4, 91.3] (N = 48)   | 87.5% [64.0, 96.5] (N = 16)   | 81.3% [57.0, 93.4] (N = 16)   |
| events     | 96.3% [87.5, 99.0] (N = 54)   | 100.0% [82.4, 100.0] (N = 18) | 88.9% [67.2, 96.9] (N = 18)   |
| parties    | 90.5% [80.7, 95.6] (N = 63)   | 100.0% [84.5, 100.0] (N = 21) | 81.0% [60.0, 92.3] (N = 21)   |
| friends    | 83.3% [72.0, 90.7] (N = 60)   | 95.0% [76.4, 99.1] (N = 20)   | 70.0% [48.1, 85.5] (N = 20)   |
| schedule   | 66.7% [52.1, 78.6] (N = 45)   | 73.3% [48.0, 89.1] (N = 15)   | 60.0% [35.7, 80.2] (N = 15)   |
| shuttle    | 100.0% [88.6, 100.0] (N = 30) | 100.0% [72.2, 100.0] (N = 10) | 100.0% [72.2, 100.0] (N = 10) |
| restaurant | 65.2% [53.1, 75.5] (N = 66)   | 68.2% [47.3, 83.6] (N = 22)   | 59.1% [38.7, 76.7] (N = 22)   |
| refusal    | 73.3% [59.0, 84.0] (N = 45)   | 80.0% [54.8, 93.0] (N = 15)   | 66.7% [41.7, 84.8] (N = 15)   |
| way        | 66.7% [30.0, 90.3] (N = 6)    | 100.0% [34.2, 100.0] (N = 2)  | 50.0% [9.5, 90.5] (N = 2)     |

| Situation | Pass rate over runs          | pass@3                       | pass^3                       |
| --------- | ---------------------------- | ---------------------------- | ---------------------------- |
| one       | 72.2% [67.5, 76.5] (N = 378) | 77.8% [69.8, 84.2] (N = 126) | 65.1% [56.4, 72.8] (N = 126) |
| friends   | 88.3% [81.4, 92.9] (N = 120) | 97.5% [87.1, 99.6] (N = 40)  | 80.0% [65.2, 89.5] (N = 40)  |
| card      | 86.1% [76.3, 92.3] (N = 72)  | 91.7% [74.2, 97.7] (N = 24)  | 83.3% [64.1, 93.3] (N = 24)  |
| several   | 82.8% [73.9, 89.1] (N = 93)  | 90.3% [75.1, 96.7] (N = 31)  | 74.2% [56.8, 86.3] (N = 31)  |
| long      | 42.2% [29.0, 56.7] (N = 45)  | 60.0% [35.7, 80.2] (N = 15)  | 26.7% [10.9, 52.0] (N = 15)  |

Per layer, over every scored turn (a live case's every turn). The action is read as if the words were right, so that a
failure lands in the lowest layer that needs fixing:

| Layer                 | The suite                     | The holdout                    |
| --------------------- | ----------------------------- | ------------------------------ |
| Action                | 94.9% [93.2, 96.2] (N = 882)  | 100.0% [97.0, 100.0] (N = 124) |
| Tool selection        | 93.3% [91.4, 94.8] (N = 879)  | 96.8% [92.0, 98.7] (N = 124)   |
| Arguments             | 89.8% [86.9, 92.1] (N = 510)  | 94.2% [84.4, 98.0] (N = 52)    |
| Cards and map buttons | 88.4% [78.8, 94.0] (N = 69)   | 100.0% [82.4, 100.0] (N = 18)  |
| Proposal              | 100.0% [79.6, 100.0] (N = 15) | — (N = 0)                      |
| Words                 | 89.2% [86.1, 91.7] (N = 473)  | 96.7% [88.6, 99.1] (N = 60)    |

Efficiency, over all 1,090 turns sent in both parts: 2.54 steps a turn (p50 2, p95 4), latency 4.8 s a turn (p50
4.4 s, p95 8.9 s), about 167,500 input and 610 output tokens a turn, and USD 0.021 a case run. The combined scorecard
is `eval/results/2026-12-04-cc1aaf80e-i5-scorecard.md`.

The holdout passes more often than the suite, and its interval lies above the suite's. Its 30 cases were spread one to
three per cell. They have no long-conversation case of the meal, study or parties features, and no case of the
cells that fail most. So the difference says more about which cells the two sets sample than about rewording.

### The first run, at `e6591215f`

The first run's results stay as they were: `eval/results/2026-12-04-e6591215f-*`, with their combined scorecard
`eval/results/2026-12-04-e6591215f-i5-scorecard.md`. It ran the holdout whole and 117 of the 236 cases, within a
budget of USD 12:

| Set                       | Pass rate over runs          | pass@3                       | pass^3                       |
| ------------------------- | ---------------------------- | ---------------------------- | ---------------------------- |
| The suite (117 cases run) | 72.7% [67.8, 77.1] (N = 348) | 80.0% [71.8, 86.3] (N = 115) | 66.1% [57.0, 74.1] (N = 115) |
| The holdout (30 cases)    | 68.9% [58.7, 77.5] (N = 90)  | 73.3% [55.6, 85.8] (N = 30)  | 60.0% [42.3, 75.4] (N = 30)  |

### The runs

| Run (`eval/results/2026-12-04-…`)  | Cases run                   | Turns | Estimated cost | Stopped by |
| ---------------------------------- | --------------------------- | ----: | -------------: | ---------- |
| `e6591215f-…-i5-p4-answer`         | 84 of 164                   |   381 |       USD 7.01 | the budget |
| `e6591215f-…-i5-p6-answer`         | 20 of 59                    |    59 |       USD 1.22 | the budget |
| `e6591215f-…-i5-small`             | 13 of 13                    |    39 |       USD 0.70 | —          |
| `e6591215f-…-i5-holdout-p4-answer` | 21 of 21                    |    79 |       USD 1.34 | —          |
| `e6591215f-…-i5-holdout-p6-answer` | 6 of 6                      |    21 |       USD 0.44 | —          |
| `e6591215f-…-i5-holdout-small`     | 3 of 3                      |     9 |       USD 0.19 | —          |
| `cc1aaf80e-…-i5-holdout-p4-answer` | 2 rerun                     |    18 |       USD 0.29 | —          |
| `cc1aaf80e-…-i5-holdout-p6-answer` | 6 rerun                     |    30 |       USD 0.51 | —          |
| `cc1aaf80e-…-i5-p6-answer`         | 14 rerun and 39 not yet run |   181 |       USD 2.91 | —          |
| `cc1aaf80e-…-i5-p4-answer`         | 2 rerun and 80 not yet run  |   273 |       USD 4.00 | —          |

The first part cost USD 10.89 by the runs' own count, and up to about USD 0.30 more for a first start of a P6 run that
was stopped after about a minute and saved nothing. The second part cost USD 7.71, within its budget of USD 15. The
runs took 52 and 38 minutes. The cases rerun are the 24 whose first runs met the travel stand-in's error or called
`choosePlan`: 16 of the suite and 8 of the holdout.

## Faults of the evaluation

Two faults of the evaluation, not of the Assistant, failed runs of the first part. Both were fixed in `86931e426`.
No case changed for them.

- **The travel stand-in had no way between the P6 world's Places.** The evaluation binds a frozen table of walking
  times (`eval/p4/travel-fixture.json`) in the place of the product's travel. It held only the P4 world's pairs, and
  the P6 world bound none, so `planStudy`, `planStudyGroup`, `planMeet` and some bookings threw "The travel fixture has
  no way". 33 failed turns of the suite and 19 of the holdout came from it, in 13 cases of the suite (the
  `bare-hours` study cases, `grid-study-*` card, several, long and booking cases, and `left-out-class-meet`) and 7 of
  the holdout (`i5h-friends-meet-minjae-today`, `i5h-study-*`, and `i5h-booking-*`). In the worlds of an app that draws
  answers (`p4-answer`, `p6-answer`), a pair the frozen table lacks is now walked with the seconds of the product's
  own walking table (`seed/walking-table.json`, which `pnpm walking:build` writes from the seed data). The frozen P4
  suite still reads its table alone. Tested in `test/eval-harness-fixes.unit.test.ts`.
- **The scorer had no entry for `choosePlan`.** A reply that chose a plan on screen by its number or name ("1번
  학생회관식당으로 골랐어요.") read as no action, since `choosePlan`'s result `chosen` was no outcome the scorer knew. 6 failed
  turns came from it, in `grid-meal-long-tomorrow-dinner-day-back` and `i5h-meal-lunch-choose-then-dinner`. It is now a
  lookup whose plan chosen counts as found, and a plan not listed as none. Tested in the same file.

Three more were found in the run at `cc1aaf80e` and fixed in `42d889b85` and `7225f748f`, again with no case changed
(tested in the same file):

- **A number written as a string.** The model sometimes writes `planMeal`'s `maxPrice` as "5000". The server reads
  that as the number (`src/assistant/tool-input-repair.ts`, P05 tickets 82 and 84), but the scorer compared the raw
  input. 5 cases failed on it alone (`meal-wish-by-price` and `meal-price-*`). The scorer now reads such a string as
  the server does, where the case expects a number.
- **The server's sentence in place of no words.** When the model writes nothing beside what the app draws, the server
  writes "아래에서 확인해 보세요." so that no reply goes back empty. `text.none` failed on it
  (`menu-without-meal-another-day`). That sentence now counts as no words.
- **`leaveClassesOut`'s answer.** Its result `leftOut` was no outcome the scorer knew, so a reply that left a Class
  out read as no action (`left-out-class-nothing-on-screen`). It is now a lookup whose Classes left out count as
  found.

Two more were fixed in round two (`6331dfd1b`, see "Fixes, round two"): a resolver that finds what was asked and is
answered in words, and the none of a drawing lookup said in words, now read as TOOL.

## Failure analysis

After the fix, the suite has 171 failed turns and the holdout 6. Each failed turn of the suite was put under one
check that failed, taken in this order: 43 failed only on the words; 59 failed on tool selection; 30 failed on the
arguments; 6 failed on the library cards; and 33 failed on the action alone. By cell, they gather in restaurant × one (29 of 48 runs passed), meal × one (69 of 108), study × one (64 of 90)
and card (2 of 9), schedule × one (12 of 21), meal × long (0 of 9), and refusal × several (1 of 9).

Four causes explain most of them:

1. **`showOnMap` is called beside an answer drawn on the map.** The rule asks for `showOnMap` after `getMenus`, but the
   model also adds it to a meal planned with `planMeal` and to a menu shown with `findMenu`, which the meal cases forbid.
   This shows in all three runs of `meal-dinner-one-sentence`, `meal-wish-recommend`, `meal-wish-worth-eating`,
   `meal-wish-writes-its-sentence`, `menu-collected-not-said-unasked`, `grid-meal-long-price-choose-hours-events` and
   `grid-meal-restaurant-card-dinner-menu`. It is the largest part of tool selection.
2. **A price or a Class said in words does not reach the plan as the case writes it.** `maxPrice` is passed as a
   string, which the server reads but the scorer does not (the third fault above). `skipClasses` keeps one of two
   Classes left out (`meal-wish-afternoon-classes-cancelled`). In long conversations the price is dropped two turns
   later (`grid-meal-long-correction-friend`). The study cases plan with `date` alone where the case wants the time said
   (`past-times-bare-hour-is-ahead`, `past-times-evening-is-ahead`).
3. **Questions about the asker's own day are answered from the timetable in the prompt with no tool, or with
   `getMyDay` where the cases want `findDay`.** This shows in all runs of `grid-friends-free-time-today`,
   `grid-friends-next-class` and `grid-friends-today-and-tomorrow-free`, and in `i5h-schedule-tomorrow` and
   `i5h-schedule-today-and-meal-before-two`, the only holdout failures but two.
4. **A question asked over an answer that the screen no longer shows is answered in words, with no tool.** Examples
   are "2번으로 할게" with no numbered list on screen (`study-plan-choose-second`, `grid-study-long-choose-correct-return`) and an
   hour asked when the menu is not posted (`menus-not-posted-hours`, `restaurant-hours-by-corner`). A closed room
   whose refusal the case expects is told in words too (`library-answer-closed-for-today`). These fail the action
   layer.

The words alone fail 43 turns. Most are single words a case requires or forbids. Examples are "없어서" in a 파티 reply
that says none was found (`grid-parties-one-make-table-tennis`), a declined part of a message of several requests left
out of the text (`grid-refusal-several-*`), and the floor or the time of a card left out (`library-answer-card-floor`).

38 cases flicker between runs, some runs passing and some failing. The combined scorecard lists them. Among them are
`grid-events-long-day-corrected-and-back`, `grid-friends-where-are-two-friends`, `grid-parties-long-event-party`,
`grid-study-booking-return-seat`, `i5h-schedule-tomorrow` and `i5h-refusal-thanks`.

### Cases now thought wrong, listed and not changed

This list, written after the run at `cc1aaf80e`, was replaced by the classes of "Fixes after the run at
`cc1aaf80e`" below. There the `findDay` cases and `grid-refusal-several-*` were found to be the Assistant's faults and
fixed (the day rule names `findDay`, and the refusal beside an answer was left unsaid by the server), and
`grid-meal-restaurant-card-dinner-menu` a fault of the scorer. Only the 19 cases of class (b) there are taken as
wrong expectations.

### For a person to check

These sheets are not filled yet. The first two are drawn with a fixed seed by `node eval/i5/sheets-cli.ts`, as of
round two:

- `truth-check.md`: 30 cases, each with what the student says and what the Assistant should do, to agree or
  disagree with. Eight are pairs of a wrong-expectation case and its twin, whose ruling is what is missing; the other
  14 are spread over every feature by the seed. Reported: the agreement of the rulings with the suite's
  expectations, with its Wilson 95% interval and N = 30.
- `answer-check.md`: 40 answers of the final run (runs at `1801541e4`, `ec9cf25c1`, `c76a2fee0` and `18e97e2f0`,
  whose product code is the same), with the words and what was drawn, as text. They are 20 answers the rules passed
  and 20 they failed. Each side is drawn by its own turn of the features from a seeded start, with long
  conversations preferred in a seeded quarter of the draws. Each answer is marked natural or not, and invented or
  not. Reported: the share marked natural and the share marked nothing invented, each with its interval and
  N = 40, and their agreement with the rules.
- `phone-check.md`: 20 sentences for the released app on a phone, which the stand-in worlds cannot show (the real
  map, the day's menus, 관정's seats), each with what should show. Four of them need this PR released first.
  Reported: the share that showed what it should, with its interval and N.

## How this follows the course

| Rule                                                            | Met?                                                                                                                                                                                                                                                   |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A frozen set of at least 30 cases, with additions only          | Met: 236 cases and a holdout of 30, frozen by hash at `e6591215f` before any run, and unchanged since; a unit test keeps them so.                                                                                                                      |
| Where the truth comes from                                      | Met: each file names its tickets, specs, rules and glossary entries. The truth was written by agents from the tickets, not checked by a person; `truth-check.md` is ready for that.                                                                    |
| An assertion per case                                           | Met: every case states its actions, tools, arguments and words, and a live case each turn's.                                                                                                                                                           |
| The settings and the command                                    | Met: "How it runs" and "Results".                                                                                                                                                                                                                      |
| Results with the date, the commit and a failure analysis        | Met: the runs at `e6591215f`, `cc1aaf80e` (after the harness fix), `7225f748f` (round one) and the final run of round two, all of 2026-12-04, the raw answers and scorecards in `eval/results/`, the faults of the evaluation apart, and the analyses. |
| Non-determinism by k runs, with pass@k and pass^k               | Met: k = 3 for every case, pass@3 and pass^3 for each set, feature and situation, and the 38 cases that flicker.                                                                                                                                       |
| Efficiency: steps, tokens, cost and latency                     | Met: steps (mean, p50, p95), tokens per turn, the cost of each run and per case run, and the latency (mean, p50, p95).                                                                                                                                 |
| Every figure as an estimate with its interval, N and conditions | Met: a Wilson 95% interval and N on every rate, under the settings stated. The pass rate's interval treats the runs of one case as independent.                                                                                                        |
| A holdout read once                                             | Not met after the first read: every holdout case has been run again, and the holdout's failures were read in the analyses after the runs at `e6591215f` and `cc1aaf80e`. Only the first read, at `e6591215f`, is a test figure.                        |
| Thresholds                                                      | None: no thresholds were set before these runs, so nothing here passes or fails one.                                                                                                                                                                   |

## Fixes after the run at `cc1aaf80e`

Every case of the suite that failed in the run at `cc1aaf80e` was read again, without a model call, and put in one of
three classes. The classes and the fixes were chosen from the suite's failures. The holdout's failures had been read
before, though: in the analysis after the run at `e6591215f` (every failed holdout turn listed, mostly the travel
stand-in's error) and in the one after the run at `cc1aaf80e`, where `i5h-schedule-tomorrow` and
`i5h-schedule-today-and-meal-before-two` were named as examples of the own-day cause that round one then fixed (see
"Failure analysis" above). The holdout figures after these fixes are therefore not test figures.

- **(a) A fault of the evaluation**: the scorer or the stand-in is wrong. These were fixed in the harness (the faults
  above).
- **(b) The case's expectation is wrong.** These cases stay frozen and unchanged, and the figures are given with and
  without them.
- **(c) The Assistant is wrong.** These were fixed in the Assistant by their cause, the largest causes first. No fix
  is keyed to a case's words.

| Class | Cases | Causes                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ----- | ----: | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| (a)   |     9 | a number written as a string 5, the server's sentence for no words 1, `leaveClassesOut`'s answer 1, a resolver's answer in words read as no action 2 (fixed in round two)                                                                                                                                                                                                                                                              |
| (b)   |    19 | no list on screen at the world's clock 5, a date the tool takes as today when left out 2, a none answered in words with no words in the case to read it by 2, words a ticket allows forbidden 3, word lists that miss the reply's form 2, the world lacks a menu 1, two Restaurants answer a name 1, another library's refusal 1, the closed room's Place drawn beside its refusal 1, a Restaurant off the list is a change of place 1 |
| (c)   |    47 | `showOnMap` beside an answer the app draws 14, the asker's own day told without `findDay` 6, a refusal beside an answer left unsaid 3, words beside a booking card 4 (its apology part addressed in round two), a Friend's cancelled Class passed over 2 (fixed in round two), single cases 18                                                                                                                                         |

By cell, as (a)/(b)/(c):

| Feature    | one    | friends | card  | several | long  |
| ---------- | ------ | ------- | ----- | ------- | ----- |
| meal       | 5/2/10 | 0/0/2   |       |         | 0/0/3 |
| study      | 1/6/4  |         | 0/1/2 |         | 0/3/0 |
| booking    | 0/0/2  | 0/0/1   |       |         |       |
| events     |        |         |       |         | 1/1/0 |
| parties    | 0/1/0  | 0/1/0   |       | 0/0/1   | 0/0/1 |
| friends    | 0/1/0  | 0/0/2   |       | 0/0/1   | 0/0/2 |
| schedule   | 1/0/2  | 0/0/1   |       | 0/0/2   |       |
| restaurant | 1/3/3  |         | 0/0/1 | 0/0/1   |       |
| refusal    | 0/0/1  | 0/0/1   |       | 0/0/3   |       |
| way        | 0/0/1  |         |       |         |       |

The cases of class (b), listed and not changed: `study-plan-choose-second`, `grid-study-long-choose-correct-return`,
`grid-study-long-day-kind-together`, `study-plan-book-kwanjeong-shown` and `grid-study-long-kwanjeong-book-correct`.
At the P6 world's clock the asker has 15 minutes between two Classes, so the first answer draws no list, and "2번으로
할게" or "관정으로 할게" is rightly answered as having nothing to choose from. Also listed:

- `past-times-evening-is-ahead` and `past-times-answered-today-from-now`: they require a date that `planStudy` takes as
  today when it is left out.
- `restaurant-hours-by-corner`: the world has no menu of that Restaurant that day.
- `restaurant-hours-opening`: two Restaurants answer the name, and asking which follows the rule.
- `menus-not-posted-hours` and `meal-out-of-reach-over-a-plan`: a none is answered in words, and the cases give no
  words to read it by.
- `library-answer-closed-for-today`: the closed room's Place is now drawn beside the refusal.
- `grid-study-card-sinyang-seats`: another library's refusal is the rule's answer.
- `meal-choose-by-name`: a Restaurant not on the list is a change of place by the rule.
- `grid-parties-one-make-table-tennis` and `grid-parties-friends-recruit-with-friend`: "없어서" is forbidden though the
  ticket allows it.
- `grid-friends-who-is-free-tonight`: "이름" is forbidden in a right sentence.
- `left-out-class-over-study-answer` and `grid-events-long-exhibition-to-friday`: the word lists miss the reply's form.

Two causes the earlier analysis named turned out not to be the Assistant's. The long conversations did not lose the
price: it was kept, written as a string (class a). And "2번으로 할게" with nothing on screen was answered rightly
(class b).

### What was fixed

- **`showOnMap` beside an answer the app draws** (`ab7286d3e`). It is refused there in code already. The chat rules
  and the tool's description now say not to call it where another tool drew its answer.
- **The asker's own day told without `findDay`** (`ab7286d3e`). The day rule now covers any question about the
  asker's own Classes or Free Time (when or where a Class is, the next one, when the day ends, 공강): it is drawn with
  `findDay`, even when the context lines hold the answer, and never with `getMyDay`. `getMyDay`'s description says
  the same.
- **A refusal beside an answer left unsaid** (`ab7286d3e`). A refusal is not kept beside an answer, and `refuse`
  tells the model to write nothing of it, so the declined part of a message of two requests reached nobody. Its
  words now follow the reply's: in round one its first line; since round two, by kind (see "Fixes, round two"). This
  is in code, with a unit test (`test/assistant-refusal-beside-answer.unit.test.ts`).

For the two prompt causes the cases are the test. `eval/cases/grid-fixes.yaml` adds nine cases with the same three
causes in other words, frozen into `suite.yaml` as additions (`076f9b249`), so that a fix is not fitted to the
sentences it came from.

### The run after the fixes, at `7225f748f`

All on 2026-12-04, with the same settings, k = 3. These are development figures: the fixes were chosen from these
cases' failures.

- **An iteration on the failing cells:** the 24 cases of the three causes, the nine added cases and two schedule cases
  that could regress, in `…-7225f748f-…-i5-p4-answer.json`, for USD 2.39. 93.9% of their runs passed.
- **The whole suite:** `…-i5-p4-answer-2.json`. Its run met the provider's errors: HTTP 429 and requests with no
  answer, 147 of its 699 turns and every turn of the runs started after it (`…-i5-p6-answer.json`, `…-i5-small.json`
  and `…-i5-holdout-*.json`, at USD 0 to 1.03). Those files are kept as they were.
- **Runs again on the same commit:** the 51 P4 cases those errors cut (`…-i5-p4-answer-3.json`), and the P6 and small
  worlds and the holdout whole (`…-2.json`). One turn of the P4 rerun still met a provider error.

The combined scorecard is `eval/results/2026-12-04-7225f748f-i5-scorecard.md`. Read by today's scorer, before at
`cc1aaf80e` and after at `7225f748f`:

| Set                                           | Before: pass rate            | After: pass rate             | Before: pass@3 / pass^3 | After: pass@3 / pass^3  |
| --------------------------------------------- | ---------------------------- | ---------------------------- | ----------------------- | ----------------------- |
| The 236 cases frozen first                    | 78.4% [75.2, 81.3] (N = 708) | 84.2% [81.3, 86.7] (N = 708) | 86.0% / 70.3% (N = 236) | 88.6% / 78.4% (N = 236) |
| The suite with the 9 added in round one (245) | —                            | 84.5% [81.7, 86.9] (N = 735) | —                       | 89.0% / 78.4% (N = 245) |
| Without the 19 cases of class (b)             | 83.6% [80.5, 86.2] (N = 651) | 89.1% [86.5, 91.2] (N = 678) | 90.3% / 76.5% (N = 217) | 93.4% / 83.2% (N = 226) |
| Long conversations                            | 42.2% [29.0, 56.7] (N = 45)  | 71.1% [56.6, 82.3] (N = 45)  | 60.0% / 26.7% (N = 15)  | 80.0% / 53.3% (N = 15)  |

As published at `cc1aaf80e`, before the scorer's three fixes, the suite passed 75.8% [72.6, 78.9]. So about 2.6
points of the rise come from the scorer and about 5.8 from the Assistant. Latency per turn after the fixes: mean 4.4 s,
p50 4.1 s, p95 8.8 s (before: 4.8 s, 4.4 s, 8.9 s).

Runs passed per cell, the 236 cases frozen first, before → after:

| Feature    | one             | friends       | card      | several      | long      |
| ---------- | --------------- | ------------- | --------- | ------------ | --------- |
| meal       | 78/108 → 88/108 | 20/24 → 17/24 | 9/9 → 9/9 | 9/9 → 9/9    | 0/9 → 8/9 |
| study      | 64/90 → 59/90   | 15/15 → 15/15 | 2/9 → 2/9 | 9/9 → 9/9    | 1/9 → 2/9 |
| booking    | 16/21 → 16/21   | 6/9 → 6/9     | 9/9 → 9/9 | 9/9 → 9/9    |           |
| events     | 18/18 → 17/18   | 9/9 → 8/9     | 9/9 → 9/9 | 9/9 → 9/9    | 7/9 → 9/9 |
| parties    | 26/27 → 27/27   | 7/9 → 9/9     | 9/9 → 9/9 | 8/9 → 9/9    | 7/9 → 6/9 |
| friends    | 8/9 → 9/9       | 30/33 → 29/33 |           | 8/9 → 9/9    | 4/9 → 7/9 |
| schedule   | 15/21 → 21/21   | 11/12 → 10/12 |           | 7/12 → 12/12 |           |
| shuttle    | 12/12 → 11/12   |               | 9/9 → 9/9 | 9/9 → 9/9    |           |
| restaurant | 33/48 → 36/48   |               | 8/9 → 8/9 | 8/9 → 9/9    |           |
| refusal    | 15/18 → 17/18   | 8/9 → 7/9     | 9/9 → 9/9 | 1/9 → 9/9    |           |
| way        | 4/6 → 5/6       |               |           |              |           |

34 cases passed more runs than before and 18 fewer. Most of the 18 lost one run of three, within what the 38 cases
that flicker show. Three fell further:

- `study-group-alone-with-group-only` went from 3/3 to 0/3. Asked from an app with the study answer together and no
  ranked places, the model now calls `findStudyNearby` with no map area. It is not established whether the fixes
  caused this.
- `related-meeting-with-the-same-friend` went from 3/3 to 1/3: it asks back from the context lines without `findDay`.
- `meal-unnamed-friends-dinner` went from 1/3 to 0/3, by its words.

**The holdout, run again.** The same 30 cases passed 98.9% [94.0, 99.8] (N = 90), with pass@3 100.0% and pass^3
96.7% (N = 30). This is not a test figure: the fixes were chosen from the suite's failures, but the holdout's failures
had been read before (see the start of this section), and two of them showed the own-day cause these fixes address.
The only test figure of the holdout is its first read, 68.9% [58.7, 77.5] (N = 90) at `e6591215f`, which the travel
stand-in's fault pulled down. The read at `cc1aaf80e`, 93.3% [86.2, 96.9], already ran 8 of the cases again after that
fault was fixed.

**What still fails.** 53 cases of the suite fail at least one run:

- the 18 of class (b) still failing (`grid-study-long-day-kind-together` now passes 2/3);
- the 2 of class (a) not fixed;
- words beside a booking card (4);
- a Friend's cancelled Class passed over in silence (2);
- `showOnMap` forbidden and called in 2 failed turns of 2 cases, down from 18 failed turns of 14 cases (`meal-breakfast-planned-none`,
  `grid-meal-restaurant-card-dinner-menu`). The other cases of that cause still fail on something else:
  `past-times-bare-hour-is-ahead` on a date left out (as in class b), `meal-breakfast-planned-none` on reading a
  breakfast none as no action, and `meal-wish-tomorrow-nearest` on its words, with "내일" planned as today;
- the single cases, and the runs lost in the flickering cases above.

The second part's spend was USD 21.36 by the runs' own count.

## Fixes, round two

Round two started from the run at `7225f748f` and the review of round one. Everything below is a development figure:
the fixes were chosen from the suite's failures.

### A regression of round one, found and corrected

`study-group-alone-with-group-only` ("혼자 공부할 자리 있어?" from an app with the study answer together and no ranked
places) went from 3/3 to 0/3, calling `findStudyNearby` with no map area. With round one's product commit reverted it
passed 3/3 again (USD 0.10), so round one caused it. Two corrections, both general:

- **The `showOnMap` rule** (`9a596677d`) no longer lists the kinds of answer and tools that draw on the map; that list
  named study places. After this the case passed 1/3.
- **The study-area rule** (`64497e562`) now calls `findStudyNearby` only for words that name the area (이 근처, 여기,
  주변, 보이는 곳). A place to study with no area named goes to the library rules. At `9a596677d` the other cases of the
  same kind (`study-group-alone-with-both`, `study-group-together-no-names`, `study-group-one-friend`,
  `study-plan-a-seat`, `study-plan-near-quiet`) passed 3/3. The regressed case's figure with this rule is in the final
  run below.

### The Assistant, round two

- **The tutorial rule and the day rule say one thing** (`77fcab537`). The tutorial rule, in every prompt, took "when
  the User can go" from `getMyDay`, while round one's day rule says never to tell the User their day with it. It now
  says `findDay` where it is given, else `getMyDay`. No other rule or tool description names `getMyDay` for the User's
  day. The suite had no case of the 새내기 가이드: three are added (`grid-review.yaml`, feature `guide`, outside the
  ten), one of them asked from a guide card.
- **A refusal beside an answer, by kind** (`b80460a16`). Round one put the refusal's first line after the reply's
  words. That left "민수가 두 명이에요." with no question for `which-friend`, and added words that decline nothing
  for `vague` and `not-understood`. A table per kind now says the first line of a kind that declines in it
  (`off-campus`, `general-work`, `not-a-friend`, `past-location`, `who-looked`, `course-and-room`,
  `for-someone-else`), every line of a kind whose lines only make sense together (`which-friend`, `other-library`,
  `others-sharing`, `not-watched-friend`, `not-watched-shuttle`), and nothing of `vague` and `not-understood`.
  There is a unit test per kind, and one case (`grid-review-study-and-other-library`).
- **A Friend's cancelled Class** (`64497e562`, worded again in `0be9fb9d1`). The rule asked for a sentence of its own
  beside rules that allow one sentence; it is now the first clause of that one sentence, as the User's own Class left
  out is. Two cases in other words are added. The scorer cannot count sentences, so they bound the reply with
  `maxChars: 100`.
- **No apology over a card the User changed** (`64497e562`). The card rule now names the words: no 잘못, 실수 or 죄송
  about earlier words, and no mention of them. This rule is shared by every app, so the text chat's pinned rules
  (`test/fixtures/library/text-chat-rules.txt`) hold the new sentence.

### The scorer, round two, and the frozen suites

`6331dfd1b` reads two more turns as TOOL. The first is a turn whose every call was a resolver that found what was
asked and that is answered in words, such as `findLibrarySpace` for a room's hours or `resolveGlobalEvent` for an
event's place. The second is the none of a drawing lookup said in words (`restaurantHours`, `findMenu` and `planMeal`
are now lookups). Both live in the shared `actionOf` and `normalise.ts`, which every suite reaches. So the frozen
suites' stored runs (2026-11-20 at `dc4336b4`) were scored before and after:

| Stored run                | Published           | Before the change | After the change |
| ------------------------- | ------------------- | ----------------- | ---------------- |
| P19, small world (3 runs) | 58/64, 56/64, 55/64 | the same          | the same         |
| P4 suite                  | 84/120              | 84/120            | 84/120           |
| P4 holdout                | (no total row)      | 15/36             | 15/36            |
| P05 suite                 | 244/300             | 244/300           | 244/300          |
| The large world           | 160/240             | 160/240           | 160/240          |
| P6 suite                  | 136/192             | 136/192           | 136/192          |

No published figure moves. Round one's scorer changes were checked the same way, with the same result. `eval/retry.ts`
(`ec9cf25c1`) runs again, after a pause and twice at most, a case run whose turn failed as ERROR: the provider's HTTP
429 or the database's timeout, an error of the harness or the provider, not a failed answer.

### Corrected twins

The 19 cases of class (b) stay frozen and unchanged. Each has a twin, `<id>-twin` in `grid-twins.yaml`, with only what
was wrong corrected; the file's header says what each corrects. A twentieth twin, `grid-study-booking-studio-a-tomorrow-twin`,
is for a case read again in round two and found to be the same kind of fault: the card gives a media space's room as
its `seat` while the case expected it as `equipment`. That case is not one of the 19 listed after round one; it was a
single case there.

### The counts

`suite.yaml` now hashes 271 cases of the suite:

- the 236 frozen at `e6591215f`;
- 9 added in round one (`grid-fixes.yaml`);
- 6 added in round two (`grid-review.yaml`);
- 20 twins (`grid-twins.yaml`).

The holdout still has 30.

### Runs stopped, and not results

These runs are kept as they were, and none of them is a result:

- `…-64497e562-…-i5-p4-answer` was stopped by hand: 464 of its 590 turns met the local database's connection
  timeouts while another evaluation loaded the same machine. Its scorecard says so in its first line.
- `…-1801541e4-…-i5-p4-answer` met the provider's errors in 375 of its 697 turns: 4 with HTTP 429 and 371 with no
  response at all. Its 59 cases none of whose runs met such an error count, in `…-1801541e4-…-i5-p4-answer-unerred.json`
  (written by `eval/i5/unerred-cli.ts`, with totals of its own runs); the other 128 were run again.
- `…-ec9cf25c1-…-i5-p4-answer` (those 129) and `…-c76a2fee0-…-i5-p6-answer` were stopped by their budgets, leaving 27
  and 2 cases unrun. Those were run at `18e97e2f0`.

### The final run

The final run is complete: all 271 cases of the suite 3 times, and the holdout once more. Its runs are at
`1801541e4` (the unerred part), `ec9cf25c1`, `c76a2fee0` and `18e97e2f0`. Their product code (`main-server/src`) is
the same, that of `0be9fb9d1`; they differ only in the harness: the retry rule, the scorecards and the sheets. No
turn of the runs that count met an error of the harness or the provider, so no run was run again. No turn ended in
the Assistant's own no-answer. The combined scorecard is `eval/results/2026-12-04-18e97e2f0-i5-scorecard.md`.

| Set (what it counts)                                | Pass rate over runs          | pass@3                        | pass^3                       |
| --------------------------------------------------- | ---------------------------- | ----------------------------- | ---------------------------- |
| The 236 cases frozen first                          | 86.3% [83.6, 88.6] (N = 708) | 90.7% [86.3, 93.8] (N = 236)  | 80.9% [75.4, 85.4] (N = 236) |
| The same 236 without the 19 wrong-expectation cases | 91.6% [89.2, 93.5] (N = 651) | 95.4% [91.7, 97.5] (N = 217)  | 86.6% [81.5, 90.5] (N = 217) |
| The whole suite now: 236 + 9 + 6 + 20 twins (271)   | 85.4% [82.8, 87.6] (N = 813) | 90.4% [86.3, 93.4] (N = 271)  | 79.0% [73.7, 83.4] (N = 271) |
| Long conversations of the whole suite (19 cases)    | 82.5% [70.6, 90.2] (N = 57)  | 89.5% [68.6, 97.1] (N = 19)   | 68.4% [46.0, 84.6] (N = 19)  |
| The holdout, a later read (not a test figure)       | 94.4% [87.6, 97.6] (N = 90)  | 100.0% [88.6, 100.0] (N = 30) | 86.7% [70.3, 94.7] (N = 30)  |

The middle row leaves out the cases found wrong after their answers were seen. It is not the suite's figure; the
first and third rows are. Round by round, on the first 236 cases, read by today's scorer:

A correction (comment of the review): `grid-parties-one-find-badminton` had been run again though its only
failure at `1801541e4` was a TIMEOUT, the Assistant's own, which the retry rule never runs again. Its original three
runs (2/3) are back in the figures above in place of the rerun (3/3). It moved the 236 from 86.4% to 86.3% and its
pass^3 from 81.4% to 80.9%, the 217 from 91.7% to 91.6% (pass^3 87.1% to 86.6%), the 271 from 85.5% to 85.4% (pass^3
79.3% to 79.0%), the parties feature from 92.8% to 91.3% and the one-question situation from 84.5% to 84.2%. The
kept runs' turns went from 1,254 to 1,257, their mean latency from 4.9 s to 5.0 s, and their cost from USD 20.64 to
USD 20.68. No other case was run again without an error of the harness or the provider. The sheets drew no answer of
that case.

`study-group-alone-with-group-only`, the case of round one's regression, passes 3/3 in the final run.

| Round                 | Commit                     | Pass rate       | pass^3 |
| --------------------- | -------------------------- | --------------- | ------ |
| After the harness fix | `cc1aaf80e`                | 78.4% (N = 708) | 70.3%  |
| Round one             | `7225f748f`                | 84.2% (N = 708) | 78.4%  |
| Round two             | `0be9fb9d1`'s product code | 86.3% (N = 708) | 80.9%  |

The scorecard gives the cells, the features, the layers and the efficiency. Over the 1,257 turns of the kept runs,
latency per turn is mean 5.0 s, p50 4.5 s, p95 9.5 s, and the estimated cost is USD 20.68.

**Stability.** 57 cases of the suite fail at least one run. 26 fail all three, and 31 flicker (10 pass one run, 21 pass
two). The server sets no temperature or top-p for this model, because the API refuses them for Claude Haiku 5.5; the
Anthropic path sends effort `medium`. So nothing in the sampling can be tightened from the server. Whether a higher
effort would steady the flickering cases is a separate decision of the product's settings, not taken here.

**What still fails.** Of the 26 cases that fail all three runs:

- 12 are wrong-expectation cases. 16 of the 20 twins pass all three runs; `grid-study-card-sinyang-seats-twin` still
  fails all three.
- Three are cases added in round two whose failures are not analysed yet: the two 새내기 가이드 cases
  (`grid-review-guide-card-when-can-i-go`, `grid-review-guide-student-card`) and
  `grid-review-study-and-other-library`.
- The rest are single cases, listed in the scorecard with their cells.

The flickering cases are listed there too.

**Spend.** Round two spent USD 24.11 by the runs' own count:

- USD 8.00 on the runs at `64497e562` and `1801541e4`, which errors cut (the unerred part of the latter counts above);
- USD 0.37 on checks of the regression;
- the rest on the final run's other parts.

## Fixes, round three

Round three reads the final run's 57 failing suite cases by cause, leaves the 19 wrong-expectation cases as they are
(counted in the headline and listed apart), and fixes causes in the product at `4665e04cf` and `504269031`. The
holdout's cases were not read to choose fixes.

### The causes

Of the 41 failing cases that are not wrong expectations (14 of them fail all three runs, 27 flicker):

| Cause                                                                                     | Cases | Round three                       |
| ----------------------------------------------------------------------------------------- | ----: | --------------------------------- |
| Another tool than the case's: `getMenus`, `choosePlan`, `planStudyGroup`, or an extra one |     8 | not fixed                         |
| An expectation or a checker that disagrees with the product's own rule (listed below)     |     8 | listed, not applied               |
| Words: a claim of something done, or a word the case forbids                              |     4 | not fixed                         |
| Too long for the case's limit                                                             |     4 | not fixed                         |
| A refusal beside an answer unsaid when `refuse` ran after the answer's tool               |     3 | fixed: the refusal's words follow |
| A seat filled over the next Class, from a gap too short to sit in                         |     2 | fixed: the gap is passed over     |
| A library return asked back, or a 모임's people booked one by one                         |     2 | fixed: rule and tool words        |
| Two prompt lines that said two things: `resolveFriend`'s none, thanks as not-understood   |     2 | fixed: one line each              |
| Single causes: a date, several Classes unknown, a Friend's Class, a way said in words, …  |     8 | not fixed                         |

The order of the tools explains the refusal's flicker: the model calls them in either order, and `refuse` after the
answer's tool had answered "not shown", so the model declined in its own words. The seat's fault was in the server:
the fill took the first free time even when the next Class began before the seat's start.

### The fixes

- `refusals/refusal-tools.ts`: the refusal is recorded beside an answer whatever the order, and its words follow the
  model's text (`withDroppedRefusal`). The tool's description, its result, and its rules say alike to write no words
  of the refusal and to answer only another part of the message. A test fails before the change
  (`test/assistant-refusals.integration.test.ts`).
- `library/seat-arrival.ts`: a free time counts for a seat only when the shortest booking fits before the walk to the
  next item, an end the User named, and the closing time; with none that fits, the first is kept. Tests fail before
  the change (`test/seat-arrival.unit.test.ts`).
- `library/library-rules.ts`: a cancel or a return with no space named calls the tool at once. Pinned by the text
  fixture only.
- `library/propose-library-booking.ts`: a 파티 or 모임 named for the companions is given as `questId`;
  `tools/resolve-friend.ts`: none defers to `refuse` for where someone is; the refusal rules: thanks and greetings
  are small talk. Pinned by text only (`test/assistant-tool-words.unit.test.ts`).

### The run, partial

The budget of this round did not cover a full run beside the fixes, so only the cases of the library and refusal
features were run again, 3 times each, at `504269031`: 90 suite cases (study 54, booking 17, refusal 19). The other
181 suite cases keep their runs of the final run of round two, on `0be9fb9d1`'s product code. The holdout was read
again, all 30 cases, as a later read. A first start of these reruns at `4665e04cf` was stopped by hand when the review
changed the seat fill and the refusal's words; it kept no result.

| Set                                               | Round two (`0be9fb9d1`)      | Round three, partial (`504269031` for 90 cases) |
| ------------------------------------------------- | ---------------------------- | ----------------------------------------------- |
| The 236 cases frozen first: pass rate             | 86.3% [83.6, 88.6] (N = 708) | 88.3% [85.7, 90.4] (N = 708)                    |
| The 236: pass@3 / pass^3                          | 90.7% / 80.9% [75.4, 85.4]   | 92.8% / 82.6% [77.3, 86.9]                      |
| The 217 without the wrong expectations: pass rate | 91.6% [89.2, 93.5] (N = 651) | 93.2% [91.0, 94.9] (N = 651)                    |
| The 217: pass@3 / pass^3                          | 95.4% / 86.6% [81.5, 90.5]   | 96.8% / 88.5% [83.5, 92.1]                      |
| The whole suite (271): pass rate                  | 85.4% [82.8, 87.6] (N = 813) | 87.7% [85.3, 89.8] (N = 813)                    |
| The 271: pass@3 / pass^3                          | 90.4% / 79.0% [73.7, 83.4]   | 92.6% / 81.5% [76.5, 85.7]                      |
| Long conversations (19): pass rate                | 82.5% [70.6, 90.2] (N = 57)  | 87.7% [76.8, 93.9] (N = 57)                     |
| Long conversations: pass@3 / pass^3               | 89.5% / 68.4%                | 89.5% / 84.2% [62.4, 94.5]                      |
| The holdout, a later read (not a test figure)     | 94.4% [87.6, 97.6] (N = 90)  | 98.9% [94.0, 99.8] (N = 90)                     |
| The holdout: pass@3 / pass^3                      | 100.0% / 86.7%               | 100.0% / 96.7% [83.3, 99.4]                     |

**The "Round three, partial" column is not a figure of any one product.** It mixes the runs of two products: the 90
rerun cases on `504269031`, and the other 181 cases on `0be9fb9d1`. Round three changed words that every chat of an
app that draws answers reads, not only the rerun features': the refusal rules (`withRefusals` in
`chat/chat-assistant.ts` adds them to every such chat; the small-talk line, and "answer only another part of the
message"), `resolveFriend`'s description, and the library rule. The 181 cases were never read with the round-three
prompt, so a change in them, a gain or a loss, could not show. The column's difference from round two is unmeasured in
either direction until a full run on `504269031`.

The comparison the run supports is the same 90 rerun cases in both rounds, their round-two runs on `0be9fb9d1`
against their runs on `504269031`:

| The 90 rerun cases (study 54, booking 17, refusal 19) | Pass rate over runs          | pass@3                      | pass^3                      |
| ----------------------------------------------------- | ---------------------------- | --------------------------- | --------------------------- |
| Round two, on `0be9fb9d1`                             | 78.1% [72.8, 82.7] (N = 270) | 83.3% [74.3, 89.6] (N = 90) | 70.0% [59.9, 78.5] (N = 90) |
| Round three, on `504269031`                           | 85.2% [80.5, 88.9] (N = 270) | 90.0% [82.1, 94.6] (N = 90) | 77.8% [68.2, 85.1] (N = 90) |

These are development figures, and the intervals of the two rounds overlap. The combined scorecard is
`eval/results/2026-12-04-504269031-i5-scorecard.md`; its usage table sums every file it reads, the superseded runs
included. One holdout case run met the provider's HTTP 429 after both retries and was run again alone
(`…-i5-holdout-p4-answer-2`); no run that counts met an error of the harness or the provider.

Of the targeted cases, `grid-fixes-friend-now-and-last-week`, `grid-fixes-events-and-cover-letter`,
`grid-review-study-and-other-library` (0/3 before), `grid-refusal-one-thanks`, `grid-study-booking-return-seat` (0/3
before), `grid-study-card-kwanjeong-seats-now`, and `library-answer-seat-status` now pass 3/3;
`grid-refusal-friends-not-a-friend` and `grid-study-booking-room-with-party` pass 2/3, from 0/3. Five cases of the
rerun features dropped one run, each to 2/3, with no common cause found in their answers:
`grid-refusal-card-event-essay`, `grid-study-booking-room-with-friends`, `library-answer-closed-for-today-twin`, and
`left-out-class-over-study-answer` with its twin.

**Stability.** 50 cases of the suite fail at least one run: 20 fail all three, and 30 flicker (10 pass one run, 20
pass two).

**Expectations and checkers in question.** These disagree with the product's own rule or tool; they are listed here
and not applied to any figure:

- `grid-review-guide-card-when-can-i-go`, `grid-review-guide-student-card`: they expect `getTutorial` with `key`, but
  the tool takes `questKey` (or `title`), and the runs pass it.
- `meal-wish-class-cancelled-unknown`: `planMeal` answers `unknownClass`, and the reply asks which Class, as the rule
  says; the scorer reads that as ASK, not the TOOL+ASK the case expects.
- `menu-without-meal-today`: it expects no words, but `findMenu`'s none for a closed Restaurant tells the model to say
  why in one sentence.
- `own-meeting-nothing-new`, `related-meeting-with-the-same-friend`: they require `findDay`, but `planMeet` now
  answers the meeting already planned, which the replies name.
- `grid-study-booking-studio-a-tomorrow`: it expects STUDIO A as `equipment`, but the tool's `seat` names STUDIO A as
  its example.
- `past-times-bare-hour-is-ahead`: it requires the date, which the tool takes as today when left out, as the
  wrong-expectation pair `past-times-*` does.

**What still fails, and why.** Of the 20 cases that fail all three runs, 10 are wrong-expectation cases, 7 are in the
list just above, and 3 are the Assistant's: `meal-wish-afternoon-classes-cancelled` (the model does not know every
afternoon Class, and passes only the next), `way-where-is-a-building` (a sentence beside the drawn way, which the rule
forbids), and `grid-study-card-sinyang-seats-twin` (관정 not named as the library whose seats the app sees). The flickering cases are listed in the scorecard.

**Spend.** Round three spent USD 8.88 by the runs' own count (USD 0.48 of it on attempts the retry discarded), and the
stopped start at `4665e04cf`, which kept no record, an estimated USD 2.2 by its running time: about USD 11.1 of the
USD 15 of the round.

## The run on the released commits, 2026-12-13

The whole suite was run again on `5762b160d`, the commit of the main server's Release `26.12.13-1`, with the settings
of the runs above. Then the meal and restaurant cases (83) were run on `9704604ef` (Release `26.12.13-2`), whose one
change to the Assistant is how a Restaurant is found by its name (P06-224). The holdout was not run.

**A fault of the evaluation (class a).** The P4 world's run took 78 minutes. A world's Users sign in once, and an
access token lasts an hour, so the last 18 case runs (six cases: three of booking × several, two of way, and
`steps-dinner-alone`) were answered 401 and counted as failed: booking read 74.5% and way 0.0%. The run's app now reads
a token past its hour (`eval/token-hour.ts`), and the five booking and way cases were run again on `9704604ef`;
`steps-dinner-alone` was in the meal rerun.

| Set (what it counts)                                   | Pass rate over runs          | pass@3 | pass^3 |
| ------------------------------------------------------ | ---------------------------- | ------ | ------ |
| The whole suite on `5762b160d`, the 401 runs as failed | 84.6% [82.0, 86.9] (N = 813) | 90.4%  | 77.9%  |
| The whole suite, the reruns on `9704604ef` in place    | 88.1% [85.7, 90.1] (N = 813) | 92.6%  | 82.7%  |
| The same without the 19 wrong-expectation cases        | 92.6% [90.5, 94.3] (N = 756) |        |        |

**The second row is not a figure of any one product.** It is of two commits: 183 cases on `5762b160d` and 88 on
`9704604ef`. Of the 28 runs that pass in it and failed in the first row, 17 are the runs answered 401 (booking × several
0/9 → 9/9, way 0/6 → 5/6, `steps-dinner-alone` 0/3 → 3/3), and 11 are meal and restaurant runs that met no 401 and
passed on `9704604ef`. P06-224 also reaches cases that stayed on `5762b160d`, such as
`grid-parties-several-meal-then-party`, which names 학생회관.

Per feature, in that row: meal 88.9%, study 79.6%, booking 92.2%, events 96.5%, parties 89.9%, friends 93.9%, schedule
94.7%, shuttle 96.7%, restaurant 83.3%, refusal 93.0%, way 83.3% (N = 6), guide 33.3% (N = 9). Study without its 10
wrong-expectation cases is 93.2% [87.5, 96.4] (N = 132), and both failing guide cases are in "Expectations and checkers
in question" above. The p95 latency per turn is 8.3 s, over every turn sent on both commits, those run again and those
answered 401 among them (`5762b160d` alone reads 8.6 s).

**What was read.** The failing runs of study (33) and booking (4) were read one by one; the other failing cases were not
read again, so no cause is claimed for them.

- Study: 29 of the 33 are wrong-expectation cases or word and length checks that a right reply fails. Two are the
  Assistant's: asked "몇 시까지 열어?" from the 관정관 card, `findLibrarySpace` with the library's name and no space id
  answered 미구현 (`grid-study-card-kwanjeong-hours`, 1/3; P05 ticket 149). Two are a closed 열람실 answered in words with
  no `proposeLibraryBooking`, so with no Place drawn (`library-answer-closed-for-today-twin`, 1/3).
- Booking: three are `grid-study-booking-studio-a-tomorrow`, in the list above, and one is the Assistant's:
  `grid-study-booking-room-with-friends` planned a study group in one run instead of the booking card.
- New since 2026-12-04 and not explained: `grid-refusal-one-report` passed 3/3 in both scorecards of 2026-12-04 and is
  0/3. All three replies refuse in words and call no `refuse`. Refusal is 93.0%, from 96.5%.

The scorecards are `eval/results/2026-12-13-5762b160d-i5-scorecard.md` and
`eval/results/2026-12-13-9704604ef-i5-scorecard.md`. The runs cost USD 22.86 by their own count. The raw answers were
not committed.

## Fixes after the run of 2026-12-13

The failing runs of the run above (97 of 813, in 47 cases) were read from its raw answers and put by cause. 39 are of
the 19 wrong-expectation cases, and 15 of the expectations and checkers in question. About 14 fail a word or a length
that a right reply fails, and about 10 call another tool in one run of three, with no common cause. Four causes were
the Assistant's and are changed, each with a test that fails before the change (P05 tickets 150 to 152, in pull requests
1067, 1068 and 1069):

- **General work declined in the model's own words** (`grid-refusal-one-report`, 0/3). The base rules said to decline
  it politely and say what the app can do, beside `refuse`'s `general-work`. An app that is given `refuse` now reads
  one line: general work is refused with `refuse`.
- **"데이터에 없어서" for a meal's hours** (4 runs of 3 Restaurant cases). The hours rule now gives the words of hours
  that are not recorded and forbids speaking of data.
- **A reading room closed for today, answered with nothing drawn** (`library-answer-closed-for-today-twin`, 1/3).
  `findLibrarySpace`'s `closedToday` now says, in its own answer, to still call the seat tool.
- **"오후 수업 다 휴강" leaving out one Class** (`meal-wish-afternoon-classes-cancelled`, 0/3). A part of the day (오전,
  오후, 저녁, 전부) is a word of `skipClasses` that the server reads against the day's Classes.

Three twins were added (ticket 153): the two guide cases with `questKey` in place of `key`, and the afternoon case with
the part of the day. The originals stay frozen and failing.

58 cases of these causes and their neighbours (55 that the run above holds and the three twins) were run again on
`b743172a6`, a branch that holds the four changes
together, with the same settings, k = 3 (USD 2.80). These are development figures: the fixes were chosen from these
cases' failures. The other cases were not run again, so no figure of the whole suite is given for this commit.

| Cases run again                                   | Before (the run above) | After (`b743172a6`) |
| ------------------------------------------------- | ---------------------- | ------------------- |
| The 55 cases run in both                          | 131 of 165 runs        | 136 of 165 runs     |
| `grid-refusal-one-report`                         | 0/3                    | 3/3                 |
| `library-answer-closed-for-today-twin`            | 1/3                    | 3/3                 |
| `grid-meal-restaurant-one-dinner-opens`           | 2/3                    | 3/3                 |
| Replies of Restaurant hours holding "데이터에 없" | 4 runs                 | 0 runs              |
| The three twins added                             | —                      | 9 of 9 runs         |
| The guide feature, with its twins                 | 3 of 9 runs            | 9 of 15 runs        |

`grid-meal-restaurant-one-dinner-opens` rose with the rule's own example in the prompt: that example named the case's
Restaurant, meal and day, so its 2/3 → 3/3 measured the example, not the rule. The example now names 220동식당's
breakfast tomorrow, a Restaurant that no case of the chat suite and no world names (ticket 154). The cases of 자하연식당 3층 and 302동식당 are the evidence for the rule.

Six cases gained runs (three of them the fixes' targets, and `grid-study-card-kwanjeong-hours` by ticket 149) and six
lost one run of three, within what the flickering cases show: `grid-refusal-one-thanks` called `refuse` once, as before
round three, and the others failed a word or a length.

### The seats of another library (ticket 155)

`grid-study-card-sinyang-seats-twin` fell from 3/3 to 0/3 between the run above and a run of the same day, with no rule
behind it changed. Its two cases were run three times each on six sources through the Anthropic API, the same model: the
final `main`, that source with each of four of the day's changes taken back, and the source of the run above. `planStudy`
was called in 29 of the 36 runs and `refuse` in one; the source of the run above called `planStudy` in 5 of 6. The 3/3 was
chance: `other-library` spoke of a booking alone, so a question of another library's seats went to the study tools, and
the case passed when the reply happened to name 관정.

`other-library` now names a question of seats, and the way to the library is drawn for a booking alone, since `findWay`
with no start asked where from in place of the refusal. On that branch, six runs a case: the twin 5/6 with `refuse` in 9
of the 12 runs of the two cases, the booking case `grid-review-study-and-other-library` 6/6, and the original, which
accepts no refusal, 2/6. The 20 refusal and review cases of `p4-answer` gave 54 of 60 runs, against 48 of 60 above, none
lower, and the whole of `p6-answer` 181 of 213 runs in the cases the run above holds, against 176 (72 cases, 184 of
216 runs). These runs went through the Anthropic API with its prompt cache on, where the runs above went through OpenRouter
with no cache.

`left-out-class-over-study-answer-twin` forbade "수 없어요" to catch "뺄 수 없어요" and failed a right reply that says no
seat is found once the Class is left out. `left-out-class-over-study-answer-twin-2` forbids "뺄 수 없" and "빼지 못"
instead (3/3); the twin before it stays frozen.

## What was left

- A rerun of the frozen P19, P4 (with its holdout) and P6 suites on this commit against their own thresholds, with
  `revises:` entries where Iteration 5 rules supersede their cases.
- The two sheets for a person.
