# 19: Usage data: ids that join the app's and the main server's events, and a record of each model run

Parent: [P08 spec](../spec.md), [Correlation and run records](../spec.md#correlation-and-run-records)
Status: ready-for-agent
Priority: must before the beta test's first day: an event added later is not filled in for the days before it.
Blocked by: None. It builds on ticket 18, whose decisions stay: events only for a User who chose usage data, the
registries, `origin`, `context_id` and `turn`, and the consent version, which this ticket does not raise.

Native files: none, and the fingerprint stays. The app's part goes out over the air, the main server's by a main
server Release, in either order: a main server that does not know the new headers ignores them, and an app that sends
none gets events without the new properties.

## What happens now

- The app's events and the main server's meet on the User id only. `context_id` joins them for an action that started
  from an answer of the Assistant (`trackReply` and the flow actions of `trackAction`); a friendship and a timetable
  import carry none, and their requests send no `X-Context-Id`.
- The main server makes a request id and answers it as `X-Request-Id` (`request-context.middleware.ts`); the app does
  not read it. The main server's events carry no session, and its log lines carry `req_id` and `user_id` only.
- An app event does not say which screen it was sent on, nor which over-the-air update sent it.
- An action says which answer it started from (`origin`), and nothing for an action that started anywhere else.
- Production keeps nothing of a model run: `RunObserver` is bound only by the benchmark
  (`main-server/eval/run-observer.module.ts`), and the main server's `assistant_reply_completed` has no properties.
- `POST /assistant/answers`, a recalculated answer, sends no event of its own.

## What to build

### 1. The envelope (app)

Every app event also carries `session_id`, `screen`, `ota_update_id` and `schema_version` (2).

- `session_id` is the PostHog SDK's own session (`getSessionId()` of posthog-react-native 4.87.3): the same value the
  SDK already puts on every event as `$session_id`, a UUID that a pause of 30 minutes or a `reset()` replaces. A second
  session of our own would disagree with PostHog's session tables. It exists only while a User who chose usage data is
  identified, so nothing of a User who did not choose it carries one. `getSessionId()` writes the session's last time
  at each call, so it is called for an event only; a request reads the SDK's storage and writes nothing.
- `screen` is the scrubbed route the root layout last told the layer (`noteScreen`).
- The SDK's queue is flushed when the app goes to the background.

### 2. Headers, and the main server's side

- The app's `call` sends `X-Session-Id` (while there is a session) and `X-App-Release` (the Release tag, when the
  build has one), both only while usage data is sent, and `X-Context-Id` (whenever the request belongs to a tracked
  action, whatever the choice, as since ticket 18).
- The middleware takes `X-Session-Id` only as a UUID and `X-App-Release` only as at most 64 characters of letters,
  digits, `.`, `_`, `/` and `-`; anything else is ignored. `request-context.ts` holds them.
- `UsageService` puts `session_id` and `app_release` beside `context_id` on an event sent for the request's own User.
  Another User's event sent during the request, and the minute check's events, carry none.
- `logger.ts` can add `context_id` and `session_id` to a JSON line, so that an event's ids find the request's lines
  and through them its `req_id`. Built and off (`LOG_POLICY.flowAndSession`): see "Left out, and why".

### 3. Where an action began (app)

- Every tracked action can have a `context_id` from its `_requested`, a friendship and a timetable import too, sent
  as `X-Context-Id`. Built and off (`POLICY.flowOutsideAssistant`) for the two that had none, a friendship and a
  timetable import. See "Left out, and why".
- Action events carry `entry`, a closed list: `assistant` (a button under an answer), `push` (a tapped notification),
  `invite_link`, `guide`, or the tab the action started under: `map`, `party_board`, `events`, `today`, `me`;
  `unknown` before any tab opened. `origin` stays as it is.
- A kept origin that no action took sends `assistant_origin_dropped` with `reason` `expired` or `tab_changed`.

### 4. A record of each model run (main server)

`POST /assistant/messages` sends one `assistant_run_completed` when its run ends, answered or not: the outcome, the
whole time, and how many messages of the User the request held. Built and off: the model and its provider
(`POLICY.runModel`); the step count, the count of tool calls and of those that failed, the time inside tools and the
last step's finish reason (`POLICY.runSteps`); the tools used, by the names of the chat's own tools only
(`POLICY.toolNames`). It carries the request's `context_id`. It is a new event:
`assistant_reply_completed` counts answers with 200 and the dashboard reads it so, and a run that failed must be
recorded too. `POST /assistant/answers` runs no model and sends none.

A singleton `RunObserver` cannot tell two runs at once apart, so each run gets its own record, made by
`AssistantService`, which also tells the benchmark's observer when one is bound.

### 5. Small gaps (app)

`assistant_answer_requested`, `_completed` and `_failed` for a recalculated answer (`POST /assistant/answers`), with
the conversation's `context_id` and `turn`.

## Left out, and why

