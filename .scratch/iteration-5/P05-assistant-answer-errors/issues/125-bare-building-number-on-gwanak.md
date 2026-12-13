# 125: A place written as a building number alone is the Gwanak building of that number

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none. Releases: the main server only.

## What happens now

The rules publish a collected session only when its place names one Place (`isReadByRules` in `collected-posts.service.ts`). They read the place with no campus, so a place that writes a building number without 서울대, "21동 113호" or "906동 3층 세미나실", names no Place and waits for the Judgement, which reads the same place on the Source's campus default and finds the building. Set C's development part has 13 such extra.snu sittings and one SNU Now sitting.

## What changes

|                                                                                       | Was                                    | Now                                                                                                                                                  |
| ------------------------------------------------------------------------------------- | -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| The rules' reading of a place                                                         | `namedPlace(place, places)`, no campus | `ruleReading(source, session, places)`: `namedPlace` with the Source's `campusDefault` (Gwanak for both), as the Judgement's `placeMatches` reads it |
| "21동 113호", "906동 3층 세미나실"                                                    | No Place: a Draft for the Judgement    | 21동, 906동: published by the rules                                                                                                                  |
| "체육관 2층" (a generic name with a floor or a room only)                             | No Place                               | 71동, as the Judgement already reads it                                                                                                              |
| A place that names another campus, a hospital, another university, a district, a flat | No Place                               | No Place, unchanged (`ELSEWHERE`)                                                                                                                    |
| "한빛고등학교 체육관" (a generic name after another facility)                         | No Place                               | No Place, unchanged                                                                                                                                  |
| The evaluation's reading (`eval/collection/read-post.ts`)                             | Its own copy of the old reading        | `ruleReading`, the same function                                                                                                                     |

No model is involved. Stored sessions are not read again: the change applies to posts collected after the Release.

## Measured: set C, development part, rules alone (`SET_C_PART=development pnpm eval:collection:c`)

| Policy time-and-place | Published right | Found | Wrong | Events found |
| --------------------- | --------------- | ----- | ----- | ------------ |
| Before                | 9/11            | 9/62  | 2     | 11/54        |
| After                 | 23/25           | 23/62 | 2     | 18/54        |

The two wrong ones are the same before and after: c-024 (the gold takes registration, 13:30, as the start) and c-068 ("인문관 6동" read by number), both label doubts in the README.

## Acceptance

- [x] `main-server/test/rule-reading.unit.test.ts`: a bare building number on each Source → the Gwanak building, read by the rules; with a floor and a room; on another campus → none; with no time of day → its Place, not read by the rules; a generic name with a floor → its building; after another facility → none. Five of the seven failed before the change.
- [x] `main-server/test/global-events.ts` (used by `global-events.integration.test.ts`): `302동 105호` names 302동; `체육관 2층` and `75동 1층 역사기록관` left the no-Place list (they name 71동 and 75동 now), `한빛고등학교 체육관 2층` took their place. Updated by reading, not run.
- [x] `main-server/README.md`'s place rules say the Source's campus.

## Comments

### Agent usage (2026-12-03)

- Agent time: tickets 125 to 130 were done together in one session, about 1 h 20 min of agent work in all (20:35–21:55 KST, an estimate that includes waiting on test runs), no subagents. Split evenly, about 13 min a ticket.
- Tokens: the app does not report the input/output split or the cache reads and writes for this session. Estimate for the six together: about 25M input, nearly all cache reads, about 1M cache writes, and about 150,000 output.
- Model calls of the evaluation (ticket 128 only): USD 0.031, Haiku 5.5 through OpenRouter, 42 calls.
