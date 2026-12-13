# 103: A Global Event with a start alone, or on a day with no time of day, read by one rule

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none. Releases: the main server only; no app change.

## What happens now

The user decided on 2026-11-30 how the Assistant reads two kinds of Global Event:

- **A start and no end.** The Assistant says only "19:00 시작". On its start's day it is never called over or under way, and it stays offered all day; from the next day on it is past. The attending step of a Quest for it is busy for an hour from the start, the default length of a step (P06 ticket 86), never to the end of the day.
- **A day with no time of day** (a date-only post, stored at 00:00 with no end, or with an end at 23:59). It is told by its day alone, "11/30(월)", with no time words anywhere. The event itself makes nobody busy; only a step of the User's Quest with its own time is.

## What to build

One rule in `assistant/events/event-times.ts` (`isDateOnly`, `isStartOnly`, `overAt`, `attendingBusy`, `busySteps`, `timesForModel`), read by every place below.

| Reader                                                                    | Was                                                        | Now                                                                           |
| ------------------------------------------------------------------------- | ---------------------------------------------------------- | ----------------------------------------------------------------------------- |
| User's day (`heldSubQuests` → `itemsOn`): attending step, start alone     | busy 30 min                                                | busy 1 hour from the start                                                    |
| User's day: attending step, day only                                      | busy 00:00–00:30                                           | no item                                                                       |
| Events answer (`fitEvents`): start alone, over                            | 30 min after its start                                     | at the end of its start's day                                                 |
| Events answer: start alone, after its start                               | dropped "N시에야 도착해요" (late, under way)               | offered from the arrival, never under way                                     |
| Events answer: start alone, stay                                          | 30 min                                                     | up to an hour                                                                 |
| Events answer: day only                                                   | from 00:00, stay to 23:59 ("594분"), clashes with any item | from the arrival, up to an hour, clashes with nothing                         |
| Lines, basis, flag, band: start alone                                     | band "18:00–18:30 · 30분"                                  | "18:00 시작" everywhere                                                       |
| Lines, basis, flag, band: day only                                        | "00:00 시작", "00:00–23:59"                                | the day, "11/20(금)" (or "11/06(금)–12/27(일)"); the flag has the title alone |
| searchGlobalEvents / resolveGlobalEvent, what the model reads: day only   | `T00:00`, `T23:59`                                         | the days alone, `YYYY-MM-DD`                                                  |
| `[Ahead: …]`, a Quest for a day-only event                                | "00:00–23:59"                                              | "11/20(금)"                                                                   |
| 파티 to join (`fitQuests`), day only                                      | dropped "00:00 파티 · 이미 시작했어요"                     | planned                                                                       |
| 파티 to join, a 파티's own step with no end                               | 30 min, under way after its start                          | unchanged (a step keeps a step's reading)                                     |
| New 파티 (`fitNewQuest`), day only                                        | stays until 23:59                                          | an hour, as a start alone                                                     |
| New 파티, start alone                                                     | an hour (P06 ticket 86)                                    | unchanged                                                                     |
| Event lists, recruiting search, interests (`notEnded`, `eventLastsUntil`) | no end: until the end of the start's day                   | unchanged: already the rule                                                   |

## Left

- The 공강 cards (`candidate-fit.ts`): a day-only event starts at 00:00, so it is never reached in time and never shown. A start alone already shows `endUnknown`. The P4 labels are reviewed against these, so no change here without a labelled case.
- The events Plan's `event` field (`startAt` 00:00 for a day-only event) goes to the app as it is. The app's own words for it are not changed here.
- A 파티's "이미 시작했어요" for a start-alone event's 파티 after its start stays. It is about the 파티's meeting, not the event.
- The place card's events (`place.service.ts`) and the invitation card's times are not reworded.

## Acceptance criteria

- [x] One rule: unit test `event-times`.
- [x] The User's day: unit test `attending-step-busy`.
- [x] The events answer: unit test `event-open-times`; `event-fit` and `event-answer` updated to the hour.
- [x] 파티 and `[Ahead: …]`: unit test `event-open-times-parties`.

## Comments
