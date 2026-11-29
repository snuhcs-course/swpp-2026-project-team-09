# 86: A step with a start always has an end

Status: ready-for-human
Blocked by: nothing.

Native files: none. Migrations: `20261130120000_fill_sub_quest_ends` (fills and clears `sub_quests.ends_at`). Releases: the main server; the released app keeps working.

## What was wrong

- The user (2026-11-30): a Sub Quest with a start always has an end, on the start's Korea day and after the start; a step with no start (시간 미정) has no end. On the rows kept: "참고로 현재 db에 끝이 없는 것은 알아서 채워넣어줘."
- The app never sends an end, so every app-made step was "start, no end". The server read it as busy for 30 minutes, a gathering a minute long, arrived at for a day, and a 파티 under way until its day was over. `PUT` with `endsAt` left out erased a stored end. `planNewQuest` gave an activity 30 minutes and copied an event's end into the step, days later for an exhibition.

## What changes

- One rule (`quests/step-end.ts`) in `subQuestContentSchema`, which `POST /quests/own`, `POST`/`PUT /quests/:id/sub-quests`, `proposeQuest` and the Proposal's change all parse: a start alone ends an hour later, stopped at 23:55 of its Korea day (24:00 for a start at 23:55 or later). An end on a later day is refused (400), and so is an end with no start: no app sends one, and dropping it would lose a time the app showed without a word. The attending step is the Global Event's and is written by none of these.
- `planNewQuest`: an activity, or an event with no end, gets the same hour; an event's end on a later day stops at 23:55 of the step's start day. The band keeps "17:10부터" for the default hour, as P10 ticket 21 decided for a length nobody gave.
- `proposeQuest`'s clashes read the 파티's hour, not its first 30 minutes.
- The migration fills every own step with a start and no end the same way, and clears an end with no start.
- Readers: the "no end" fallbacks for own steps are removed where only own steps reach them (`own-way.ts`, `better-plan.service.ts`, `invitation-card.service.ts`); kept, with their comments saying why, where an attending step of an event with no end or a step with no time still reaches them (`busyEnd`, `arrivals.service.ts`, `cancel-quest.ts`), and every events path.

## Acceptance criteria

- [x] `step-end.unit` (new): the default hour, the 23:55 stop, 24:00 after 23:55, an end kept, a later-day end and an end with no start refused, `makeQuestSchema` filling each step, an event's end kept on the start's day. Fails before.
- [x] `sub-quest-default-end.integration` (new): POST and PUT with a start alone end an hour later, 23:55 in Korea, `POST /quests/own`, and the two refusals.
- [x] `new-quest-fit.unit`, `new-quest-answer.unit`: the hour, an event with no end, an event running for days.
- [x] `assistant-proposal-clashes.integration`: a Quest reached past the first 30 minutes is named.
- [x] `own-way-origin.unit`: a step with a start and no end is no gathering.
- [x] `sub-quest-ends-migration.integration` (new): the migration's fills and clears.
- [ ] Checked on the phone after the server is released.

## Comments

### Agent usage (2026-11-30)

- Agent time: about 1 hour 5 minutes in one session, waits on the loaded machine's test runs included (an estimate).
- Tokens (to the PR's opening): input 0.3 k plus 28.3 M cache reads and 0.22 M cache writes; output 80 k. No subagents.
