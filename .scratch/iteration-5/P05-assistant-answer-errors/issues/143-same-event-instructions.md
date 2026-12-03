# 143: The AI's same-event instructions say what is one sitting posted twice, and what is no duplicate

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none.

## What happens now

The instructions say that "another group of participants" makes two events different. The AI answers unsure for one talk posted for LnL residents only and again as OpenLnL, and for one lecture of a series against the series' overview (set B, 6 queued).

## What changes

|                                                             | Was                                                                         | Now                                                                                                                                                                  |
| ----------------------------------------------------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Same                                                        | "held at the same time and place, posted twice"                             | One sitting posted twice: once on each website, once for one group of applicants and once for everyone, once as a whole series and once as one of its sessions       |
| Different                                                   | "Another round, another group of participants, or in person against online" | Another round, date or time; another cohort or term; a separate event the same day, even in the same room; in person against online; another role (helpers, mentors) |
| A candidate that is one session of a notice listing several | —                                                                           | Compared with that session's time and place                                                                                                                          |

The wording before is kept in `main-server/eval/collection/same-event-prompts.ts` for the rows asked with it.

## Acceptance

- [x] `main-server/test/same-event-choice.unit.test.ts`: the sent instructions say the two kinds of one sitting posted twice and in person against online, and no longer "another group of participants".
- [x] Set B (README, "Same-event misses"): with 140–142, 11/32 merged with no title or refusing rule, 12/32 with them, against 7/32 with the wording before; no wrong merge.

## Comments

### Agent usage (2026-12-03)

- Agent time: about 2.5 h for P05-140 to P05-143 together (an estimate), one session (same-event-misses), no subagents.
- Tokens: the app does not report the split for this session. Estimate for the four tickets together: about 12M input, nearly all of it cache reads, about 0.4M cache writes, and about 120,000 output. Model calls for set B: USD 0.0585 through OpenRouter.