- **`request_id` on events, and token counts on the run record.** The privacy policy's part "사용 기록" names the
  account id, the session number and the flow number as the random numbers an event carries, and names no number for a
  request and no size of a question or an answer. Both are built behind `POLICY.requestId` and `POLICY.tokens`, which
  are off: nothing is sent until the policy's wording is decided. Until then the token counts are in the run's log
  line only.
- **A `context_id` for a friendship and a timetable import** (review of pull request 1044). The policy names a flow
  number for "AI 어시스턴트와의 대화 하나와 그 답에서 시작한 기능" only. Behind `POLICY.flowOutsideAssistant` (app),
  off: the two actions that had no `context_id` before this ticket have none on their events and send no
  `X-Context-Id`. What ticket 18 sends is unchanged: an `origin: none` 파티, plan or seat's booking keeps its fresh
  `context_id`, which the dashboards join on.
- **Open question, outside this ticket.** Whether that same sentence covers the `context_id` ticket 18 already sends
  for an `origin: none` action. It reads as covering a conversation and what starts from its answers; an action from
  no answer is neither. To settle with the policy's wording, not here.
- **The flow and the session on the main server's log lines.** The policy says usage data's ids are kept at PostHog and
  names no log of the main server; before this ticket the README said of `context_id` "It is never logged". Behind
  `LOG_POLICY.flowAndSession` (main server), off. With `request_id` off too, an event is matched with its request by
  the User id and the time.
- **The names of the tools a run used.** The policy names the answer's kind, not what the model looked up for it.
  Behind `POLICY.toolNames` (main server), off; the counts of calls and of failed calls are sent.
- **The run's model, and how it got to its answer** (review of pull request 1044). The policy names the Assistant's
  answer with its result, the time it took and which question of the flow it was; it names no model, no provider, no
  count of steps or tool calls, no time inside tools and no finish reason. Behind `POLICY.runModel` and
  `POLICY.runSteps` (main server), off: the event carries `outcome`, `total_ms` and `user_messages`.
- **The account's age.** `account_age_days`, the whole days since the User's first sign-in, on every main server
  event. Behind `POLICY.accountAge` (main server), off, and the first sign-in is not read while it is. The app holds
  no such date, and a User's row keeps none: the date is the first Session's, so no column and no migration.
- **Quest done and 파티 나가기.** The policy lists neither.
- **Tour events.** The Tour is in open pull requests; its events follow once they merge.
- **The event dictionary made from the registries, and the reconciliation chart.** Later tickets.

## Must not break

- No event for a User who did not choose usage data; no name, title, text, Place or coordinate in any event.
- `origin`, `context_id`, `turn` and every existing property keep their names and values.
- An old app (no headers) and an old main server (headers ignored) both keep working.
- An answer waits for nothing new, and nothing of usage data throws into a request.

## Acceptance criteria

- [ ] Every app event carries `session_id`, `screen`, `ota_update_id` and `schema_version`.
- [ ] The queue is flushed at a move to the background.
- [ ] A request carries `X-Session-Id` and `X-App-Release` when there is one and usage data is sent, and
      `X-Context-Id` inside an action.
- [ ] A request does not keep the SDK's session alive: after hours of requests with no event, the next event starts a
      new session.
- [ ] Of a User who did not choose usage data, a request carries what it carried on main, and the main server logs
      what it logged on main.
- [ ] The main server ignores a malformed `X-Session-Id` or `X-App-Release`.
- [ ] A main server event of the request's own User carries `session_id` and `app_release`; another User's does not.
- [ ] A JSON log line carries `context_id` and `session_id` once `LOG_POLICY.flowAndSession` is on, and neither before.
- [ ] Every action event carries `entry`; a friendship and a timetable import carry a `context_id` only once
      `POLICY.flowOutsideAssistant` is on; an `origin: none` 파티, plan or booking carries one as on main.
- [ ] `assistant_origin_dropped` is sent once for an origin that expired or that a tab change forgot.
- [ ] `assistant_run_completed` is sent once per run, for an answer and for a failure, without delaying the answer,
      with `outcome`, `total_ms` and `user_messages`, and each other value only once its gate is on.
- [ ] `account_age_days` is on a main server event only once `POLICY.accountAge` is on.
- [ ] In `src/assistant/` only `adapter.ts` imports the model library (ADR 0005).
- [ ] `assistant_answer_*` are sent for a recalculated answer.
- [ ] The registry tests of both sides hold for the new events.
- [ ] The READMEs' event tables list the new events and properties.

## Comments

### Progress (2026-12-06)

Built as one change, the tests first on each side.

- **The session.** The app reuses the PostHog SDK's session (`getSessionId()`, the value of `$session_id`) and makes
  none of its own, so PostHog's session tables and the `session_id` property agree. It exists only while usage data is
  sent, so `X-Session-Id` is never sent for a User who chose no.
- **The run record.** A new event, `assistant_run_completed`, and a record made for each run
  (`main-server/src/assistant/run-record.ts`). The time inside the model is not a property of its own: the tools of
  one step run together, so `total_ms` and `tool_ms` are sent and their difference is the least the model took.
