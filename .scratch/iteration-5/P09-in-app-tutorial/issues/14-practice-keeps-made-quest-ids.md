# 14: The Tour's Practice does not drop the kept ids of made Quests

Status: ready-for-human (built; waits for review)

Native files: none. Releases: an app OTA update only.

Spec: [../spec.md](../spec.md). Decision: ADR 0016.

## Why

The phone keeps the id of each Quest made from a Plan (`made-quest-ids.ts`), and drops the ids whose Quest a read of the User's Quests no longer holds (`useDropEnded` in `use-made-quests.ts`). In the Tour's Practice the User's Quests are examples, so every kept id looks ended and is removed from the phone. After the Tour, a live Quest made from a Plan has lost its line "… · 수락 0/1" on the map for good. Found in the review of PR 1054.

## What to build

- While Practice is on, a change of the kept ids changes only what the app holds, not what the phone keeps: neither a drop nor the id of a Quest made in Practice is written.
- What the app holds in Practice is in Practice's own query cache, which is gone when Practice ends; the screens then read the phone's ids again.

## Acceptance criteria

- [x] In Practice, a drop of every kept id leaves the phone's ids as they were (unit test).
- [x] In Practice, the id of a Quest made is not written to the phone (unit test).
- [x] Outside Practice, a drop and a new id are written as before (unit test).

## Comments

### Agent usage (2026-12-07)

- Agent time: about 20 minutes in one subagent session (an estimate).
- Tokens: not readable from inside the subagent session; the session that started it holds the counts.
