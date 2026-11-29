# 88: The 언제 sheet sets a start and an end, in the calm colour

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for review)
Blocked by: [83](83-party-form-words-and-steps.md), whose form changes this sits on. The server's side (an end for old apps, the Assistant's Quests, old rows) is its own PR.

Native files: none. Releases: an app OTA update only.

## What happens now

- **A step has a start only.** The 언제 sheet sets one instant. A new step opens at a fixed 19:00.
- **An edit erases the end.** The form sends no `endsAt`, and the main server stores none for a field left out, so editing a step's place deletes its stored end.
- **Solid navy blocks.** The chosen day and the chosen hour and minute are solid navy.
- **Ten minutes.** The sheet's minutes run 00, 10 … 50, and the answer's time band moves whole by ten while its edges move by five.

## What changes

| Place                                   | Was                           | Now                                                                          |
| --------------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| The chosen day (sheet and 메뉴's strip) | solid navy, white words       | pale navy fill, navy line, navy words (`chosenSoft`, `chosenLine`)           |
| The chosen hour and minute              | solid navy                    | the same pale fill, navy words                                               |
| Above the lists                         | nothing                       | "15:00 → 16:00": the side being set is a pale pill; a press moves it         |
| The sheet's head                        | "오늘 19:00"                  | "오늘 15:00 – 16:00"                                                         |
| Minutes                                 | 00 … 50 by ten                | 00 … 55 by five                                                              |
| Opening a new step                      | today 19:00                   | the next whole hour → an hour later; another day keeps the clock time        |
| Opening an old step with no end         | its start                     | its start → an hour later, saved with the step                               |
| Changing the start                      | —                             | the end follows by the length (1 h until the end is set), never past 23:55   |
| An end at or before the start           | —                             | faint, no press; the latest start is 23:50                                   |
| The forms' time rows                    | "오늘 20:10"                  | "오늘 20:10–21:30"                                                           |
| Create and edit, both forms             | `startsAt` alone              | `startsAt` and `endsAt` always, both null for 시간 미정                       |
| The band's whole move                   | by ten minutes                | by five (`MOVE_STEP_MINUTES`)                                                |

Swept: every test that opens the sheet, presses its 시 and 분, reads the forms' time rows, or reads the bodies of making a Quest and adding or editing a step; the band's whole-move tests. 바꾸기 already sends the main server's own step back, its end included; only its type changed. Other screens' time words are left to their own PR.

## Acceptance

- [x] An edit sends the stored end, and making and 모이기 send one (`party-step-end`, new; failing before).
- [x] The rule: opening, a start moved, the 23:55 stop, the latest start, an end before the start (`time-range`, new).
- [x] The band moves whole by five minutes (`band-move`, `band-after-midnight`, `answer-band-move`, `answer-band-let-go`).
- [x] The forms' bodies and rows (`party-form`, `party-form-edit`, `party-form-place-saving`, `events-party-form`, `answer-frame-*`, `room-plan`, `room-place-sheet`, `room-typed-place`, `room-plan-untimed`).

## Comments

### Agent usage (2026-11-30)

- Agent time: about 2 hours in one session, 02:30–04:30 KST, much of it in test runs slowed by the machine's load. An estimate.
- Tokens: about 350,000 in the context at the end. The app gives no input/output split and no cache read/write counts for this session, so those are not recorded. No subagents.
