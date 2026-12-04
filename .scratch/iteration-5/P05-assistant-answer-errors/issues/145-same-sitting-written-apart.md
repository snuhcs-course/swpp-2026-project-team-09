# 145: The AI is told that two notices of one sitting may be written apart

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none.

## What happens now

With 143's wording the AI answered unsure for one LnL talk posted for residents only and again as OpenLnL: "제목과 소개 내용이 달라" (b-029), and "후보는 15시 종료에 LnL 학생만 신청 가능" (b-096).

## What changes

The instructions add: such notices are often written by different offices or for different readers, so their titles, wording, application periods, who may apply and even the end they give can differ; what decides is whether the same programme (its speaker, topic or activity) is held at the same start and place.

## Acceptance

- [x] `main-server/test/same-event-choice.unit.test.ts`: the sentence is sent.
- [x] Set B: b-029 and b-096 merged; with the refusing rules 21/32 merged, 28/32 merged or queued, no wrong merge. One tier up (Sonnet 5.5) answered as Haiku did at 18 times the cost.

## Comments

### Agent usage (2026-12-03)

- Agent time: about 1.5 h for P05-144 to P05-146 together (an estimate), one session (same-event-misses), no subagents.
- Tokens: the app does not report the split for this session. Estimate for the three tickets together: about 8M input, nearly all of it cache reads, about 0.3M cache writes, and about 80,000 output. Model calls for set B: USD 0.317 through OpenRouter (Sonnet's row USD 0.29 of it).
