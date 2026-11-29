# 86: A step's end is on its start's day, and a start with its end left out gets one

Status: ready-for-human
Blocked by: nothing.

Native files: none. Migrations: `20261130120000_fill_sub_quest_ends` (fills and clears `sub_quests.ends_at`). Releases: the main server; the released app keeps working.

## What was wrong

- The user (2026-11-30): a Sub Quest with a start always has an end, on the start's Korea day and after the start; a step with no start (시간 미정) has no end. On the rows kept: "참고로 현재 db에 끝이 없는 것은 알아서 채워넣어줘."
- The app never sends an end, so every app-made step was "start, no end". The server read it as busy for 30 minutes, a gathering a minute long, arrived at for a day, and a 파티 under way until its day was over. `PUT` with `endsAt` left out erased a stored end. `planNewQuest` gave an activity 30 minutes and copied an event's end into the step, days later for an exhibition.

## What changes

- One rule (`quests/step-end.ts`). `subQuestContentSchema`, which `POST /quests/own`, `POST`/`PUT /quests/:id/sub-quests` and `proposeQuest` parse, refuses an end on a later day (400) and an end with no start: no app sends one, and dropping it would lose a time the app showed without a word. Where the step is written (`columnsOf`, `writtenEnd`), a start with `endsAt` left out ends an hour later, stopped at 23:55 of its Korea day (24:00 for a start at 23:55 or later); in an edit it keeps the stored end when the start stays, and the stored length on the start's day when it moves, as the released app's 일정 수정 leaves `endsAt` out whatever was changed. `endsAt: null` sent on purpose keeps no end: #841's 모이기 at an event's own time, which may have begun earlier (PR 838 review). The attending step is the Global Event's and is written by none of these.
- The Assistant's change of a made 파티 keeps the moved end on the start's day; a change sent back with the messages is read by the rules of before (`shownSubQuestSchema`), so that one shown before the release refuses no conversation (PR 838 review).
- A recruiting 파티 for an event runs to the later of its step's end and the event's (`quest-fit.ts`); a new 파티 at a time said before an event with no end lasts an hour past the event's start (PR 838 review).
- `planNewQuest`: an activity, or an event with no end, gets the same hour; an event's end on a later day stops at 23:55 of the step's start day. The band keeps "17:10부터" for the default hour, as P10 ticket 21 decided for a length nobody gave.
- `proposeQuest`'s clashes read the 파티's hour, not its first 30 minutes.
- The migration fills every own step with a start and no end the same way, and clears an end with no start.
- Readers: the 30-minute clash window of `proposed-answer.ts` and the no-start-with-an-end branch of the recruiting search are removed. `own-way.ts`, `better-plan.service.ts` and `invitation-card.service.ts` keep Main's reading of a gathering with no end, since #841's 모이기 at an event's time keeps a null end (PR 838 review). Kept, with their comments saying why, where an attending step of an event with no end or a step with no time still reaches them (`busyEnd`, `arrivals.service.ts`, `cancel-quest.ts`), and every events path.

## Acceptance criteria

- [x] `step-end.unit` (new): the default hour, the 23:55 stop, 24:00 after 23:55, an end kept, a later-day end and an end with no start refused, `makeQuestSchema` filling each step, an event's end kept on the start's day. Fails before.
- [x] `sub-quest-default-end.integration` (new): POST and PUT with a start alone end an hour later, 23:55 in Korea, `POST /quests/own`, and the two refusals.
- [x] `new-quest-fit.unit`, `new-quest-answer.unit`: the hour, an event with no end, an event running for days.
- [x] `assistant-proposal-clashes.integration`: a Quest reached past the first 30 minutes is named.
- [x] `own-way-origin.unit`: a gathering with no end still has a way, as on Main (PR 838 review).
- [x] `sub-quest-ends-migration.integration` (new): the migration's fills and clears.
- [x] PR 838 review, red first: `recruiting-fit.unit` (a 모이기 before the event), `new-quest-fit.unit` (a time said before an event with no end), `step-end.unit` (the edit's kept end and length, a start that is no time, a change shown before the rule), `sub-quest-default-end.integration` (the edit; the 500), `assistant-made-party-change-day.integration` (a change moved past midnight; one sent back).
- [x] Tests that need a step with no end send `endsAt: null`, which is kept (`test/free-time.ts`, the p4 world); a test whose end crossed a day keeps it on its day (`assistant-recruiting-quests`, `flow-tests/quest-group`). `step-end.unit` and `sub-quest-default-end.integration` hold the null kept (red first).
- [ ] Checked on the phone after the server is released.

## Comments

### Agent usage (2026-11-30)

- Agent time: about 1 hour 5 minutes in one session, waits on the loaded machine's test runs included (an estimate).
- Tokens (to the PR's opening): input 0.3 k plus 28.3 M cache reads and 0.22 M cache writes; output 80 k. No subagents.
