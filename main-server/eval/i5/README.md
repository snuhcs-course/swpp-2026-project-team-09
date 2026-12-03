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

The freeze is commit `e6591215f` (2026-12-04), made before any model call on these cases. Every run below is of that
commit.

## The run of 2026-12-04

Settings, as the server uses them: `anthropic/claude-haiku-5.5` through OpenRouter (the provider and model of
`src/common/llm-keys.ts`), at most 8 steps, 30 s and 4,000 output tokens per message (the defaults of
`src/common/settings.ts`, which Production does not override), sampling at the provider's default, no prompt cache on
OpenRouter, and k = 3 runs of every case. Each world was seeded fresh in its own PostgreSQL and Redis containers, one
run at a time.

The budget was USD 12. A turn took about 182,000 input tokens (the rules and tools of every feature, sent uncached),
about USD 0.019, so the whole suite at k = 3 (about 1,100 turns) would have cost about USD 21. The run kept to the
budget by giving it out world by world, and two runs stopped where their share ran out:

| Run (`eval/results/2026-12-04-e6591215f-…`) | Cases run | Turns | Estimated cost | Stopped by |
| ------------------------------------------- | --------: | ----: | -------------: | ---------- |
| `…-i5-p4-answer`                            | 84 of 164 |   381 |       USD 7.01 | the budget |
| `…-i5-p6-answer`                            |  20 of 59 |    59 |       USD 1.22 | the budget |
| `…-i5-small`                                |  13 of 13 |    39 |       USD 0.70 | —          |
| `…-i5-holdout-p4-answer`                    |  21 of 21 |    79 |       USD 1.34 | —          |
| `…-i5-holdout-p6-answer`                    |    6 of 6 |    21 |       USD 0.44 | —          |
| `…-i5-holdout-small`                        |    3 of 3 |     9 |       USD 0.19 | —          |

That is USD 10.89 by the runs' own count, and up to about USD 0.30 more for a first start of the P6 run that was stopped
after about a minute, to give the holdout its share first, and saved nothing. The runs took 52 minutes in all.

So the holdout ran whole, and the suite ran for 117 of its 236 cases: the new cases of the grid but the last three of
`grid-study.yaml`, and of the 128 older cases those that sort first in their world's files: the three of the small
world, the seven of `bare-hours`, `earlier-replies` and the first of `left-out-classes`. The 119 cases not run are
listed in the combined scorecard. No figure below covers them: the meal, restaurant, study and booking rows stand
mostly on the new cases.

The raw answers of each run are the `.json` files, each with its own scorecard (`.md`) beside it; the combined
scorecard is `eval/results/2026-12-04-e6591215f-i5-scorecard.md` (`pnpm eval:i5` over the six files).

### Results

Every figure is an estimate with its Wilson 95% interval and N, under the settings above. The pass rate is over case
runs; pass@3 and pass^3 are over the cases run 3 times.

| Set                       | Pass rate over runs          | pass@3                       | pass^3                       |
| ------------------------- | ---------------------------- | ---------------------------- | ---------------------------- |
| The suite (117 cases run) | 72.7% [67.8, 77.1] (N = 348) | 80.0% [71.8, 86.3] (N = 115) | 66.1% [57.0, 74.1] (N = 115) |
| The holdout (30 cases)    | 68.9% [58.7, 77.5] (N = 90)  | 73.3% [55.6, 85.8] (N = 30)  | 60.0% [42.3, 75.4] (N = 30)  |

Per feature and per situation (the suite):

| Feature    | Pass rate over runs           | pass@3                        | pass^3                        |
| ---------- | ----------------------------- | ----------------------------- | ----------------------------- |
| meal       | 72.7% [55.8, 84.9] (N = 33)   | 72.7% [43.4, 90.3] (N = 11)   | 72.7% [43.4, 90.3] (N = 11)   |
| study      | 23.8% [13.5, 38.5] (N = 42)   | 28.6% [11.7, 54.6] (N = 14)   | 21.4% [7.6, 47.6] (N = 14)    |
| booking    | 41.2% [21.6, 64.0] (N = 17)   | 60.0% [23.1, 88.2] (N = 5)    | 40.0% [11.8, 76.9] (N = 5)    |
| events     | 95.8% [86.0, 98.8] (N = 48)   | 100.0% [80.6, 100.0] (N = 16) | 87.5% [64.0, 96.5] (N = 16)   |
| parties    | 87.5% [75.3, 94.1] (N = 48)   | 100.0% [80.6, 100.0] (N = 16) | 75.0% [50.5, 89.8] (N = 16)   |
| friends    | 76.5% [60.0, 87.6] (N = 34)   | 90.9% [62.3, 98.4] (N = 11)   | 63.6% [35.4, 84.8] (N = 11)   |
| schedule   | 50.0% [31.4, 68.6] (N = 24)   | 62.5% [30.6, 86.3] (N = 8)    | 37.5% [13.7, 69.4] (N = 8)    |
| shuttle    | 100.0% [88.6, 100.0] (N = 30) | 100.0% [72.2, 100.0] (N = 10) | 100.0% [72.2, 100.0] (N = 10) |
| restaurant | 85.2% [67.5, 94.1] (N = 27)   | 88.9% [56.5, 98.0] (N = 9)    | 77.8% [45.3, 93.7] (N = 9)    |
| refusal    | 73.3% [59.0, 84.0] (N = 45)   | 80.0% [54.8, 93.0] (N = 15)   | 66.7% [41.7, 84.8] (N = 15)   |