- **Behind a gate, not sent.** `request_id` on events (`POLICY.requestId`, both sides) and a run's token counts
  (`POLICY.tokens`), as "Left out, and why" says. The token counts are on the run's log line.
- **Not built.** Quest done and 파티 나가기 events (the policy lists neither). The Tour's events follow once pull
  requests 1040, 1041 and 1043 merge.
- **Checked.** Lint, typecheck and format of both projects; the main server's changed unit and integration tests; the
  app's unit tests and its usage, telemetry, push, invite, timetable import and consent integration tests. No device
  run: the shared emulator was in use by other sessions. The joined ids were read from the two integration tests'
  captured events instead (`usage-correlation.integration.test`, each side).

### Review of pull request 1044 (2026-12-06)

The review asked that no value go beyond the privacy policy's sentences. Every new value was read against them again.
Three more gates, all off: `POLICY.flowOutsideAssistant` (app), `LOG_POLICY.flowAndSession` and `POLICY.toolNames`
(main server), as "Left out, and why" says. Judged covered and still sent: `session_id` ("앱을 한 번 쓰는 동안의
무작위 세션 번호", and the main server sends "같은 방식으로"), `screen` ("연 화면의 이름(주소에서 id를 지운 것)"),
`ota_update_id` and `app_release` ("앱의 이름·버전·빌드 번호"), `entry` (the fixed word of a listed action, as `how`
is), the run's model and provider (words about the server, not the User), its steps, times, finish and outcome ("답이
오기까지 걸린 시간", "완료, 또는 실패와 그 이유"), and `user_messages` ("그 흐름에서 몇 번째 질문인지").

A first commit for the review (c20a37fc9) had also taken away the fresh `context_id` of an `origin: none` action,
which main sends since ticket 18. The next commit restores it: the gate covers only what this ticket added.

### Review of pull request 1044, second round (2026-12-06)

Four threads of the second review, answered in a new pull request that carries 1044's commits and these fixes
(nothing is pushed to a pull request after its approval).

- **`run-record.ts` imported the model library**, which ADR 0005 keeps to `adapter.ts`. `adapter.ts` now says whether
  an error is the provider's (`isModelFailure`), and `run-record.ts` imports nothing of the library. The run
  observer's types moved, as they were, to `run-observer.ts`, which keeps `adapter.ts` inside the lint's 300 lines;
  `adapter.ts` still exports them. A unit test reads `src/assistant/` and fails when a file other than `adapter.ts`
  imports the library.
- **A request kept the SDK's session alive.** Checked in the installed @posthog/core 1.69.2: `getSessionId()` writes
  `SessionLastTimestamp` at every call. `requestTies()` called it for every request, so the position upload every 30
  seconds in the background held one session until the 24 hours' cap. A request now reads the SDK's storage
  (`getPersistedProperty`: the id, the start and the last time) and writes nothing, and names no session once the
  stored one is past 30 minutes since the last event or 24 hours since its start. The test stand-in now keeps a
  session as the SDK does, and `usage-session.unit.test.ts` runs 3 hours of requests every 30 seconds and finds a new
  session on the next event; it fails on the code before the fix.
- **`context_id` on the log lines of a User who chose no usage data.** With `LOG_POLICY.flowAndSession` off nothing
  was written, and a test pinned it. Two things were still new for such a User and are taken away: the request's
  `X-App-Release` header (now sent only while usage data is sent), and the run's log line (now written only for a
  request that names a session). Once the log gate is on, a request with no session gets neither id, so the flow of a
  User who chose no is never logged. A fact, unchanged: `X-Context-Id` is sent whatever the choice, as on main since
  ticket 18; the main server uses it for events only, which it sends only after reading the account's consent.
- **The run's fields the policy does not name.** Two more gates, off: `POLICY.runModel` (`model`, `via`) and
  `POLICY.runSteps` (`steps`, `tool_calls`, `tool_errors`, `tool_ms`, `finish`). Sent: `outcome`, `total_ms`,
  `user_messages`.
- **Added, gated:** `account_age_days` behind `POLICY.accountAge`, on the main server's events, as "Left out, and why"
  says.
- **Checked.** Lint, typecheck and format of both projects; the main server's changed and new unit and integration
  tests; the app's unit tests of the usage layer and of the requests' headers, and its usage integration tests. No
  device run.

### Agent usage (2026-12-06)

- Agent time: about 2 hours in one session of one agent, including waits for tests. It is an estimate.
- Tokens: about 23 M input, of which about 22.5 M cache reads and 0.45 M cache writes, and about 150 k output. No
  subagents. It is an estimate.
- The review's changes: about 40 minutes more, and about 6 M input (nearly all cache reads) and 40 k output. It is an
  estimate.
- The second review's changes, in a new pull request: about 2 hours 30 minutes more in one session of one agent, most
  of it waiting for tests on a loaded machine, and about 9 M input (nearly all cache reads, about 0.3 M cache writes)
  and 90 k output. No subagents. It is an estimate.
