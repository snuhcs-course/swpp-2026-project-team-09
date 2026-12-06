# 11: The tabs' tours on examples, a step for earlier conversations, and a tab's tour that starts at once

Status: ready-for-human (built; waits for review)
Blocked by: 10.

Native files: none. Releases: an app OTA update only.

Spec: [../spec.md](../spec.md). Decision: ADR 0016, amended here. Words: `GLOSSARY.md`, "The Tour".

## Why

- The tabs' own tours ran on the User's own screens. A new User's tabs are empty, so 파티 had no 모집글 to light, 행사 no ☆ and no party line, and 오늘 nothing that waits for an answer. Ticket 10 only put such a step off to a later visit. The User who needs the tour most saw one or two steps of it.
- An alpha tester thought the AI keeps no history: nothing in the Tour says that a closed answer is kept, or where it is.
- A tab's tour started 1.2 s after its tab came to the front, whatever was on screen by then.

## What to build

- **A tab's tour runs in Practice.** When 파티, 행사, 오늘 or 내 정보 comes to the front and its tour is due, Practice starts at once, before the tab's own lists are drawn: the Practice client and story of the Tour, dated to the phone's day, with the User's own name. "예시 화면" shows from that frame on. Every step of the tab has its thing.
- **How it ends.** The last 다음, 건너뛰기, Android's back button, a press of the lit thing, or leaving the tab. Practice ends with it, the User's own tab comes back and every real list is fetched again. Nothing is saved, and nothing Practice asked reaches the main server; the calls that pass through in Practice are the same three (the Lobby, the User's position, the push registration).
- **A press of the lit thing opens nothing.** The thing is an example: its press ends the tour. (Until now the press went on to the thing, which was the User's own.)
- **One pass, seen at its end.** The steps are no longer chosen by what is on screen, and a tab counts as seen when its tour ends, however it ends. The phone still keeps a list of steps; a tab with a step unseen, as on a phone that kept single steps (ticket 10), is shown its whole tour once. "앱 둘러보기" in 내 정보 still replays a tab's tour, also the tab in front.
- **Only the tour's tab is drawn anew.** The tab's screen is drawn over Practice's query cache while its tour runs (`TabTourGround`, around each tab's screen), and over the real cache again at its end. The map and the other tabs are not drawn anew: the map keeps its conversations, an answer on its way, the Kakao map and the AI panel's state.
- **No real list under the mark, no example without it.** A real key fetched while Practice lasted was answered by Practice: by the tab as its tour started, or by a screen that stayed over the real cache. Each is emptied when Practice ends, so a screen shows its loading state, not an example, until the real list arrives. The Lobby is left.
- **A tab's tour waits for the timetable versions.** While a change of versions is queued or running, the tour does not start; it starts when the change has ended.
- **Practice's examples for the tabs.** 찾기 lists only the 모집글 of the story's people (the mock's Friends: 최유나, 김민준, 이서연). 오늘's 예약 shows the example bookings in Practice, never the User's own 관정도서관 bookings. The other steps' things were in the mock already: an invitation that waits (윤태오), today's Quests, one Global Event, the Timetable's classes.
- **A step on earlier conversations** in the Tour's chapter AI에게 묻기, after "+ 같이": it lights the answer's header control (the question with the history mark, anchor `answer.history`) and says "답을 닫아도 대화는 남아. 여기나 입력창 위 ‘이어서’를 누르면 다시 볼 수 있어." The Tour has 14 steps.
- **A tab's tour starts at once.** The fixed 1.2 s wait is gone. Practice starts as the tab comes to the front; the first step looks for its thing 300 ms later, and shows as soon as the thing is measured. A step whose thing is not there 1.2 s after that shows its bubble alone, as a step of the Tour does after 6 s.
- **Usage events.** No new event or property. `tab_tour_shown` and `tab_tour_ended` are sent while Practice is on, so they carry `practice: true`; the end is noted before Practice ends. The dictionary says 건너뛰기 where it said 그만하기.

## Acceptance criteria

- [x] A tab's tour starts Practice before its first step and ends it with its end (unit test of the tours, with a stand-in for Practice).
- [x] Practice lists a 모집글, a Global Event, a waiting invitation, a Quest of today, a booking, classes and Friends (unit test).
- [x] Practice's boards list only the story's people's 모집글 (unit test).
- [x] `tab_tour_shown` and `tab_tour_ended` carry `practice: true` in Practice (unit test).
- [x] Only the tour's tab is drawn anew, over Practice's cache, and a tour waits for a change of timetable versions (unit test of the tours).
- [ ] A conversation the map keeps, and an answer on its way, are there after a tab's tour (integration test `tab-tours-map-kept`; CI).
- [ ] On an empty account, each tab's tour lights every step under "예시 화면", asks the main server nothing but the three calls, and gives the User's own tab back, fetched anew (integration test; run on CI, see Comments).
- [ ] 건너뛰기, Android's back button, a press of the lit thing and leaving the tab each end the tour and Practice (integration test; CI).
- [ ] A replay of the tab in front, and of another tab, shows the whole tour (integration test; CI).
- [ ] The Tour passes with its new step, 14 steps (integration test; CI).

## Comments

### Built (2026-12-06)

- ADR 0016 is amended in place: Practice carries the tabs' tours, why, the option given up, and three consequences.
- Removed as dead: the choice of steps by what is on screen (`stepsAhead`, `nextStepOn`), the run's `whole` and `before`, `skip` apart from `end`, the fixed wait `SETTLE_MS`, the hole that let presses through (`through`, `Around`) and the anchors' touch listener (`listen`, `onTouchStart`).
- Leaving a tab in the middle of its tour counts the tab as seen now; ticket 10 kept its unseen steps for the next visit. With one pass there is no part of a tour to come back to, and the replay is one press away in 내 정보.
- The departments of the story's people (디자인학부, 컴퓨터공학부, 경영학과, 물리천문학부) and "컴퓨터공학부 공지" on the example event still show: they belong to invented people and to the mock's one event, as in the Tour. The mock's data files are unchanged.
- 내 정보 shows the User's own profile and 위치 공유 settings during its tour, since the Lobby is one of the three calls that pass through in Practice. The dim takes every press, so nothing there can be changed.
- The integration tests were not run on the developer's machine, by the owner's rule for this ticket: they run on CI, started by hand on the branch.

### Review of PR 1054 (2026-12-07)

- The first build put Practice's cache under every signed-in screen for a tab's tour too, by the key of the one `QueryClientProvider`. That remounted the map on a first visit of a tab: its conversations and an answer on its way were lost. Now Practice started by a tab's tour is "in place": the top provider keeps the real cache and its key, and the tab's own provider (`TabTourGround`) changes. The Tour's own Practice is as before.
- What stays over the real cache during a tab's tour still asks through the app's one client, so Practice answers it. The real cache's fetches are watched while Practice lasts, and those keys are reset at its end. The tab bar's badges come from the real cache, so they show the User's own counts under "예시 화면".
- The timetable versions' queue tells whether a change is queued or running (`versionsBusy`, `whenVersionsSettle`). Other changes of several calls that could be under way on a hidden screen when a tab's tour starts are not held back.
- The Maestro subflow `accept-invite.yaml` presses 건너뛰기 after 내 정보, if it is there.

### Agent usage (2026-12-06)

- Agent time: about 2.5 hours in one subagent session, including the waits for Jest and CI (an estimate).
- Tokens: not readable from inside the subagent session; the session that started it holds the counts.

### Agent usage (2026-12-07)

- Agent time: about 1 hour more in the same subagent session, for the review of PR 1054 (an estimate).
- Tokens: not readable from inside the subagent session; the session that started it holds the counts.
