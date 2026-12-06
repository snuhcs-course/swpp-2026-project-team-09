# 219: An interest mark of an event more than a week ahead opens its answer

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for review and a server Release)

Native files: none. Releases: a main-server Release; the app does not change.

## What happens now

The user's phone on 2026-12-04 20:32 (demo backlog row 9): after interests are chosen, pressing some interest-event marks on the map shows "답을 가져오지 못했어요". The marks of 12/8 and 12/11 opened; the mark of "역사교육과 진행 특강" on 12/29 did not. The main server answered `POST /assistant/answers` with 400 eleven times in a minute, within 4–10 ms.

A press on an interest mark asks `POST /assistant/answers` (a recalculation, `recalculationSchema`), not `POST /assistant/taps`, with `{ kind: 'events', date, eventIds }`: the day of the mark's earliest new event and the events of that day (`askOf` in `mobile/src/features/map/interest-marks.ts`). The body passes the schema. The controller then refuses any day outside today to a week ahead (`outOfReach`), with "A plan is for a day from today to a week ahead". 12/29 is 25 days after 12/4; 12/11 is exactly a week ahead, which is why it opened.

The map draws every published event, however far ahead, so a mark weeks ahead is always refused.

## What changes

| Request to `POST /assistant/answers`                      | Was       | Now                                  |
| --------------------------------------------------------- | --------- | ------------------------------------ |
| Named events (`eventIds` given), more than a week ahead   | 400       | planned on that day                  |
| Named events of a day past                                | 400       | 400                                  |
| A day's events (`eventIds: null`), more than a week ahead | 400       | 400 (the chat's tools keep the week) |
| Every other kind                                          | as before | as before                            |

The day's plan reads the User's Classes by weekday, the Quests they hold and the day's published events, none of which stop at a week, so a far day is planned as a near one.

Old app builds send the same body, so the server Release fixes them without an app update.

Checked for the same kind of fault (an app press that asks a day the server refuses): the app's other recalculations are an answer's own changes (`use-shown-answer.ts`, the day the answer already has), the actions the server itself made (`use-plan-ask.ts`), the seat card's study together (today), and a mark of recruiting parties (`kind: 'quests'`, never refused for its day). Only the event mark asks a day it did not get from the server.

## Acceptance

- [x] Named events weeks ahead are in reach, a day past and a whole day's events past a week are not (`recalculation-reach.unit`, failing before for the 12/29 case).
- [ ] After the server Release, the 12/29 mark opens its answer on the phone.

## Comments

### Agent usage (2026-12-05)

- Agent time: about 20 minutes in one session that fixed demo backlog rows 9, 8 and 12 together (an estimate; the shared reading and setup are split by share of the work).
- Tokens (estimated from the session's whole run, split the same way; no subagents): input about 8.5 M, of which cache reads about 8.3 M and cache writes about 100 k; output about 15 k.