| Situation | Pass rate over runs          | pass@3                      | pass^3                      |
| --------- | ---------------------------- | --------------------------- | --------------------------- |
| one       | 73.3% [64.2, 80.9] (N = 105) | 77.1% [61.0, 87.9] (N = 35) | 68.6% [52.0, 81.4] (N = 35) |
| friends   | 81.5% [69.2, 89.6] (N = 54)  | 94.1% [73.0, 99.0] (N = 17) | 76.5% [52.7, 90.4] (N = 17) |
| card      | 82.5% [71.4, 90.0] (N = 63)  | 85.7% [65.4, 95.0] (N = 21) | 81.0% [60.0, 92.3] (N = 21) |
| several   | 76.5% [66.2, 84.4] (N = 81)  | 85.2% [67.5, 94.1] (N = 27) | 66.7% [47.8, 81.4] (N = 27) |
| long      | 40.0% [27.0, 54.5] (N = 45)  | 53.3% [30.1, 75.2] (N = 15) | 26.7% [10.9, 52.0] (N = 15) |

Per layer, over every scored turn (a live case's every turn), the action read as if the words were right so that a
failure lands in the lowest layer that needs fixing:

| Layer                 | The suite                    | The holdout                  |
| --------------------- | ---------------------------- | ---------------------------- |
| Action                | 89.4% [86.3, 91.8] (N = 479) | 79.8% [71.3, 86.3] (N = 109) |
| Tool selection        | 93.7% [91.1, 95.5] (N = 476) | 96.3% [90.9, 98.6] (N = 109) |
| Arguments             | 92.5% [89.0, 95.0] (N = 307) | 93.9% [83.5, 97.9] (N = 49)  |
| Cards and map buttons | 63.3% [45.5, 78.1] (N = 30)  | 40.0% [19.8, 64.3] (N = 15)  |
| Words                 | 89.5% [84.9, 92.9] (N = 229) | 72.5% [59.1, 82.9] (N = 51)  |

Efficiency, over the 588 turns sent: 2.66 steps a turn (p50 3, p95 4), latency 5.1 s a turn (p50 4.7 s, p95 9.6 s),
about 181,900 input and 660 output tokens a turn, and USD 0.025 a case run.

The holdout's pass rate lies within the suite's interval; with N = 90 runs, the difference is not shown to be more than
chance. Its action and words layers are lower, and most of its failures have the first cause below.

## Failure analysis

The suite had 95 failed turns and the holdout 28. By layer, the suite's failures are in the action (about 51 turns),
the tools (30), the words (24), the arguments (23) and the library cards (11); a turn can fail several. By cell, they
gather in study (10 of 42 runs passed), booking (7 of 17), schedule × one (0 of 6), meal × long (0 of 9) and refusal ×
several (1 of 9).

Four causes explain most of them:

1. **The evaluation's travel fixture has no way between the P6 world's Places** (33 of the suite's 95 failed turns and
   19 of the holdout's 28). `planStudy`, `planStudyGroup`, `planMeet` and some bookings ask for walking times, and the
   fixture that stands in for the travel provider covers only the P4 world's pairs, so the tool throws and the reply
   says it could not find the way: `bare-hours-study-at-night`, `grid-study-long-choose-correct-return`,
   `grid-study-booking-room-friends-no-time`, `left-out-class-meet`, `i5h-study-quiet-place`,
   `i5h-booking-card-kwanjeong-seats-left`, `i5h-friends-meet-minjae-today`. This is a fault of the harness, not of the
   Assistant: the study and booking rows measure it. Leaving out the case runs that met it (39 of the suite's, 19 of
   the holdout's), the suite passes 79.9% [75.1, 84.0] (N = 309) and the holdout 87.3% [77.6, 93.2] (N = 71).
2. **Questions about the asker's own day are answered from the timetable in the prompt, with no tool** (14 turns):
   "오늘 공강 언제야?" and "다음 수업 어디야?" get a right answer in words without `findDay`, in all three runs, as does
   the fifth turn of `grid-friends-long-where-then-meet`; and messages of several requests call `getMyDay` where the
   cases want `findDay` (`grid-friends-free-time-today`, `grid-friends-next-class`,
   `grid-friends-today-and-tomorrow-free`, `i5h-schedule-today-and-meal-before-two`). The day is then not drawn on the
   map. Whether that is wrong is a question for the cases (below).
3. **The part declined in a message of several requests is left out of the words** (8 turns): the model calls
   `refuse` beside `planMeal`, `planEvents` or `findFriend`, but the reply's text speaks only of the part answered
   (`grid-refusal-several-lunch-and-homework`, `grid-refusal-several-friend-now-and-yesterday`). The refusal may reach the
   app in the reply's `refusal`, which the cases do not read. A plain refusal ("리포트 써줘") is declined in words with no
   `refuse` call (`grid-refusal-one-report`, 3 turns).
4. **Long conversations lose a condition or a choice as they go** (long 40.0% over runs, meal × long 0 of 9):
   `planMeal` is called again without the price said two turns earlier (`grid-meal-long-price-choose-hours-events`,
   `grid-meal-long-correction-friend`), `showOnMap` is called beside an answer drawn on the map, and a plan chosen by
   number with `choosePlan` gives a reply the scorer reads as no action, `choosePlan` not being in its table
   (`grid-meal-long-tomorrow-dinner-day-back`, `i5h-meal-lunch-choose-then-dinner`, 6 turns).

The rest are single words a case requires or forbids (such as "없어서" in a 파티 reply that says none was found,
`grid-parties-one-make-table-tennis`), and the library cards of `grid-study-booking-studio-a-tomorrow` and
`grid-study-booking-room-with-party`, whose card differs from the case in its equipment or its Quest.

Twenty cases flicker between runs, some runs passing and some failing, among them
`grid-events-long-day-corrected-and-back`, `grid-friends-where-are-two-friends`,
`grid-parties-friends-recruit-with-friend`, `grid-parties-long-event-party`, `grid-refusal-several-events-and-off-campus`,
`grid-study-booking-return-seat`, `i5h-schedule-tomorrow` and `i5h-refusal-thanks`; the combined scorecard lists all 20.

### Cases now thought wrong, listed and not changed

The answers were seen, so these stay as frozen; a later freeze may add corrected cases beside them.

- `grid-friends-free-time-today`, `grid-friends-next-class`, `grid-friends-today-and-tomorrow-free`,
  `grid-friends-day-and-free-time-plans` and `i5h-schedule-today-and-meal-before-two`: they require `findDay` (and the
  last forbids `getMyDay`), though no ticket says that a question about the asker's own day must be drawn rather than
  answered from the day the prompt gives.
- `grid-refusal-several-*`: they require the declined part in the reply's text, where the app may show it from the
  reply's `refusal`.
- `grid-parties-one-make-table-tennis` and `grid-parties-friends-recruit-with-friend`: "없어서" is forbidden as the sign
  of an empty search line (P02 ticket 01), but it also appears in sentences that ticket allows.
- `grid-meal-restaurant-card-dinner-menu`: `text.none` fails on a one-line pointer to the menu on the map.
- Every case that meets the travel fixture's gap (cause 1) measures the harness until the fixture covers the P6 world.

### For a person to check

Not filled yet, and drawn with a fixed seed by `node eval/i5/sheets-cli.ts`:

- `truth-check.md`: 30 cases of the suite and the holdout, to check what each asserts against its sources.
- `answer-check.md`: 40 answers of this run, 20 the rules passed and 20 they failed, shuffled, to mark good or bad
  before looking at the key; it measures how far the rules agree with a reader.

## How this follows the course

| Rule                                                            | Met?                                                                                                                                                                                           |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A frozen set of at least 30 cases, with additions only          | Met: 236 cases and a holdout of 30, frozen by hash at `e6591215f` before any run; a unit test keeps them unchanged.                                                                            |
| Where the truth comes from                                      | Met: each file names its tickets, specs, rules and glossary entries. The truth was written by agents from the tickets, not checked by a person; `truth-check.md` is ready for that.            |
| An assertion per case                                           | Met: every case states its actions, tools, arguments and words, and a live case each turn's.                                                                                                   |
| The settings and the command                                    | Met: "How it runs" and "The run of 2026-12-04".                                                                                                                                                |
| Results with the date, the commit and a failure analysis        | Met for what ran: 2026-12-04 at `e6591215f`, the raw answers and scorecards in `eval/results/`, and the analysis above. Not met in full: 119 cases of the suite did not run within the budget. |
| Non-determinism by k runs, with pass@k and pass^k               | Met: k = 3 for every case run, pass@3 and pass^3 for each set, feature and situation, and the cases that flicker.                                                                              |
| Efficiency: steps, tokens, cost and latency                     | Met: steps (mean, p50, p95), tokens per turn, the cost of the run and per case run, and the latency (mean, p50, p95).                                                                          |
| Every figure as an estimate with its interval, N and conditions | Met: a Wilson 95% interval and N on every rate, under the settings stated. The pass rate's interval treats the runs of one case as independent.                                                |
| Thresholds                                                      | None: no thresholds were set before this run, so nothing here passes or fails one.                                                                                                             |

## What was left

- The 119 cases of the suite that the budget did not reach. A full run at k = 3 costs about USD 21 at today's prompt;
  the prompt cache of the Anthropic path would cut most of the input cost.
- A travel fixture for the P6 world, without which the study and booking rows measure the harness.
- A rerun of the frozen P19, P4 (with its holdout) and P6 suites on this commit against their own thresholds, with
  `revises:` entries where Iteration 5 rules supersede their cases.
- The two sheets for a person.
