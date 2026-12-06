# 21: Usage data: every feature can be judged in the beta, and a dictionary of every event

Parent: [P08 spec](../spec.md), [Correlation and run records](../spec.md#correlation-and-run-records)
Status: ready-for-human
Priority: must before the beta test's first day: an event added later is not filled in for the days before it.
Blocked by: None to merge. To send anything new: the privacy policy of ticket 20 as the published one, with its
consent version asked. Until then every gate below stays off.

Native files: none, and the fingerprint stays. No new dependency. No database migration. The app's part goes out over
the air, the main server's by a main server Release, in either order.

## What happens now

Ticket 19 joined the app's and the main server's events and recorded each model run. What the beta still cannot answer:

- what an Assistant answer was about, finer than its kind: a meal and a meeting are both `plan`, a seat and a room both
  `library`;
- what happens to a Quest after it is made: done, changed, left, ended;
- how the 행사 tab, the 파티 board, the 오늘 tab and the map are used beyond their screens being opened;
- how many pushes are sent, so that the pushes opened have no denominator;
- whether the Tour is taken, where it stops, and which tab tours are seen;
- how long the app takes to start and the map to be ready;
- there is no one list of every event.

## What to build

Every value is a count, a yes/no, a time, a random id or a word of a closed list, by its type. No name, title, note,
Place, coordinate, question or answer.

1. **The Assistant's topic.** `topic` and `topics` on `assistant_reply_completed` and `assistant_action_pressed`,
   `origin_topic` on `assistant_origin_dropped` and on the actions that start from an answer, and the answer's shape
   (`plans_offered`, `people`, `with_friends`, `no_plan`, `refusal_kind`). `answer_kind` stays as it is.
2. **A Quest's life.** The app: `quest_change_requested`, `_completed`, `_failed` around every request that changes a
   Quest the User holds, with the flow and the answer it started from. The main server: `quest_changed` once the
   change is committed, with `party` and `hours_since_made`.
3. **The 행사 tab.** `event_starred`, `events_filter_chosen`, `event_party_pressed`. The detail sheet's opening is
   `screen_viewed` since ticket 18.
4. **The 파티 board.** `party_post_viewed` with the viewer's part and the entry, `party_form_opened`.
5. **Push.** The main server: `push_sent` for each User of a push, with a random id the push carries; the app echoes
   it as `push_id` on `push_opened`.
6. **The 오늘 tab and the map.** `today_pressed`, `notice_pressed`, `map_marker_pressed`, each a fixed word.
7. **The Tour.** `tour_started`, `tour_step_reached`, `tour_ended`, `tab_tour_shown`, `tab_tour_ended`, worked out in
   `mobile/src/telemetry/tour.ts` from the state machine's moves, with one call in each of the Tour's files. An event
   sent in Practice carries `practice: true`.
8. **Performance.** `app_start_measured`, `map_ready_measured`, and `duration_ms` on the actions that had none, in
   JavaScript alone.
9. **The dictionary.** `docs/usage-events.md`, with a unit test on each side that fails when it and the registry
   disagree. `SCHEMA_VERSION` 3.

## The gates

The privacy policy on the main line names none of these. Each waits behind a gate of `POLICY`, off, named by the
paragraph of the revised "사용 기록" (ticket 20) it waits for. One change turns them on.

| Gate             | Side             | Sent while off | The revised policy's sentence                                              |
| ---------------- | ---------------- | -------------- | -------------------------------------------------------------------------- |
| `answerTopic`    | app              | nothing of it  | "AI 어시스턴트의 답이 무엇에 대한 것이었는지도 정해진 낱말 하나로 담겨요…" |
| `questLifecycle` | app, main server | nothing of it  | "일정과 파티를 만든 것, 완료한 것과 완료를 취소한 것, 고친 것…"            |
| `tabs`           | app              | nothing of it  | "행사에서는 상세 화면을 연 것, 별표를 누른 것, 고른 필터의 종류…"          |
| `pushSent`       | app, main server | nothing of it  | "SNU Now 서버는 푸시 알림을 보낸 것도 같은 방식으로 보내요…"               |
| `tour`           | app              | nothing of it  | "앱 둘러보기를 시작한 것, 어느 단계까지 갔는지…"                           |
| `performance`    | app              | nothing of it  | "앱이 켜지는 데 걸린 시간, 화면이 보이기까지 걸린 시간…"                   |

Sent from the merge on, with no gate: `schema_version` 3 in place of 2, on every app event. Nothing else changes for
an event of the main line, and the six charts of the dashboard "Beta" read what they read.

## Left out, and why

- **The survey card and the bug report button.** The revised policy names them; the app has neither, so there is no
  event.
- **Which Friend, which 파티, where.** Never sent: a press on the map tells the kind of thing pressed only.
- **Native start time.** The time before the bundle starts needs a native change, which would stop over-the-air
  updates.
- **The spec's ticket table** has no row for this ticket yet: the row for ticket 20 lands with its own pull request,
  and the two would meet on the same lines.

## Acceptance

- With every gate off, the events sent and their properties are the main line's, except `schema_version`.
- With a gate on, exactly its events and properties are added.
- A User who did not choose usage data sends nothing with every gate on, and a request that carried no flow carries
  none.
- The main server reads the account's consent for each new event.
- The dictionary's tests fail on an event or a property missing either way.

## Comments

### Progress (2026-12-06)

Built on the main line after ticket 19.

- **All of it behind gates.** The first draft sent the topic, the 파티 board's events and the Tour's without a gate.
  The revised policy (ticket 20) is not the published one yet, so each now waits behind its gate.
- **A change to a Quest for a User who chose no** carries no flow on its request, as before this ticket.
- **Found.** The actions' events are sent in the Tour's Practice with no event of the main server beside them, on the
  main line too. `practice: true` marks them once `tour` is on; until then a chart of task success counts them.
- **Not built.** The survey card's and the bug report button's events: the app has neither.
- **Checked.** Both projects: lint, typecheck, format check, the unit level. The main server's integration tests of
  usage, push, Quest done, leader, removals and steps (11 files). The app's usage integration tests (6 files). No device
  run.

### Agent usage (2026-12-06)

An estimate, from one agent session in its own worktree with no subagents:

- Agent time: about 5 hours of work, not counting waits for a person (there were none).
- Tokens: about 2.5 million of output; about 0.5 million of input written to the cache and about 150 million read from
  it, as each turn reads the conversation again; uncached input under 0.2 million. The session shows no exact
  counter, so these are rough.
