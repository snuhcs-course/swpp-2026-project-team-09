# 214: the event's own step takes a time of the 파티's own

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built on `5.0/P06-214-event-step-time`, stacked on `5.0/P06-199-one-quest-form`; in the
preview branch `preview/quest-1203`, no PR until the owner has seen it on his phone)
Blocked by: 199 (built on its one form).

Native files: none. Releases: an app OTA update and the main server, with one migration that only relaxes a check.

## What happens now

The owner's capture of 퀘스트 만들기 on 2026-12-03: the event's step reads "행사 일정이라 행사를 따라가요" and cannot be
changed. An event without an end gets a 파티 that never ends by time, an event with only a day is fixed at 00:00, and
nobody can say the 파티 meets at another time of the event's day. He approved the proposal drawn on his capture
(artifact `WKB4aA9zydWGuMnv2ATMUX`), cases 가, 나 and 다; 라, choosing a day of a period, is dropped, as periods become one
event per day on the server.

## What changes

| Part | Was | Now |
|---|---|---|
| The event's step in the form (new and edit) | No press; "행사 일정이라 행사를 따라가요" | Its press opens the same date·time sheet every step uses, on the event's day; its time is underlined |
| 가: an event with a start and an end | The event's time | The event's time at first, note "행사 시간 그대로예요"; changed, the note says the event's own, "행사는 13:00–18:00" |
| 나: an event with a start alone | The start alone, no end, not changeable | An end an hour after the start, changeable; note "행사는 19:00 시작 · 끝은 바꿀 수 있어요" |
| 다: an event with a day alone (`timeOfDayKnown: false`) | 00:00 | "시간을 정해 주세요" in the required red, note "행사는 12월 18일 · 시각이 적혀 있지 않아요"; 파티 모집하기 marks the 일정 and sends nothing until a time is set |
| Sending a new 파티 | Attend, PATCH, 모이기, steps | The same, with `PUT /quests/:id/sub-quests/:attendingId` after the PATCH when the step's time is not the event's own |
| Sending an edit | The event's step never sent | Its time sent first among the changes when it was changed |
| Every list that draws the step (form, room, 모집글, find sheet) | The fixed words | One shared row (`StepRow`) with the note of `eventNoteOf` |
| Main server: `PUT` of the attending Sub Quest | 409 `ATTENDING_SUB_QUEST` | Sets its own time on the event's day in Korea, else 409 `NOT_EVENT_DAY`; its title and place stay the event's; the event's own time sent back stores none, and the step follows the event again. Cancelling it is still refused |
| Main server: the attending Sub Quest in every answer | The event's time | Its own time where set, with `eventTime: { startsAt, endsAt }`, the event's own, beside it |
| Database | `sub_quests_attending_check` forbade any time on the attending row | It forbids only a place (migration `20261203120000_attending_own_time`) |

### What the main server is asked for next (the `timeOfDayKnown` ticket)

- `GlobalEventDto.timeOfDayKnown?: boolean`: false when only the day is known, its `startsAt` 00:00 in Korea; absent
  means true. The app reads it from `GET /global-events` for the form.
- The attending `SubQuestDto.eventTime` (and so `nextSubQuest` and `steps` of the recruiting list) also given when
  the event's time of day is not known, with `timeOfDayKnown: false` in it:
  `eventTime?: { startsAt: string; endsAt: string | null; timeOfDayKnown?: boolean }`. The room and the 모집글 then say
  "시간을 정해 주세요" for a 파티 that has not set a time.
- The server already reads a day alone by the same rule, `isDateOnly` in `src/assistant/events/event-times.ts`
  (start 00:00, end none or 23:59), which the field may be computed from.

### Decided here

- 파티 모집하기 is not greyed out for 다: like every required part of the form, it stays pressable and marks the 일정
  ("시간을 정해 주세요") and sends nothing, as 날짜 without a time does.
- The room's row keeps its press, the event's detail; the time is changed in 수정하기, the same form.
- A changed start of an event with no end says "행사는 19:00 시작" without "끝은 바꿀 수 있어요".

## Tests

- `features/event-step.unit`: the note for 가 as it is and changed, 나, 다 before and after a time, an older server;
  the time the form opens with; what a new 파티 and an edit send.
- `event-step-time.integration`: 가 changed from the row and sent after attending (failed before: the row took no press
  and nothing was sent); nothing sent at the event's own time; 다 asks for a time and sends nothing.
- `party-form-edit.integration`: an edit changes the event step's time and sends it by 수정 완료.
- `events-party-form.integration`: 나 gets an end an hour later with its note (was the start alone).
- Main server `attending-time.integration`: a time of its own on the event's day with `eventTime`; the event's time
  sent back follows the event again; refused off the day and without a time (failed before: 409 `ATTENDING_SUB_QUEST`,
  then a 500 from the database check, fixed by the migration).
- Swept for "행사 일정이라 행사를 따라가요": `party-form-parts`, `party-form-preview`, `answer-frame-proposal-edit`,
  `room-event`, `party-find-sheet`, `party-post`, `party-form-edit`, `events-party-form`; and `sub-quests.integration`
  (its edit refusal moved to the new file). `party-form-own-party`'s test of an edit's event picker was left over from
  199, which took the picker out of an edit, and is removed.

## Comments

### Agent usage (2026-12-03)

- Agent time: about 1.5 hours, this session alone. It is an estimate.
- Tokens: the session's own totals are not readable from here; no subagents.
