# 94: The Assistant shows what matches the User's interests

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none. Releases: the main server only; no app change.

## What happens now

The user asked on 2026-11-30 that the Assistant answer "내 관심 행사 뭐 있어?" or "관심사에 맞는 파티 보여 줘" at once. The Assistant has only `watchInterest` and `unwatchInterest`. It searches events by day and words, so it cannot say what matches the User's hashtags and watched interests. The map's interest marks can: a press asks for the events of one day or the parties, by their ids.

## What to build

- **`InterestsService.interestMatches`:** the same matches as `GET /interests/matches` (`matchesFor`, unchanged), with each event's start, and whether the User has a hashtag or watches anything.
- **`showInterestMatches`** (`assistant/interests/interest-tools.ts`, beside the other two, under the same `drawsAnswers` gate): `what` is `events`, `parties` or `both`. It plans the existing answers by ids through `PlanAnswersService.plan`, the path a press on an interest mark takes (`POST /assistant/answers`). There is no new answer kind, no new DTO field and no app change.
  - **Events:** the events answer of the earliest matching event's day within a week, as the mark asks it (`askOf`: the day of its start, today for one under way), at most 20. It reports how many are on other days and how many are later than a week.
  - **Parties:** the Quests answer of the matching recruiting parties, at most 20.
  - **Both:** both answers, one per request.
  - **No hashtag and nothing watched:** none, and the model offers to watch one.
  - **Nothing matches:** none. Events only later than a week also give none, with their count.
- **`INTEREST_RULES`:** two lines. Which `what` each question takes, the one-sentence reply (with more on other days when there are), and the two none cases.

## Acceptance criteria

- [x] "내 관심 행사 뭐 있어?" plans the events of the earliest day by their ids and counts the others; an event under way is asked today. (Unit test, `assistant-interest-matches`.)
- [x] "관심사에 맞는 파티 보여 줘" plans the parties by their ids. "내 관심사에 맞는 거 다 보여 줘" draws both answers. (Unit test, `assistant-interest-matches`.)
- [x] No hashtag and nothing watched: none, offering to watch one, and nothing planned. Nothing matching, or only events later than a week: none. (Unit test, `assistant-interest-matches`.)
- [x] The rules send the three questions to the tool. (Unit test, `assistant-interest-matches`.)
- [x] PR 835's review: the Classes the conversation leaves out are left out of both answers. `shown` counts the plans drawn, a day whose events cannot be attended passes to the next day with matches, and nothing that cannot be drawn is drawn. The main server's README gives the tool. (Unit test, `assistant-interest-matches`.)
- [x] PR 835's second review: `both` draws one answer, the events (the parties counted) or the parties when no event can be shown, since the app opens a second answer only through a step and two steps would be judged as one itinerary; an event over several days is asked on each of its days within the week; `onOtherDays` counts only the events of later days. (Unit test, `assistant-interest-matches`.) The app draws such a reply, one answer alone in `answers` with no steps. (Integration test, app, `answer-interest-matches`.)
- [x] At the Assistant's endpoint, the tool is offered only to an app that draws answers, and answers none for a User with no interests. (Integration test, `assistant-interests`.)

## Comments
