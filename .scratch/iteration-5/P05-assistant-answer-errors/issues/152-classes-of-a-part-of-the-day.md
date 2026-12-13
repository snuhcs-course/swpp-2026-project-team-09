# 152: "오후 수업 다 휴강이래" leaves out every Class of the afternoon

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none.

## What happens now

"오늘 오후 수업 다 휴강이래. 점심 뭐 먹지?" left out only the 14:00 Class in every run of `meal-wish-afternoon-classes-cancelled` (0 of 3 on 2026-12-04 and on 2026-12-13). `skipClasses` takes each Class by its start or name, and the model knows the Classes ahead of now from the context lines, not the whole day's, so it passed the one start it knew. The 16:00 Class stayed in the plan.

## What changes

- A word of `skipClasses` or `attendClasses` may be a part of the day: 오전 (starts before 12:00), 오후 (from 12:00), 저녁 (from 18:00), or 전부 (the whole day). The server reads it against the asker's Classes of that day and leaves out every Class that starts in it (`main-server/src/assistant/free-time/left-out-classes.ts`). This holds for every tool that takes `skipClasses`: a meal, a meeting, a place or a seat to study, the day's events, and a 파티.
- A part that holds no Class answers `unknownClass`, as a start that no Class has.
- A Class whose name holds such a word is still found by its name.
- The parameter's description and the left-out rule say to pass the part in place of starts.

## Acceptance criteria

- [x] `skippedFor` with 오후, 오전, 저녁 and 전부 leaves out the Classes of the part, joins a part with a start and with those kept, puts a part back with `attendClasses`, and asks which for a part with no Class (`test/left-out-classes.unit.test.ts`; it fails without the change).
- [x] The frozen case expects the two starts and stays as it is; its twin, `meal-wish-afternoon-classes-cancelled-twin` (ticket 153), expects the part and passes 3 of 3.

## Comments

### The cases run again (2026-12-13)

Run again on `b743172a6`, the branch that holds tickets 150 to 153 together, with the suite's settings, k = 3. Development figures: the fixes were chosen from these cases' failures.

- In all three runs of "오늘 오후 수업 다 휴강이래. 점심 뭐 먹지?" the model passed `skipClasses: ["오후"]`, and the plan left out both the 14:00 and the 16:00 Class ("오후 수업 2개(14:00 현대암호학개론, 16:00 컴퓨터그래픽스)를 뺐어요"). The twin passes 3/3; the frozen case stays 0/3 by its arguments.
- The 13 other cases of a Class left out (`meal-wish-class-*`, `left-out-class-*`, `grid-review-friend-class-off-*`): a Class named by its start or name is passed as before. 32 of 39 runs passed, as before; the runs that fail do so on a word or a length, not on the Class passed.

### Agent usage (2026-12-13)

- Agent time: about 25 minutes for this ticket, one session, an estimate. It is this ticket's share of one session that read the run of 2026-12-13 and made tickets 150 to 153 (about 1 hour 40 minutes in all).
- Tokens: not metered per ticket. The session's share is an estimate of 2.5 million input tokens, almost all cache reads (about 0.2 million cache writes), and 25 thousand output tokens. No subagent ran.
- The model runs of the check, shared by the four tickets: 174 case runs for USD 2.80 by the runs' own count.
