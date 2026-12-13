# 154: a part of the day with no Class leaves nothing out, and the hours rule's example is not an eval answer

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none.

## What happens now

The review of tickets 150, 152 and 153 left six points for a follow-up.

- A part of the day that holds no Class answers `unknownClass`. On a day without Classes, "오늘 수업 다 휴강이래, 점심 뭐 먹지" gets `unknownClass` with an empty list of Classes, so no lunch is planned and the model is told to ask which of none.
- The hours rule's example of hours not recorded names 학생회관식당's dinner today, which is word for word the right answer to the eval case `grid-meal-restaurant-one-dinner-opens`.
- `leaveClassesOut`'s description and two comments still say that a word naming several Classes makes the tool ask, which a part of the day no longer does.
- The main server's README gives 오후 "from 12:00" beside 저녁 "from 18:00", which reads as if 오후 ended at 18:00.
- The twins file and ticket 153 say the model cannot know the afternoon's Classes, which overstates it.
- The chat suite's README says 57 cases were run again where the table holds 58, and calls the causes fixed while their pull requests were open.

## What changes

- A part of the day that holds no Class leaves nothing out, on a day with Classes or with none, and the tool plans as asked. A start or a name that names none of the day's Classes, or several, still answers `unknownClass`.
- The hours rule's example names 220동식당's breakfast tomorrow. No case of the chat suite and no world names that Restaurant (`grep -rn 220동 eval/cases eval/p4 eval/p5 eval/p6 eval/i5 eval/*.ts` finds nothing). A first choice, 예술계식당's lunch tomorrow, was nearly the right answer to `restaurant-hours-by-corner-twin` and was dropped in review.
- The description, the comments, both READMEs, the twins file's header and ticket 153 say what the code does.

## Acceptance criteria

- [x] `skippedFor` leaves nothing out for a part with no Class, also on a day without Classes, and still asks for a start no Class has (`test/left-out-classes.unit.test.ts`; it fails without the change).
- [x] The hours rule holds the new example and not the old one (`test/assistant-tool-words.unit.test.ts`; it fails without the change).
- [x] `test/eval-i5-suite.unit.test.ts` finds every frozen case unchanged: only the twins file's comments changed.

## Comments

### Agent usage (2026-12-13)

- Agent time: about 20 minutes, one session, an estimate.
- Tokens: not metered per ticket. An estimate of 1.5 million input tokens, almost all cache reads (about 0.1 million cache writes), and 12 thousand output tokens. No subagent ran.
