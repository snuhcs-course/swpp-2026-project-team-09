# 153: corrected twins of the two guide cases and of the afternoon's Classes

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: ticket 152 for `meal-wish-afternoon-classes-cancelled-twin`, which passes only with it.

Native files: none.

## What happens now

The guide feature reads 33.3% (3 of 9 runs) in the chat suite's run of 2026-12-13. Its two failing cases, `grid-review-guide-card-when-can-i-go` and `grid-review-guide-student-card`, expect `getTutorial` with `key`, but the tool's parameter is `questKey`, and every run passes it. Round three listed them under "Expectations and checkers in question" and left them. A frozen case is never changed, so the figure stays until a twin is added.

`meal-wish-afternoon-classes-cancelled` expects the afternoon's Classes as two starts. They are still a right call, but the model passed only the next Class in every run, and since ticket 152 the rule asks for the part of the day. Its twin is the same case under that interface, not a wrong expectation corrected; arguments are compared whole, so the two never both pass in one run.

## What changes

Three twins in `main-server/eval/cases/grid-twins.yaml`, frozen in `main-server/eval/i5/suite.yaml` as additions (274 cases of the suite):

- `grid-review-guide-card-when-can-i-go-twin` and `grid-review-guide-student-card-twin`: the same, with `questKey`.
- `meal-wish-afternoon-classes-cancelled-twin`: the same, with `skipClasses: [오후]`.

## Acceptance criteria

- [x] `test/eval-i5-suite.unit.test.ts` finds every frozen case unchanged, the three twins among them.
- [x] The three twins run three times: 9 of 9 passed.

## Comments

### The cases run again (2026-12-13)

Run again on `b743172a6`, the branch that holds tickets 150 to 153 together, with the suite's settings, k = 3. Development figures: the fixes were chosen from these cases' failures.

- `grid-review-guide-card-when-can-i-go-twin` 3/3, `grid-review-guide-student-card-twin` 3/3, `meal-wish-afternoon-classes-cancelled-twin` 3/3. The guide feature reads 9 of 15 runs with them (60.0%), from 3 of 9 (33.3%); the two originals stay 0/3.

### Agent usage (2026-12-13)

- Agent time: about 25 minutes for this ticket, one session, an estimate. It is this ticket's share of one session that read the run of 2026-12-13 and made tickets 150 to 153 (about 1 hour 40 minutes in all).
- Tokens: not metered per ticket. The session's share is an estimate of 2.5 million input tokens, almost all cache reads (about 0.2 million cache writes), and 25 thousand output tokens. No subagent ran.
- The model runs of the check, shared by the four tickets: 174 case runs for USD 2.80 by the runs' own count.
