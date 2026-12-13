# 141: Drafts a Judgement read are same-event candidates, and a published session takes them

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none.

## What happens now

A session is compared only with published events, Drafts an Administrator made, and Drafts the rules read. A Draft whose time a Judgement read but whose place named no Place stays out, so the same event posted later on the other Source is never compared with it. In set B this is the first cause of 16 of the 32 true pairs missed.

## What changes

|                                                                   | Was                                                         | Now                                                                                                                                                                                                         |
| ----------------------------------------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Candidates                                                        | Published, an Administrator's Drafts, Drafts the rules read | Also a Draft whose own session no rule read, not held, of a post through the step, whose stored Judgement session for it passes the checks a comparison needs (`verdictOf(...).comparable`, ADR 0014's bar) |
| A later session that will be published, matched with such a Draft | —                                                           | Published as its own event, and the Draft's session moves to it (`adoptDraft`): a publishable post is never hidden behind a Draft. A Draft an Administrator changed meanwhile stays                         |
| A later session that will not be published either                 | —                                                           | Attached to the Draft on ADR 0014's terms, as to any candidate                                                                                                                                              |
| Two new posts of one Collection, the first such a Draft           | Two Drafts                                                  | One: the first stays, the second comes to it                                                                                                                                                                |

## Acceptance

- [x] `main-server/test/same-event-read-drafts.integration.test.ts`: a later unplaced session goes to the Draft; a later publishable one is published and takes the Draft; two new posts of one Collection end as one.
- [x] Set B: pairs reached 10/32 → 26/32, no wrong merge with 140.

## Comments

### Agent usage (2026-12-03)

- Agent time: about 2.5 h for P05-140 to P05-143 together (an estimate), one session (same-event-misses), no subagents.
- Tokens: the app does not report the split for this session. Estimate for the four tickets together: about 12M input, nearly all of it cache reads, about 0.4M cache writes, and about 120,000 output. Model calls for set B: USD 0.0585 through OpenRouter.
