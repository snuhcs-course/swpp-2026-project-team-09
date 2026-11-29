# 93: Events and 파티 answers in the frame (server)

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none. Migration: none. Releases: the main server first, then the app. Every new field is optional, and today's released app keeps working with this server (see the PR's notes).

## What it does

The server side of the events (행사) and 파티 answers brought to the level of the meal and study answers, built ahead of the app half and reviewed in four server rounds (PASS):

1. An app that says `answer` + `events` + `meet` is given no chat card tool of an event or a 파티. Searches plan on the map (planEvents / planQuests), "모집해 줘" goes to a search, then planQuests or planNewQuest, and proposeQuest only changes a 파티 made with an old card. Every other app's prompt is byte-identical.
2. An events or 파티 answer's scene lists every Plan as pick or candidate, with `order` and `planId`.
3. Events come soonest first, an event over several days after the day's events, a clash last. An event over several days is open each day within its hours.
4. "내 파티 일정" is answered from the Party the User is in (`[In a 파티: …]` and findDay).
5. A none: today's events all over → 내일로, through one function with the meal. A search with no fit still draws its request's no-plan answer. One rule for a 파티 search that finds none, and `noPlan.recruit` for the app's 새로 모집.
6. A new 파티 takes `capacity` and `joinPolicy` ("6명", "승인제로"). A full 파티 is a dropped place ("자리가 다 찼어요").
7. Steps, every kind: a step that can move right before a step at a fixed time ends in time to walk there.

Each commit's body has its was/now table.

## Comments

### Agent usage (2026-11-29)

- Agent time: about 9 hours over 2026-11-28 and 11-29 in this session (an estimate), with no subagents. The app half and the reviewer were other sessions and are not counted here.
- Tokens: not measured. The session could not read its own token totals, so none are given.
