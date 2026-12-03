# 142: A post with no time of its own read takes the one programme it links

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none.

## What happens now

An SNU Now post that links one extra.snu programme of six sessions has one session of its own, at the header's date, which no rule read. The counts differ, so the link rule holds it (`link_not_one_to_one`), and a linked event only a Judgement read never takes a post (set B b-008, b-057).

## What changes

|                                                                        | Was                         | Now                                                                                     |
| ---------------------------------------------------------------------- | --------------------------- | --------------------------------------------------------------------------------------- |
| One unread session linking one programme of several                    | Held, `link_not_one_to_one` | Attached to the programme's first session, reason `link`                                |
| A linked Draft a Judgement read (141's test)                           | Not taken                   | Not taken: the post goes on to the comparison, which adopts the Draft (review of #1009) |
| A post the rules read, or with several sessions, against another count | Held                        | Held, as before                                                                         |

## Acceptance

- [x] `main-server/test/same-event-links.integration.test.ts`: the post with the header's date goes to the programme's first event.
- [x] Set B: b-008 and b-057 merged by the link rule.

## Comments

### Agent usage (2026-12-03)

- Agent time: about 2.5 h for P05-140 to P05-143 together (an estimate), one session (same-event-misses), no subagents.
- Tokens: the app does not report the split for this session. Estimate for the four tickets together: about 12M input, nearly all of it cache reads, about 0.4M cache writes, and about 120,000 output. Model calls for set B: USD 0.0585 through OpenRouter.

### Review of #1009 (2026-12-04)

Taking a linked Draft that only a Judgement read hid a publishable post behind a Draft that is never published: the link rule attached the post to it and the step finished. The link rule no longer takes such a Draft; the post goes on to the comparison, where the Draft is a candidate and a published session adopts it (`test/same-event-read-drafts.integration.test.ts`, "A post the rules read that links a Draft a Judgement read", which failed before). In evaluation B this changes b-008 only: the AI now merges it, and the three runs' figures are as before.
