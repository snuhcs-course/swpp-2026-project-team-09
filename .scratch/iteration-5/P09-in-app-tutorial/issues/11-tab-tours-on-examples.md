# 11: A step for earlier conversations, and a tab's tour that starts at once (the tabs' tours on examples: not taken)

Status: ready-for-human (built; waits for review)
Blocked by: 10.

Native files: none. Releases: an app OTA update only.

Spec: [../spec.md](../spec.md). Decision: ADR 0016, an option added. Words: `GLOSSARY.md`, "The Tour".

## Why

- An alpha tester thought the AI keeps no history: nothing in the Tour says that a closed answer is kept, or where it is.
- A tab's tour started 1.2 s after its tab came to the front, whatever was on screen by then.
- The tabs' own tours run on the User's own screens. A new User's tabs are empty, so 파티 has no 모집글 to light, 행사 no ☆ and no party line, and 오늘 nothing that waits for an answer. This ticket set out to run them on examples, in Practice. That part was built and taken out again: see "Not taken".

## What was built

- **A step on earlier conversations** in the Tour's chapter AI에게 묻기, after "+ 같이": it lights the answer's header control (the question with the history mark, anchor `answer.history`) and says "답을 닫아도 대화는 남아. 여기나 입력창 위 ‘이어서’를 누르면 다시 볼 수 있어." The Tour has 14 steps.
- **A tab's tour starts at once.** The fixed 1.2 s wait is gone. From 300 ms after the tab came to the front, the tour starts as soon as the thing of its first step, the first not seen, is on screen. At 1.2 s it starts in any case, with the things that are there by then, as before. One visit for each stay on the tab.
- **Maestro.** The subflow `accept-invite.yaml` presses 건너뛰기 after 내 정보, if it is there: 내 정보's tour shows on the tab's first visit.

Everything else about the tabs' tours is as ticket 10 left it: they run on the User's own data with no "예시 화면", a step whose thing is missing waits for a later visit, and a press of the lit thing goes on to the thing.

## Not taken: the tabs' tours on examples

Practice is one switch on the app's one client (`apiClient`), and it was built for the Tour, which draws every signed-in screen anew over Practice's own query cache. Two ways to use it for a tab's tour were built, and each loses something.

- **Every screen drawn anew, as the Tour does.** The map is remounted on a tab's first visit, so what it holds as state is lost: the Assistant's conversations, an answer on its way, the Kakao map and the AI panel's state.
- **Only the tour's tab drawn anew.** The map stays mounted over the real cache while the switch is on, so Practice answers the map too.
  - The tab's own queries subscribe over the real cache before the tab is drawn anew, and a live update refetches the map's lists; both are answered by Practice.
  - With example Friends in the real list, the first-run friend card is answered and removed from the phone. With the example Quests, the kept ids of made Quests look ended and are dropped. Neither comes back.
  - Calls that are not queries are answered by Practice as well, such as the walking routes asked for when an answer arrives during the tour.

It needs Practice chosen per screen, not by one switch: a change of its own, with its own ticket. ADR 0016 records the option and why it was not taken.

## Acceptance criteria

- [x] The Tour passes with its new step, 14 steps (integration tests `tour`, `usage-set-up-steps`).
- [x] A tab's tour starts once its first thing is on screen, from 300 ms after the tab came to the front (integration test `tab-tours`), and wants first the first step not seen (unit test `tab-tours`).
- [x] The tabs' tours behave as before otherwise (integration test `tab-tours`, as on `main`).

## Comments

### Built (2026-12-06)

- The first build ran the tabs' tours in Practice, every screen drawn anew, with a 300 ms start, the step on earlier conversations and ADR 0016 amended.

### Review of PR 1054 (2026-12-07)

- The review found the map's state lost on a tab's first visit. A second build drew only the tour's tab anew; the review then found the two losses on the phone named above.
- Practice was taken out of the tabs' tours. The files of the tabs' tours are as on `main` again, but for the start. A wait for a change of timetable versions, added for Practice, went with it: without Practice nothing is written elsewhere.
- The kept ids of made Quests can be dropped during the Tour's own Practice on `main` already. That has its own pull request.

### Agent usage (2026-12-06)

- Agent time: about 2.5 hours in one subagent session, including the waits for Jest and CI (an estimate).
- Tokens: not readable from inside the subagent session; the session that started it holds the counts.

### Agent usage (2026-12-07)

- Agent time: about 2.5 hours more in the same subagent session, for the two rounds of review and taking Practice out (an estimate).
- Tokens: not readable from inside the subagent session; the session that started it holds the counts.
