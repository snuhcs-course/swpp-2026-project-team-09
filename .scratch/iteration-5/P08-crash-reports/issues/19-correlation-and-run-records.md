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
  identified, so nothing of a User who did not choose it carries one.
- `screen` is the scrubbed route the root layout last told the layer (`noteScreen`).
- The SDK's queue is flushed when the app goes to the background.

### 2. Headers, and the main server's side

- The app's `call` sends `X-Session-Id` (while there is a session), `X-App-Release` (the Release tag, when the build
  has one) and `X-Context-Id` (whenever the request belongs to a tracked action) on every request.
- The middleware takes `X-Session-Id` only as a UUID and `X-App-Release` only as at most 64 characters of letters,
  digits, `.`, `_`, `/` and `-`; anything else is ignored. `request-context.ts` holds them.
- `UsageService` puts `session_id` and `app_release` beside `context_id` on an event sent for the request's own User.
  Another User's event sent during the request, and the minute check's events, carry none.
- `logger.ts` adds `context_id` and `session_id` to a JSON line, so that an event's ids find the request's lines, and
  through them its `req_id`.

### 3. Where an action began (app)

- Every tracked action has a `context_id` from its `_requested`: a friendship and a timetable import too, and their
  requests send it as `X-Context-Id`.
- Action events carry `entry`, a closed list: `assistant` (a button under an answer), `push` (a tapped notification),
  `invite_link`, `guide`, or the tab the action started under: `map`, `party_board`, `events`, `today`, `me`;
  `unknown` before any tab opened. `origin` stays as it is.
- A kept origin that no action took sends `assistant_origin_dropped` with `reason` `expired` or `tab_changed`.

### 4. A record of each model run (main server)

`POST /assistant/messages` sends one `assistant_run_completed` when its run ends, answered or not: the model and its
provider, the step count, the tools used (names of the chat's own tools only), the count of tool calls and of those
that failed, the whole time and the time inside tools, the last step's finish reason, the outcome, and how many
messages of the User the request held. It carries the request's `context_id`. It is a new event:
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
  line only, and a request is found from an event by `context_id` and `session_id` in the log.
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
- [ ] Every request carries `X-Session-Id` and `X-App-Release` when there is one, and `X-Context-Id` inside an action.
- [ ] The main server ignores a malformed `X-Session-Id` or `X-App-Release`.
- [ ] A main server event of the request's own User carries `session_id` and `app_release`; another User's does not.
- [ ] A JSON log line carries `context_id` and `session_id`.
- [ ] Every action event carries `entry`; friendship and timetable import events carry `context_id`.
- [ ] `assistant_origin_dropped` is sent once for an origin that expired or that a tab change forgot.
- [ ] `assistant_run_completed` is sent once per run, for an answer and for a failure, without delaying the answer.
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

### Agent usage (2026-12-06)

- Agent time: about 2 hours in one session of one agent, including waits for tests. It is an estimate.
- Tokens: about 23 M input, of which about 22.5 M cache reads and 0.45 M cache writes, and about 150 k output. No
  subagents. It is an estimate.
