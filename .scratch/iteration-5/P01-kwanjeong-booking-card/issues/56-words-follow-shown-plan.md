# 56: The sentence under the map is about the Plan on screen

Parent: [P01 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none. Releases: an app OTA update.

## What happens now

The user's check, 2026-12-01 (picture 286): he dragged the start of 수의대식당's lunch, and the card and the map label said "수의대식당 13:40", while the sentence under the map said "13:33에 동원관식당을 추천해요.". After a drag the app keeps the Plan the User moved on screen (`replaced`), but `recalculatedWords` built the sentence from the recalculated answer's first Plan.

## What changes

Once an answer is recalculated, the sentence speaks of the Plan on screen, for every kind that lists candidates:

- the reply's sentence stays when it names no other place and not the time the shown Plan had;
- otherwise one plain sentence of the shown Plan, with its time.

## Acceptance

- [x] `recalculated-words.unit`: picture 286's case and a sentence of the shown Plan kept, both failing before.
- [x] `meal-words.unit`: a recalculated answer on its second Plan, which had the reply's first place's sentence.

## Comments

### Agent usage (2026-12-01)

One Claude Code session (Opus 5.5, no subagents) built P01-56, P01-57 and P01-58 together, from 2026-12-01 04:05 to 06:35 KST, about 2.5 hours of agent time. The share below is an estimate by the work each took.

- Agent time: about 20 minutes (estimate).
- Tokens (this ticket's estimated share of the session's): input 60 uncached, with 10.8M cache reads and 62k cache writes; output 29k.
- The whole session: input 512 uncached, 80,777,365 cache reads, 463,384 cache writes; output 216,510.
