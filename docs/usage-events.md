# Usage events

Every event SNU Now sends to PostHog, from the app and from the main server: its name, when it is sent, each property
with its type and the words it may hold, the beta plan's metric it serves, and the gate it waits behind, if any, with
whether that gate is on and from which version of the consent. The two registries are the source:
`mobile/src/telemetry/events.ts` (with `feature-events.ts`) and `main-server/src/usage/usage-events.ts`. A unit test on
each side fails when a registry and this file disagree on an event's name or on a property's, or when the Gates table
and the code disagree on whether a gate is on (`mobile/__tests__/telemetry/usage-dictionary.unit.test.ts`,
`main-server/test/usage-dictionary.unit.test.ts`), so a change to an event or to a gate is a change to this file too.

## Rules

- Events are sent only for a User whose account chose usage data (사용 기록 보내기). The app sends nothing before that
  choice and nothing after it is turned off; the main server reads the account's consent for each event.
- A property is a count, a yes/no, a time (milliseconds, whole minutes or whole hours), a random id, or a word of a
  closed list. Never a name, a title, a note, a Place, a coordinate, a question or an answer.
- **Gate.** A value the privacy policy of consent version 2 does not name waits behind a switch of `POLICY`, in
  `mobile/src/telemetry/policy.ts` or `main-server/src/usage/usage-events.ts`. An event with a gate is not sent at all
  while the gate holds it; a property with a gate is left out. "Gate: none" means sent for every User who chose usage
  data, as before the gates. A property table names each property's gate; the Gates table tells whether it is on.
- **Consent version.** A gate that is on releases its values only for a User whose stored consent is version 3 or
  later with usage data chosen: version 3 is the first whose privacy policy names them (`POLICY_CONSENT` in the app,
  `POLICY_CONSENT_VERSION` on the main server). The app reads the phone's copy of the consent (`released` in
  `mobile/src/telemetry/usage.ts`), the main server the account's row (`released` and `releasedProperties` in
  `usage-events.ts`, applied in `UsageService.send`). The code's `CONSENT_VERSION` is 3, so for a User whose
  consent is version 2 neither side sends anything, of the gates or of anything else, until the account agrees again:
  the app's `usageChosen` asks for the current version, and the main server's `usageMayBeSent` for 3 or later.
- A gate that is off holds a value no version of the policy names. It is turned on only after the policy gains the
  sentence the Gates table asks for and `POLICY_CONSENT` is raised to that version.
- **Metric.** O1, O2, O3 and the sections are the Beta Testing Plan's, as the P08 spec's "Beta additions" lists them.
- `schema_version` is 3 (`SCHEMA_VERSION`): 2 since every app event carries the envelope, 3 since the events of P08
  ticket 21.

## Gates

The paragraphs are those of the privacy policy's "사용 기록" part in consent version 3, counted from 1.

| Gate                   | Side             | State | From consent version | What it releases                                                                                                                                                  | The policy's sentence                                                                                                                                                                                                              |
| ---------------------- | ---------------- | ----- | -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `requestId`            | app, main server | on    | 3                    | `request_id` on an event                                                                                                                                          | 22: "앱이 서버에 보낸 요청 하나하나에 서버가 붙이는 무작위 번호도 사용 기록에 담겨요"                                                                                                                                              |
| `flowOutsideAssistant` | app              | on    | 3                    | `context_id` of a friendship and a timetable import, on the events and on their requests                                                                          | 20: "기능 하나를 쓰는 흐름마다 붙는 무작위 번호도 담겨요"                                                                                                                                                                          |
| `answerTopic`          | app              | on    | 3                    | `topic`, `origin_topic`, and an answer's `plans_offered`, `people`, `with_friends`                                                                                | 7: "AI 어시스턴트의 답이 무엇에 대한 것이었는지도 정해진 낱말 하나로 담겨요", with the answer's shape "수와 예·아니요로"                                                                                                           |
| `answerDetail`         | app              | off   | none yet             | `topics` (every topic of an answer, a list), `no_plan`, `refusal_kind` (two words)                                                                                | None. Paragraph 7 names one word for an answer, and its shape in counts and yes/no. Needs a sentence that an answer's every topic, the reason it has no plan and the kind of a refusal are sent as fixed words                     |
| `questLifecycle`       | app, main server | on    | 3                    | `quest_change_*` (app), `quest_changed` (main server), but for what `questMembers` holds                                                                          | 8: "일정과 파티를 만든 것, 완료한 것과 완료를 취소한 것, 고친 것, 지우거나 취소한 것, 파티에서 나간 것, 그리고 그것이 만든 뒤 얼마나 지나서였는지도 담겨요"                                                                        |
| `questMembers`         | app, main server | off   | none yet             | `quest_change_*` with `change` `member_removed` or `handed_over` (app), `quest_changed` with `change` `removed` (main server)                                     | None. Paragraph 8 names a leaving, not a removal or a handing over. Needs a sentence that the Leader's removing a member and handing the Quest over are sent                                                                       |
| `tabs`                 | app              | on    | 3                    | `event_starred`, `events_filter_chosen`, `event_party_pressed`, `party_post_viewed`, `party_form_opened`, `today_pressed`, `notice_pressed`, `map_marker_pressed` | 9: "행사에서는 상세 화면을 연 것, 별표를 누른 것…"; `notice_pressed` also 16                                                                                                                                                       |
| `partyStanding`        | app              | off   | none yet             | `viewer` on `party_post_viewed`, and `event_party_pressed` with `what` `own`                                                                                      | None. Paragraph 9 names 같이 갈 사람 찾기 pressed and a 모집글 opened. Needs a sentence that what the User is to a 파티 they open, and opening their own 파티 of an event, are sent                                                |
| `pushSent`             | app, main server | on    | 3                    | `push_sent` and the random id in a push's data (main server), `push_id` on `push_opened` (app)                                                                    | 10: "알림의 종류와 보내기에 성공했는지예요. 보낸 알림과 그 알림을 눌러 연 것을 잇는 무작위 번호도 담겨요"                                                                                                                          |
| `pushDevices`          | main server      | off   | none yet             | `devices` on `push_sent`                                                                                                                                          | None. Paragraph 10 names the kind and whether sending worked. Needs a sentence that the number of phones a push was sent to is sent                                                                                                |
| `tour`                 | app              | on    | 3                    | `tour_*`, `tab_tour_*`, and `practice` on an event sent in the Tour's Practice                                                                                    | 11: "앱 둘러보기를 시작한 것, 어느 단계까지 갔는지…"                                                                                                                                                                               |
| `performance`          | app              | on    | 3                    | `app_start_measured`, `map_ready_measured`, and `duration_ms` on the actions that had none                                                                        | 12: "앱이 켜지는 데 걸린 시간, 화면이 보이기까지 걸린 시간…"                                                                                                                                                                       |
| `toolNames`            | main server      | on    | 3                    | `tools` of a run                                                                                                                                                  | 13: "AI 어시스턴트가 답을 만들려고 무엇을 찾아봤는지의 종류도 담겨요 … 종류의 이름만 담기고"                                                                                                                                       |
| `runModel`             | main server      | on    | 3                    | `model`, `via` of a run                                                                                                                                           | 14: "어느 AI 모델이 어느 제공사를 거쳐 답했는지도 담겨요"; the model's name also 13                                                                                                                                                |
| `runSteps`             | main server      | on    | 3                    | `steps`, `tool_calls`, `tool_errors`, `tool_ms`, `finish` of a run                                                                                                | 14: "답 하나를 만드는 데 AI 모델을 몇 번 불렀는지, 몇 번 찾아봤고 그중 몇 번이 실패했는지"                                                                                                                                         |
| `tokens`               | main server      | on    | 3                    | a run's token counts                                                                                                                                              | 15: "AI 어시스턴트에게 보낸 내용과 받은 답의 크기도 담겨요 … 토큰의 개수로, 숫자 하나씩이에요"                                                                                                                                     |
| `accountAge`           | main server      | on    | 3                    | `account_age_days` on every main server event                                                                                                                     | 23: "계정을 만든 뒤 며칠이 지났는지도 담겨요"                                                                                                                                                                                      |
| `flowAndSession`       | main server      | on    | 3                    | `context_id` and `session_id` on a request's log lines (`LOG_POLICY` in `main-server/src/common/logger.ts`); no event                                             | 24: "SNU Now 서버는 이 두 번호를 그 요청의 서버 기록(로그)에도 적어요". Only for a request that names a session, of a User whose consent is version 3 with usage data chosen; 25 holds, since a User who chose no sends no session |

The survey card and the bug report button the policy names (16, 17) do not exist in the app, so they have no event.

While `pushDevices` is off, `delivered: false` on `push_sent` tells both a push Expo refused and a User with no device.

## Leaving the Tour's Practice out of a chart

The Tour's Practice runs the app on its own made-up data, and the main server hears none of it. Every app event sent
while the Practice is on carries `practice: true`, whatever the event (`common()` in `usage.ts`; the `tour` gate), so
the events of the Practice can be told from real use:

- In a PostHog insight, add the filter "`practice` is not set" to every app event the chart counts. `practice` is
  never `false`: an event outside the Practice has no such property, so "`practice` ≠ true" also works and
  "`practice` = false" matches nothing.
- Every app event sent while `CONSENT_VERSION` is 3 is of a User whose consent is version 3, so each one sent in the
  Practice has the mark. An event sent before version 3 became the app's has none and cannot be left out this way:
  for a chart that must be exact, start the chart at the day version 3 became the app's.
- `tour_started`, `tour_step_reached` and `tour_ended` are the Tour's own and are sent around the Practice as well as
  in it: do not filter them by `practice`.
- Main server events never carry `practice`: nothing in the Practice reaches the main server.

## Every app event carries

Added by the layer (`CommonProperties`), beside the event's own properties.

| Property          | Type                        | Values                                                           | What it is                                                                                                       | Gate   |
| ----------------- | --------------------------- | ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------ |
| `source`          | word                        | `app`                                                            | Which side sent it                                                                                               |        |
| `app_version`     | word                        | the app's version, such as `1.0.4`                               | The native build's version                                                                                       |        |
| `release_tag`     | word                        | the Release's tag, or `none`                                     | The Release the JavaScript came from                                                                             |        |
| `release_commit`  | word                        | a commit's hash, or `none`                                       | That Release's commit                                                                                            |        |
| `runtime_version` | word                        | the native fingerprint                                           | The native part the JavaScript runs on                                                                           |        |
| `platform`        | word                        | `android`, `ios`                                                 | The phone's system                                                                                               |        |
| `ota_update_id`   | word                        | the over-the-air update's id, or `none`                          | The update the JavaScript came from                                                                              |        |
| `schema_version`  | number                      | `3`                                                              | The version of the events' shape                                                                                 |        |
| `session_id`      | random id (may be left out) |                                                                  | The PostHog SDK's own session, one use of the app                                                                |        |
| `screen`          | word (may be left out)      | a route with every id as `:id` and no query, such as `/room/:id` | The screen the event was sent on                                                                                 |        |
| `practice`        | yes (may be left out)       |                                                                  | The event was sent in Practice, the Tour's or a tab's tour's: it tells of Practice's data, unheard by the server | `tour` |

PostHog's SDK adds its own properties of the device (maker, model, OS version, screen size) and its `$session_id`.

## Every main server event carries

Added by `UsageService`, beside the event's own properties.

| Property           | Type                        | Values                | What it is                                                                                    | Gate         |
| ------------------ | --------------------------- | --------------------- | --------------------------------------------------------------------------------------------- | ------------ |
| `source`           | word                        | `server`              | Which side sent it                                                                            |              |
| `context_id`       | random id (may be left out) |                       | The app's flow, from the request's `X-Context-Id`; only on an event of the request's own User |              |
| `session_id`       | random id (may be left out) |                       | The app's session, from `X-Session-Id`; only on an event of the request's own User            |              |
| `app_release`      | word (may be left out)      | the app's Release tag | From `X-App-Release`; only on an event of the request's own User                              |              |
| `request_id`       | random id (may be left out) |                       | The request's id                                                                              | `requestId`  |
| `account_age_days` | number (may be left out)    |                       | Whole days since the User's first sign-in                                                     | `accountAge` |

## App events

Source: the app (`source: app`).

### `app_opened`

- When: Sending starts for a signed-in User who chose usage data, and each time the app comes back to the foreground.
- Metric: O1 reach; active Users per day
- Gate: none, sent for every User who chose usage data

No property of its own.

### `screen_viewed`

- When: The screen showing changes (the root layout tells its route), and a sheet that is no route opens: the 행사 detail and 파티 찾기 sheets, 찾기's 모집글 and join sheets.
- Metric: O1 tab reach 60%
- Gate: none, sent for every User who chose usage data

| Property | Type | Values                                                           | What it is         | Gate |
| -------- | ---- | ---------------------------------------------------------------- | ------------------ | ---- |
| `route`  | word | a route with every id as `:id` and no query, such as `/room/:id` | The scrubbed route |      |

### `assistant_reply_requested`

- When: Before POST /assistant/messages.
- Metric: O2 delivery rate and answer time; section 4
- Gate: none, sent for every User who chose usage data

| Property     | Type      | Values | What it is                                 | Gate |
| ------------ | --------- | ------ | ------------------------------------------ | ---- |
| `context_id` | random id |        | The flow's random id, made on the phone    |      |
| `turn`       | number    |        | Which question of the conversation, from 1 |      |

### `assistant_reply_completed`

- When: The Assistant's reply reached the phone.
- Metric: O2 actionable answers; answer time by kind and by topic
- Gate: none, sent for every User who chose usage data

| Property        | Type                            | Values                                                                                                                                                                                                                                                      | What it is                                                | Gate                                   |
| --------------- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- | -------------------------------------- |
| `context_id`    | random id                       |                                                                                                                                                                                                                                                             | The flow's random id, made on the phone                   |                                        |
| `turn`          | number                          |                                                                                                                                                                                                                                                             | Which question of the conversation, from 1                |                                        |
| `request_id`    | random id (may be left out)     |                                                                                                                                                                                                                                                             | The main server's id of the request that answered         | `requestId`                            |
| `topic`         | word (may be left out)          | `meal`, `meet`, `study`, `library_seat`, `library_room`, `library_bookings`, `party_find`, `party_new`, `event`, `guide`, `lookup_way`, `lookup_friend`, `lookup_menu`, `lookup_place`, `lookup_day`, `lookup_tutorial`, `lookup_study`, `refusal`, `other` | The answer's first topic, from its shape                  | `answerTopic`                          |
| `topics`        | list of words (may be left out) | `meal`, `meet`, `study`, `library_seat`, `library_room`, `library_bookings`, `party_find`, `party_new`, `event`, `guide`, `lookup_way`, `lookup_friend`, `lookup_menu`, `lookup_place`, `lookup_day`, `lookup_tutorial`, `lookup_study`, `refusal`, `other` | All its topics in the reply's order, each once            | `answerTopic` and `answerDetail` (off) |
| `plans_offered` | number (may be left out)        |                                                                                                                                                                                                                                                             | The Plans of the reply's first answer                     | `answerTopic`                          |
| `people`        | number (may be left out)        |                                                                                                                                                                                                                                                             | The people those Plans are for, the asker among them      | `answerTopic`                          |
| `with_friends`  | yes/no (may be left out)        |                                                                                                                                                                                                                                                             | `people` is more than the asker                           | `answerTopic`                          |
| `no_plan`       | word (may be left out)          | `no_menu`, `no_shared_time`, `no_fit`                                                                                                                                                                                                                       | Why the answer has no Plan                                | `answerTopic` and `answerDetail` (off) |
| `refusal_kind`  | word (may be left out)          | `off-campus`, `general-work`, `vague`, `not-a-friend`, `past-location`, `who-looked`, `others-sharing`, `not-understood`, `not-watched-friend`, `not-watched-shuttle`, `which-friend`, `course-and-room`, `other-library`, `for-someone-else`               | The kind of a refusal, the main server's word             | `answerTopic` and `answerDetail` (off) |
| `answer_kind`   | word                            | `plan`, `party`, `event`, `lookup`, `study`, `library`, `fresh_guide`, `text`                                                                                                                                                                               | The answer's kind, from its shape                         |                                        |
| `has_action`    | yes/no                          |                                                                                                                                                                                                                                                             | The bubble shows a button that starts something           |                                        |
| `steps`         | number                          |                                                                                                                                                                                                                                                             | The requests of a reply that asked for several; 0 for one |                                        |
| `duration_ms`   | milliseconds                    |                                                                                                                                                                                                                                                             | How long the request took                                 |                                        |

### `assistant_reply_failed`

- When: The request for a reply failed for good.
- Metric: O2 delivery rate and answer time; section 4
- Gate: none, sent for every User who chose usage data

| Property      | Type                        | Values                                                                                            | What it is                                        | Gate        |
| ------------- | --------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------- | ----------- |
| `context_id`  | random id                   |                                                                                                   | The flow's random id, made on the phone           |             |
| `turn`        | number                      |                                                                                                   | Which question of the conversation, from 1        |             |
| `request_id`  | random id (may be left out) |                                                                                                   | The main server's id of the request that answered | `requestId` |
| `duration_ms` | milliseconds                |                                                                                                   | How long the request took                         |             |
| `reason`      | word                        | `network`, `timeout`, `server_error`, `refused`                                                   | Why it failed                                     |             |
| `code`        | word (may be left out)      | the main server's code of the refusal, one word of capitals and underscores, such as `QUEST_FULL` | The refusal's code, on `refused` only             |             |

### `assistant_answer_requested`

- When: Before POST /assistant/answers, an answer recalculated from its changed conditions, with no model.
- Metric: O2 answers changed after they came
- Gate: none, sent for every User who chose usage data

| Property     | Type      | Values | What it is                                 | Gate |
| ------------ | --------- | ------ | ------------------------------------------ | ---- |
| `context_id` | random id |        | The flow's random id, made on the phone    |      |
| `turn`       | number    |        | Which question of the conversation, from 1 |      |

### `assistant_answer_completed`

- When: The recalculated answer reached the phone.
- Metric: O2 answers changed after they came
- Gate: none, sent for every User who chose usage data

| Property      | Type                        | Values | What it is                                        | Gate        |
| ------------- | --------------------------- | ------ | ------------------------------------------------- | ----------- |
| `context_id`  | random id                   |        | The flow's random id, made on the phone           |             |
| `turn`        | number                      |        | Which question of the conversation, from 1        |             |
| `request_id`  | random id (may be left out) |        | The main server's id of the request that answered | `requestId` |
| `duration_ms` | milliseconds                |        | How long the request took                         |             |

### `assistant_answer_failed`

- When: The recalculation failed for good.
- Metric: O2 answers changed after they came
- Gate: none, sent for every User who chose usage data

| Property      | Type                        | Values                                                                                            | What it is                                        | Gate        |
| ------------- | --------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------- | ----------- |
| `context_id`  | random id                   |                                                                                                   | The flow's random id, made on the phone           |             |
| `turn`        | number                      |                                                                                                   | Which question of the conversation, from 1        |             |
| `request_id`  | random id (may be left out) |                                                                                                   | The main server's id of the request that answered | `requestId` |
| `duration_ms` | milliseconds                |                                                                                                   | How long the request took                         |             |
| `reason`      | word                        | `network`, `timeout`, `server_error`, `refused`                                                   | Why it failed                                     |             |
| `code`        | word (may be left out)      | the main server's code of the refusal, one word of capitals and underscores, such as `QUEST_FULL` | The refusal's code, on `refused` only             |             |

### `assistant_origin_dropped`

- When: A pressed button's answer stopped being the origin of the next action, which never came: 10 minutes passed, or another tab opened.
- Metric: O2 pressed but not finished
- Gate: none, sent for every User who chose usage data

| Property       | Type                   | Values                                                                                                                                                                                                                                                      | What it is                                                               | Gate          |
| -------------- | ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------- |
| `context_id`   | random id              |                                                                                                                                                                                                                                                             | The flow's random id, made on the phone                                  |               |
| `turns`        | number                 |                                                                                                                                                                                                                                                             | The turn of the answer whose button was pressed; none for `origin: none` |               |
| `origin`       | word                   | `plan`, `party`, `event`, `lookup`, `study`, `library`, `fresh_guide`, `text`                                                                                                                                                                               | The kind of the answer the action started from, or `none`                |               |
| `origin_topic` | word (may be left out) | `meal`, `meet`, `study`, `library_seat`, `library_room`, `library_bookings`, `party_find`, `party_new`, `event`, `guide`, `lookup_way`, `lookup_friend`, `lookup_menu`, `lookup_place`, `lookup_day`, `lookup_tutorial`, `lookup_study`, `refusal`, `other` | The topic of that answer; none for `origin: none`                        | `answerTopic` |
| `reason`       | word                   | `expired`, `tab_changed`                                                                                                                                                                                                                                    | Why it failed                                                            |               |

### `assistant_reply_cancelled`

- When: A reply awaited was let go: 그만, 새 대화, or a new message.
- Metric: O2 delivery rate (a cancel is no failure)
- Gate: none, sent for every User who chose usage data

| Property     | Type      | Values                                      | What it is                                 | Gate |
| ------------ | --------- | ------------------------------------------- | ------------------------------------------ | ---- |
| `context_id` | random id |                                             | The flow's random id, made on the phone    |      |
| `turn`       | number    |                                             | Which question of the conversation, from 1 |      |
| `how`        | word      | `stopped`, `new_conversation`, `sent_again` | 그만, 새 대화, or a new message            |      |

### `assistant_action_pressed`

- When: A button under an answer was pressed.
- Metric: O2 in-app action 25%; task success by button
- Gate: none, sent for every User who chose usage data

| Property      | Type                            | Values                                                                                                                                                                                                                                                      | What it is                                                | Gate                                   |
| ------------- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- | -------------------------------------- |
| `context_id`  | random id                       |                                                                                                                                                                                                                                                             | The flow's random id, made on the phone                   |                                        |
| `turn`        | number                          |                                                                                                                                                                                                                                                             | Which question of the conversation, from 1                |                                        |
| `topic`       | word (may be left out)          | `meal`, `meet`, `study`, `library_seat`, `library_room`, `library_bookings`, `party_find`, `party_new`, `event`, `guide`, `lookup_way`, `lookup_friend`, `lookup_menu`, `lookup_place`, `lookup_day`, `lookup_tutorial`, `lookup_study`, `refusal`, `other` | The answer's first topic, from its shape                  | `answerTopic`                          |
| `topics`      | list of words (may be left out) | `meal`, `meet`, `study`, `library_seat`, `library_room`, `library_bookings`, `party_find`, `party_new`, `event`, `guide`, `lookup_way`, `lookup_friend`, `lookup_menu`, `lookup_place`, `lookup_day`, `lookup_tutorial`, `lookup_study`, `refusal`, `other` | All its topics in the reply's order, each once            | `answerTopic` and `answerDetail` (off) |
| `button`      | word                            | `create`, `save`, `join`, `book`, `route`                                                                                                                                                                                                                   | The task the button starts; `route` (가는 길) starts none |                                        |
| `answer_kind` | word                            | `plan`, `party`, `event`, `lookup`, `study`, `library`, `fresh_guide`, `text`                                                                                                                                                                               | The answer's kind, from its shape                         |                                        |

### `party_creation_requested`

- When: Before the request that makes a 파티 with others (the form, a Plan with Friends, a Proposal, a Global Event's 파티).
- Metric: O2 task success; O3 parties made
- Gate: none, sent for every User who chose usage data

| Property       | Type                        | Values                                                                                                                                                                                                                                                      | What it is                                                               | Gate          |
| -------------- | --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------- |
| `visibility`   | word                        | `public`, `private`                                                                                                                                                                                                                                         | `public` for an Open or Approval Quest, `private` for a Closed one       |               |
| `origin`       | word                        | `none`, or an answer's kind: `plan`, `party`, `event`, `lookup`, `study`, `library`, `fresh_guide`, `text`                                                                                                                                                  | The kind of the answer the action started from, or `none`                |               |
| `origin_topic` | word (may be left out)      | `meal`, `meet`, `study`, `library_seat`, `library_room`, `library_bookings`, `party_find`, `party_new`, `event`, `guide`, `lookup_way`, `lookup_friend`, `lookup_menu`, `lookup_place`, `lookup_day`, `lookup_tutorial`, `lookup_study`, `refusal`, `other` | The topic of that answer; none for `origin: none`                        | `answerTopic` |
| `turns`        | number (may be left out)    |                                                                                                                                                                                                                                                             | The turn of the answer whose button was pressed; none for `origin: none` |               |
| `context_id`   | random id (may be left out) |                                                                                                                                                                                                                                                             | The flow's random id, made on the phone                                  |               |
| `entry`        | word                        | `assistant`, `push`, `invite_link`, `guide`, `map`, `party_board`, `events`, `today`, `me`, `unknown`                                                                                                                                                       | Where the action began                                                   |               |

### `party_creation_completed`

- When: The request answered.
- Metric: O2 task success; O3 parties made
- Gate: none, sent for every User who chose usage data

| Property       | Type                           | Values                                                                                                                                                                                                                                                      | What it is                                                               | Gate          |
| -------------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------- |
| `visibility`   | word                           | `public`, `private`                                                                                                                                                                                                                                         | `public` for an Open or Approval Quest, `private` for a Closed one       |               |
| `origin`       | word                           | `none`, or an answer's kind: `plan`, `party`, `event`, `lookup`, `study`, `library`, `fresh_guide`, `text`                                                                                                                                                  | The kind of the answer the action started from, or `none`                |               |
| `origin_topic` | word (may be left out)         | `meal`, `meet`, `study`, `library_seat`, `library_room`, `library_bookings`, `party_find`, `party_new`, `event`, `guide`, `lookup_way`, `lookup_friend`, `lookup_menu`, `lookup_place`, `lookup_day`, `lookup_tutorial`, `lookup_study`, `refusal`, `other` | The topic of that answer; none for `origin: none`                        | `answerTopic` |
| `turns`        | number (may be left out)       |                                                                                                                                                                                                                                                             | The turn of the answer whose button was pressed; none for `origin: none` |               |
| `context_id`   | random id (may be left out)    |                                                                                                                                                                                                                                                             | The flow's random id, made on the phone                                  |               |
| `entry`        | word                           | `assistant`, `push`, `invite_link`, `guide`, `map`, `party_board`, `events`, `today`, `me`, `unknown`                                                                                                                                                       | Where the action began                                                   |               |
| `request_id`   | random id (may be left out)    |                                                                                                                                                                                                                                                             | The main server's id of the request that answered                        | `requestId`   |
| `duration_ms`  | milliseconds (may be left out) |                                                                                                                                                                                                                                                             | How long the request took                                                | `performance` |

### `party_creation_failed`

- When: The request failed for good.
- Metric: O2 task success
- Gate: none, sent for every User who chose usage data

| Property       | Type                           | Values                                                                                                                                                                                                                                                      | What it is                                                               | Gate          |
| -------------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------- |
| `visibility`   | word                           | `public`, `private`                                                                                                                                                                                                                                         | `public` for an Open or Approval Quest, `private` for a Closed one       |               |
| `origin`       | word                           | `none`, or an answer's kind: `plan`, `party`, `event`, `lookup`, `study`, `library`, `fresh_guide`, `text`                                                                                                                                                  | The kind of the answer the action started from, or `none`                |               |
| `origin_topic` | word (may be left out)         | `meal`, `meet`, `study`, `library_seat`, `library_room`, `library_bookings`, `party_find`, `party_new`, `event`, `guide`, `lookup_way`, `lookup_friend`, `lookup_menu`, `lookup_place`, `lookup_day`, `lookup_tutorial`, `lookup_study`, `refusal`, `other` | The topic of that answer; none for `origin: none`                        | `answerTopic` |
| `turns`        | number (may be left out)       |                                                                                                                                                                                                                                                             | The turn of the answer whose button was pressed; none for `origin: none` |               |
| `context_id`   | random id (may be left out)    |                                                                                                                                                                                                                                                             | The flow's random id, made on the phone                                  |               |
| `entry`        | word                           | `assistant`, `push`, `invite_link`, `guide`, `map`, `party_board`, `events`, `today`, `me`, `unknown`                                                                                                                                                       | Where the action began                                                   |               |
| `request_id`   | random id (may be left out)    |                                                                                                                                                                                                                                                             | The main server's id of the request that answered                        | `requestId`   |
| `duration_ms`  | milliseconds (may be left out) |                                                                                                                                                                                                                                                             | How long the request took                                                | `performance` |
| `reason`       | word                           | `network`, `timeout`, `server_error`, `refused`                                                                                                                                                                                                             | Why it failed                                                            |               |
| `code`         | word (may be left out)         | the main server's code of the refusal, one word of capitals and underscores, such as `QUEST_FULL`                                                                                                                                                           | The refusal's code, on `refused` only                                    |               |

### `party_join_requested`

- When: Before the request that makes the User a Holder: a join, an invitation accepted, or the Leader's approval of a request.
- Metric: O3 joins; view to join conversion with `party_post_viewed`
- Gate: none, sent for every User who chose usage data

| Property       | Type                        | Values                                                                                                                                                                                                                                                      | What it is                                                               | Gate          |
| -------------- | --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------- |
| `how`          | word                        | `invitation_accepted`, `joined_directly`, `request_accepted`                                                                                                                                                                                                | Which way                                                                |               |
| `origin`       | word                        | `none`, or an answer's kind: `plan`, `party`, `event`, `lookup`, `study`, `library`, `fresh_guide`, `text`                                                                                                                                                  | The kind of the answer the action started from, or `none`                |               |
| `origin_topic` | word (may be left out)      | `meal`, `meet`, `study`, `library_seat`, `library_room`, `library_bookings`, `party_find`, `party_new`, `event`, `guide`, `lookup_way`, `lookup_friend`, `lookup_menu`, `lookup_place`, `lookup_day`, `lookup_tutorial`, `lookup_study`, `refusal`, `other` | The topic of that answer; none for `origin: none`                        | `answerTopic` |
| `turns`        | number (may be left out)    |                                                                                                                                                                                                                                                             | The turn of the answer whose button was pressed; none for `origin: none` |               |
| `context_id`   | random id (may be left out) |                                                                                                                                                                                                                                                             | The flow's random id, made on the phone                                  |               |
| `entry`        | word                        | `assistant`, `push`, `invite_link`, `guide`, `map`, `party_board`, `events`, `today`, `me`, `unknown`                                                                                                                                                       | Where the action began                                                   |               |

### `party_join_completed`

- When: The request answered.
- Metric: O3 joins
- Gate: none, sent for every User who chose usage data

| Property       | Type                           | Values                                                                                                                                                                                                                                                      | What it is                                                               | Gate          |
| -------------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------- |
| `how`          | word                           | `invitation_accepted`, `joined_directly`, `request_accepted`                                                                                                                                                                                                | Which way                                                                |               |
| `origin`       | word                           | `none`, or an answer's kind: `plan`, `party`, `event`, `lookup`, `study`, `library`, `fresh_guide`, `text`                                                                                                                                                  | The kind of the answer the action started from, or `none`                |               |
| `origin_topic` | word (may be left out)         | `meal`, `meet`, `study`, `library_seat`, `library_room`, `library_bookings`, `party_find`, `party_new`, `event`, `guide`, `lookup_way`, `lookup_friend`, `lookup_menu`, `lookup_place`, `lookup_day`, `lookup_tutorial`, `lookup_study`, `refusal`, `other` | The topic of that answer; none for `origin: none`                        | `answerTopic` |
| `turns`        | number (may be left out)       |                                                                                                                                                                                                                                                             | The turn of the answer whose button was pressed; none for `origin: none` |               |
| `context_id`   | random id (may be left out)    |                                                                                                                                                                                                                                                             | The flow's random id, made on the phone                                  |               |
| `entry`        | word                           | `assistant`, `push`, `invite_link`, `guide`, `map`, `party_board`, `events`, `today`, `me`, `unknown`                                                                                                                                                       | Where the action began                                                   |               |
| `request_id`   | random id (may be left out)    |                                                                                                                                                                                                                                                             | The main server's id of the request that answered                        | `requestId`   |
| `duration_ms`  | milliseconds (may be left out) |                                                                                                                                                                                                                                                             | How long the request took                                                | `performance` |

### `party_join_failed`

- When: The request failed for good.
- Metric: O3 joins refused, by `code`
- Gate: none, sent for every User who chose usage data

| Property       | Type                           | Values                                                                                                                                                                                                                                                      | What it is                                                               | Gate          |
| -------------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------- |
| `how`          | word                           | `invitation_accepted`, `joined_directly`, `request_accepted`                                                                                                                                                                                                | Which way                                                                |               |
| `origin`       | word                           | `none`, or an answer's kind: `plan`, `party`, `event`, `lookup`, `study`, `library`, `fresh_guide`, `text`                                                                                                                                                  | The kind of the answer the action started from, or `none`                |               |
| `origin_topic` | word (may be left out)         | `meal`, `meet`, `study`, `library_seat`, `library_room`, `library_bookings`, `party_find`, `party_new`, `event`, `guide`, `lookup_way`, `lookup_friend`, `lookup_menu`, `lookup_place`, `lookup_day`, `lookup_tutorial`, `lookup_study`, `refusal`, `other` | The topic of that answer; none for `origin: none`                        | `answerTopic` |
| `turns`        | number (may be left out)       |                                                                                                                                                                                                                                                             | The turn of the answer whose button was pressed; none for `origin: none` |               |
| `context_id`   | random id (may be left out)    |                                                                                                                                                                                                                                                             | The flow's random id, made on the phone                                  |               |
| `entry`        | word                           | `assistant`, `push`, `invite_link`, `guide`, `map`, `party_board`, `events`, `today`, `me`, `unknown`                                                                                                                                                       | Where the action began                                                   |               |
| `request_id`   | random id (may be left out)    |                                                                                                                                                                                                                                                             | The main server's id of the request that answered                        | `requestId`   |
| `duration_ms`  | milliseconds (may be left out) |                                                                                                                                                                                                                                                             | How long the request took                                                | `performance` |
| `reason`       | word                           | `network`, `timeout`, `server_error`, `refused`                                                                                                                                                                                                             | Why it failed                                                            |               |
| `code`         | word (may be left out)         | the main server's code of the refusal, one word of capitals and underscores, such as `QUEST_FULL`                                                                                                                                                           | The refusal's code, on `refused` only                                    |               |

### `solo_plan_creation_requested`

- When: Before the request that keeps a Plan alone: 여기로, 퀘스트에 넣기, the form's 혼자, a guide's quest.
- Metric: O2 in-app action
- Gate: none, sent for every User who chose usage data

| Property       | Type                        | Values                                                                                                                                                                                                                                                      | What it is                                                               | Gate          |
| -------------- | --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------- |
| `origin`       | word                        | `none`, or an answer's kind: `plan`, `party`, `event`, `lookup`, `study`, `library`, `fresh_guide`, `text`                                                                                                                                                  | The kind of the answer the action started from, or `none`                |               |
| `origin_topic` | word (may be left out)      | `meal`, `meet`, `study`, `library_seat`, `library_room`, `library_bookings`, `party_find`, `party_new`, `event`, `guide`, `lookup_way`, `lookup_friend`, `lookup_menu`, `lookup_place`, `lookup_day`, `lookup_tutorial`, `lookup_study`, `refusal`, `other` | The topic of that answer; none for `origin: none`                        | `answerTopic` |
| `turns`        | number (may be left out)    |                                                                                                                                                                                                                                                             | The turn of the answer whose button was pressed; none for `origin: none` |               |
| `context_id`   | random id (may be left out) |                                                                                                                                                                                                                                                             | The flow's random id, made on the phone                                  |               |
| `entry`        | word                        | `assistant`, `push`, `invite_link`, `guide`, `map`, `party_board`, `events`, `today`, `me`, `unknown`                                                                                                                                                       | Where the action began                                                   |               |

### `solo_plan_creation_completed`

- When: The request answered.
- Metric: O2 in-app action
- Gate: none, sent for every User who chose usage data

| Property       | Type                           | Values                                                                                                                                                                                                                                                      | What it is                                                               | Gate          |
| -------------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------- |
| `origin`       | word                           | `none`, or an answer's kind: `plan`, `party`, `event`, `lookup`, `study`, `library`, `fresh_guide`, `text`                                                                                                                                                  | The kind of the answer the action started from, or `none`                |               |
| `origin_topic` | word (may be left out)         | `meal`, `meet`, `study`, `library_seat`, `library_room`, `library_bookings`, `party_find`, `party_new`, `event`, `guide`, `lookup_way`, `lookup_friend`, `lookup_menu`, `lookup_place`, `lookup_day`, `lookup_tutorial`, `lookup_study`, `refusal`, `other` | The topic of that answer; none for `origin: none`                        | `answerTopic` |
| `turns`        | number (may be left out)       |                                                                                                                                                                                                                                                             | The turn of the answer whose button was pressed; none for `origin: none` |               |
| `context_id`   | random id (may be left out)    |                                                                                                                                                                                                                                                             | The flow's random id, made on the phone                                  |               |
| `entry`        | word                           | `assistant`, `push`, `invite_link`, `guide`, `map`, `party_board`, `events`, `today`, `me`, `unknown`                                                                                                                                                       | Where the action began                                                   |               |
| `request_id`   | random id (may be left out)    |                                                                                                                                                                                                                                                             | The main server's id of the request that answered                        | `requestId`   |
| `duration_ms`  | milliseconds (may be left out) |                                                                                                                                                                                                                                                             | How long the request took                                                | `performance` |

### `solo_plan_creation_failed`

- When: The request failed for good.
- Metric: O2 in-app action
- Gate: none, sent for every User who chose usage data

| Property       | Type                           | Values                                                                                                                                                                                                                                                      | What it is                                                               | Gate          |
| -------------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------- |
| `origin`       | word                           | `none`, or an answer's kind: `plan`, `party`, `event`, `lookup`, `study`, `library`, `fresh_guide`, `text`                                                                                                                                                  | The kind of the answer the action started from, or `none`                |               |
| `origin_topic` | word (may be left out)         | `meal`, `meet`, `study`, `library_seat`, `library_room`, `library_bookings`, `party_find`, `party_new`, `event`, `guide`, `lookup_way`, `lookup_friend`, `lookup_menu`, `lookup_place`, `lookup_day`, `lookup_tutorial`, `lookup_study`, `refusal`, `other` | The topic of that answer; none for `origin: none`                        | `answerTopic` |
| `turns`        | number (may be left out)       |                                                                                                                                                                                                                                                             | The turn of the answer whose button was pressed; none for `origin: none` |               |
| `context_id`   | random id (may be left out)    |                                                                                                                                                                                                                                                             | The flow's random id, made on the phone                                  |               |
| `entry`        | word                           | `assistant`, `push`, `invite_link`, `guide`, `map`, `party_board`, `events`, `today`, `me`, `unknown`                                                                                                                                                       | Where the action began                                                   |               |
| `request_id`   | random id (may be left out)    |                                                                                                                                                                                                                                                             | The main server's id of the request that answered                        | `requestId`   |
| `duration_ms`  | milliseconds (may be left out) |                                                                                                                                                                                                                                                             | How long the request took                                                | `performance` |
| `reason`       | word                           | `network`, `timeout`, `server_error`, `refused`                                                                                                                                                                                                             | Why it failed                                                            |               |
| `code`         | word (may be left out)         | the main server's code of the refusal, one word of capitals and underscores, such as `QUEST_FULL`                                                                                                                                                           | The refusal's code, on `refused` only                                    |               |

### `friendship_creation_requested`

- When: Before the request that accepts a friend request or an invite link.
- Metric: O1 core feature reach: Friends
- Gate: none, sent for every User who chose usage data

| Property     | Type                        | Values                                                                                                | What it is                              | Gate                   |
| ------------ | --------------------------- | ----------------------------------------------------------------------------------------------------- | --------------------------------------- | ---------------------- |
| `how`        | word                        | `request_accepted`, `invite_link_accepted`                                                            | Which way                               |                        |
| `context_id` | random id (may be left out) |                                                                                                       | The flow's random id, made on the phone | `flowOutsideAssistant` |
| `entry`      | word                        | `assistant`, `push`, `invite_link`, `guide`, `map`, `party_board`, `events`, `today`, `me`, `unknown` | Where the action began                  |                        |

### `friendship_creation_completed`

- When: The request answered.
- Metric: O1 core feature reach: Friends
- Gate: none, sent for every User who chose usage data

| Property      | Type                           | Values                                                                                                | What it is                                        | Gate                   |
| ------------- | ------------------------------ | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------- | ---------------------- |
| `how`         | word                           | `request_accepted`, `invite_link_accepted`                                                            | Which way                                         |                        |
| `context_id`  | random id (may be left out)    |                                                                                                       | The flow's random id, made on the phone           | `flowOutsideAssistant` |
| `entry`       | word                           | `assistant`, `push`, `invite_link`, `guide`, `map`, `party_board`, `events`, `today`, `me`, `unknown` | Where the action began                            |                        |
| `request_id`  | random id (may be left out)    |                                                                                                       | The main server's id of the request that answered | `requestId`            |
| `duration_ms` | milliseconds (may be left out) |                                                                                                       | How long the request took                         | `performance`          |

### `friendship_creation_failed`

- When: The request failed for good.
- Metric: O1 core feature reach: Friends
- Gate: none, sent for every User who chose usage data

| Property      | Type                           | Values                                                                                                | What it is                                        | Gate                   |
| ------------- | ------------------------------ | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------- | ---------------------- |
| `how`         | word                           | `request_accepted`, `invite_link_accepted`                                                            | Which way                                         |                        |
| `context_id`  | random id (may be left out)    |                                                                                                       | The flow's random id, made on the phone           | `flowOutsideAssistant` |
| `entry`       | word                           | `assistant`, `push`, `invite_link`, `guide`, `map`, `party_board`, `events`, `today`, `me`, `unknown` | Where the action began                            |                        |
| `request_id`  | random id (may be left out)    |                                                                                                       | The main server's id of the request that answered | `requestId`            |
| `duration_ms` | milliseconds (may be left out) |                                                                                                       | How long the request took                         | `performance`          |
| `reason`      | word                           | `network`, `timeout`, `server_error`, `refused`                                                       | Why it failed                                     |                        |
| `code`        | word (may be left out)         | the main server's code of the refusal, one word of capitals and underscores, such as `QUEST_FULL`     | The refusal's code, on `refused` only             |                        |

### `seat_booking_requested`

- When: Just before the library is asked for a seat or a room.
- Metric: O2 task success: 좌석 예약
- Gate: none, sent for every User who chose usage data

| Property       | Type                        | Values                                                                                                                                                                                                                                                      | What it is                                                               | Gate          |
| -------------- | --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------- |
| `origin`       | word                        | `none`, or an answer's kind: `plan`, `party`, `event`, `lookup`, `study`, `library`, `fresh_guide`, `text`                                                                                                                                                  | The kind of the answer the action started from, or `none`                |               |
| `origin_topic` | word (may be left out)      | `meal`, `meet`, `study`, `library_seat`, `library_room`, `library_bookings`, `party_find`, `party_new`, `event`, `guide`, `lookup_way`, `lookup_friend`, `lookup_menu`, `lookup_place`, `lookup_day`, `lookup_tutorial`, `lookup_study`, `refusal`, `other` | The topic of that answer; none for `origin: none`                        | `answerTopic` |
| `turns`        | number (may be left out)    |                                                                                                                                                                                                                                                             | The turn of the answer whose button was pressed; none for `origin: none` |               |
| `context_id`   | random id (may be left out) |                                                                                                                                                                                                                                                             | The flow's random id, made on the phone                                  |               |
| `entry`        | word                        | `assistant`, `push`, `invite_link`, `guide`, `map`, `party_board`, `events`, `today`, `me`, `unknown`                                                                                                                                                       | Where the action began                                                   |               |

### `seat_booking_completed`

- When: The library answered with a booking.
- Metric: O2 task success: 좌석 예약
- Gate: none, sent for every User who chose usage data

| Property       | Type                           | Values                                                                                                                                                                                                                                                      | What it is                                                               | Gate          |
| -------------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------- |
| `origin`       | word                           | `none`, or an answer's kind: `plan`, `party`, `event`, `lookup`, `study`, `library`, `fresh_guide`, `text`                                                                                                                                                  | The kind of the answer the action started from, or `none`                |               |
| `origin_topic` | word (may be left out)         | `meal`, `meet`, `study`, `library_seat`, `library_room`, `library_bookings`, `party_find`, `party_new`, `event`, `guide`, `lookup_way`, `lookup_friend`, `lookup_menu`, `lookup_place`, `lookup_day`, `lookup_tutorial`, `lookup_study`, `refusal`, `other` | The topic of that answer; none for `origin: none`                        | `answerTopic` |
| `turns`        | number (may be left out)       |                                                                                                                                                                                                                                                             | The turn of the answer whose button was pressed; none for `origin: none` |               |
| `context_id`   | random id (may be left out)    |                                                                                                                                                                                                                                                             | The flow's random id, made on the phone                                  |               |
| `entry`        | word                           | `assistant`, `push`, `invite_link`, `guide`, `map`, `party_board`, `events`, `today`, `me`, `unknown`                                                                                                                                                       | Where the action began                                                   |               |
| `duration_ms`  | milliseconds (may be left out) |                                                                                                                                                                                                                                                             | How long the request took                                                | `performance` |

### `seat_booking_failed`

- When: The library answered without a booking, or the call threw.
- Metric: O2 task success: 좌석 예약
- Gate: none, sent for every User who chose usage data

| Property       | Type                           | Values                                                                                                                                                                                                                                                      | What it is                                                               | Gate          |
| -------------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------- |
| `origin`       | word                           | `none`, or an answer's kind: `plan`, `party`, `event`, `lookup`, `study`, `library`, `fresh_guide`, `text`                                                                                                                                                  | The kind of the answer the action started from, or `none`                |               |
| `origin_topic` | word (may be left out)         | `meal`, `meet`, `study`, `library_seat`, `library_room`, `library_bookings`, `party_find`, `party_new`, `event`, `guide`, `lookup_way`, `lookup_friend`, `lookup_menu`, `lookup_place`, `lookup_day`, `lookup_tutorial`, `lookup_study`, `refusal`, `other` | The topic of that answer; none for `origin: none`                        | `answerTopic` |
| `turns`        | number (may be left out)       |                                                                                                                                                                                                                                                             | The turn of the answer whose button was pressed; none for `origin: none` |               |
| `context_id`   | random id (may be left out)    |                                                                                                                                                                                                                                                             | The flow's random id, made on the phone                                  |               |
| `entry`        | word                           | `assistant`, `push`, `invite_link`, `guide`, `map`, `party_board`, `events`, `today`, `me`, `unknown`                                                                                                                                                       | Where the action began                                                   |               |
| `duration_ms`  | milliseconds (may be left out) |                                                                                                                                                                                                                                                             | How long the request took                                                | `performance` |
| `reason`       | word                           | `network`, `timeout`, `server_error`, `refused`                                                                                                                                                                                                             | Why it failed                                                            |               |
| `code`         | word (may be left out)         | `seat_taken`, `not_allowed`, `session_ended`, `no_session`                                                                                                                                                                                                  | The refusal's code, on `refused` only                                    |               |

### `api_request_failed`

- When: Any request to the main server failed for good, after the Session followed a refusal.
- Metric: Section 5 errors by route
- Gate: none, sent for every User who chose usage data

| Property     | Type                        | Values                                                           | What it is                                        | Gate        |
| ------------ | --------------------------- | ---------------------------------------------------------------- | ------------------------------------------------- | ----------- |
| `route`      | word                        | a route with every id as `:id` and no query, such as `/room/:id` | The scrubbed route                                |             |
| `method`     | word                        | `GET`, `POST`, `PUT`, `PATCH`, `DELETE`                          | The request's method                              |             |
| `reason`     | word                        | `network`, `timeout`, `server_error`, `refused`                  | Why it failed                                     |             |
| `request_id` | random id (may be left out) |                                                                  | The main server's id of the request that answered | `requestId` |

### `friend_panel_opened`

- When: The Friends panel opened.
- Metric: O1 core feature reach: Friends
- Gate: none, sent for every User who chose usage data

No property of its own.

### `assistant_opened`

- When: The Assistant's input took the focus, or the bar's middle raised it; once per opening.
- Metric: O1 core feature reach: AI
- Gate: none, sent for every User who chose usage data

| Property | Type | Values                          | What it is                                              | Gate |
| -------- | ---- | ------------------------------- | ------------------------------------------------------- | ---- |
| `how`    | word | `input_focused`, `sheet_raised` | The input took the focus, or the bar's middle raised it |      |

### `onboarding_step`

- When: A set-up step was left, finished or skipped.
- Metric: O1 where set-up stops
- Gate: none, sent for every User who chose usage data

| Property  | Type   | Values                                                           | What it is           | Gate |
| --------- | ------ | ---------------------------------------------------------------- | -------------------- | ---- |
| `step`    | word   | `onboarding_form`, `interests`, `first_run_question`, `tab_tour` | The set-up step      |      |
| `skipped` | yes/no |                                                                  | The step was skipped |      |

### `timetable_import_requested`

- When: Before a timetable picture is sent to be read.
- Metric: Section 4 timetable reading
- Gate: none, sent for every User who chose usage data

| Property     | Type                        | Values                                                                                                | What it is                              | Gate                   |
| ------------ | --------------------------- | ----------------------------------------------------------------------------------------------------- | --------------------------------------- | ---------------------- |
| `context_id` | random id (may be left out) |                                                                                                       | The flow's random id, made on the phone | `flowOutsideAssistant` |
| `entry`      | word                        | `assistant`, `push`, `invite_link`, `guide`, `map`, `party_board`, `events`, `today`, `me`, `unknown` | Where the action began                  |                        |

### `timetable_import_completed`

- When: The reading came back and its classes were kept.
- Metric: Section 4 timetable reading
- Gate: none, sent for every User who chose usage data

| Property              | Type                        | Values                                                                                                | What it is                                        | Gate                   |
| --------------------- | --------------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------- | ---------------------- |
| `classes_added`       | number                      |                                                                                                       | Classes kept from the reading                     |                        |
| `left_out_unsure`     | number                      |                                                                                                       | Classes left out as unsure                        |                        |
| `left_out_rule`       | number                      |                                                                                                       | Classes left out by a rule                        |                        |
| `left_out_over_limit` | number                      |                                                                                                       | Classes left out over the limit                   |                        |
| `context_id`          | random id (may be left out) |                                                                                                       | The flow's random id, made on the phone           | `flowOutsideAssistant` |
| `entry`               | word                        | `assistant`, `push`, `invite_link`, `guide`, `map`, `party_board`, `events`, `today`, `me`, `unknown` | Where the action began                            |                        |
| `request_id`          | random id (may be left out) |                                                                                                       | The main server's id of the request that answered | `requestId`            |
| `duration_ms`         | milliseconds                |                                                                                                       | How long the request took                         |                        |

### `timetable_import_failed`

- When: The reading failed for good.
- Metric: Section 4 timetable reading
- Gate: none, sent for every User who chose usage data

| Property      | Type                        | Values                                                                                                | What it is                                        | Gate                   |
| ------------- | --------------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------- | ---------------------- |
| `context_id`  | random id (may be left out) |                                                                                                       | The flow's random id, made on the phone           | `flowOutsideAssistant` |
| `entry`       | word                        | `assistant`, `push`, `invite_link`, `guide`, `map`, `party_board`, `events`, `today`, `me`, `unknown` | Where the action began                            |                        |
| `request_id`  | random id (may be left out) |                                                                                                       | The main server's id of the request that answered | `requestId`            |
| `duration_ms` | milliseconds                |                                                                                                       | How long the request took                         |                        |
| `reason`      | word                        | `network`, `timeout`, `server_error`, `refused`                                                       | Why it failed                                     |                        |
| `code`        | word (may be left out)      | the main server's code of the refusal, one word of capitals and underscores, such as `QUEST_FULL`     | The refusal's code, on `refused` only             |                        |

### `timetable_class_added`

- When: A class was added by hand.
- Metric: Section 4 misread and missed classes
- Gate: none, sent for every User who chose usage data

| Property           | Type   | Values | What it is                          | Gate |
| ------------------ | ------ | ------ | ----------------------------------- | ---- |
| `from_last_import` | yes/no |        | The class came from the last import |      |

### `timetable_class_changed`

- When: A class was changed by hand.
- Metric: Section 4 misread and missed classes
- Gate: none, sent for every User who chose usage data

| Property           | Type   | Values | What it is                          | Gate |
| ------------------ | ------ | ------ | ----------------------------------- | ---- |
| `from_last_import` | yes/no |        | The class came from the last import |      |

### `timetable_class_deleted`

- When: A class was deleted by hand.
- Metric: Section 4 misread and missed classes
- Gate: none, sent for every User who chose usage data

| Property           | Type   | Values | What it is                          | Gate |
| ------------------ | ------ | ------ | ----------------------------------- | ---- |
| `from_last_import` | yes/no |        | The class came from the last import |      |

### `push_opened`

- When: A push was tapped and its address opened.
- Metric: Notifications bring Users back; open rate with the main server's `push_sent`
- Gate: none, sent for every User who chose usage data

| Property  | Type                        | Values                                                             | What it is                                                | Gate       |
| --------- | --------------------------- | ------------------------------------------------------------------ | --------------------------------------------------------- | ---------- |
| `kind`    | word                        | `invitation`, `join_request`, `holder_note`, `party_news`, `other` | The push's kind, from the main server's Notification kind |            |
| `push_id` | random id (may be left out) |                                                                    | The random id the main server put in the push             | `pushSent` |

### `guide_viewed`

- When: The 새내기 가이드's list, or one of its guides, was shown.
- Metric: Freshmen use the guide
- Gate: none, sent for every User who chose usage data

| Property | Type | Values                                                                                                                                                                                                                                                              | What it is                              | Gate |
| -------- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | ---- |
| `guide`  | word | `list`, or a guide's key of `GUIDE_KEYS`: `s-card`, `thousand-won-meals`, `lost-and-found`, `laptop-rental`, `kwanjeong`, `admin-shuttle`, `night-shuttle`, `health-clinic`, `counseling-center`, `art-museum`, `dure-practice-room`, `gwanaksan-engineering-trail` | The list, or one of the 12 guides' keys |      |

### `quest_change_requested`

- When: Before a request that changes a Quest the User holds, wherever a screen asks for it: its circle, its settings, a step, its Plan, leaving it, ending it, removing a member, handing it over. Not in the Tour's Practice, and not for the requests the party form makes to fill in a Quest that attending a 행사 just made (`whileMaking`, for that Quest only): those are part of `party_creation_*`.
- Metric: Quests completed, changed and dropped; O2 whether a plan made from an answer is kept
- Gate: `questLifecycle`, on, from consent version 3
- Held: A change of `member_removed` or `handed_over` waits behind `questMembers` too, which is off: none of its three stages is sent, and its request carries no flow.

| Property       | Type                        | Values                                                                                                                                                                                                                                                      | What it is                                                               | Gate          |
| -------------- | --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------- |
| `change`       | word                        | `done`, `undone`, `settings`, `step_added`, `step_edited`, `step_cancelled`, `replanned`, `left`, `ended`, `member_removed`, `handed_over`                                                                                                                  | What was done to the Quest                                               |               |
| `origin`       | word                        | `none`, or an answer's kind: `plan`, `party`, `event`, `lookup`, `study`, `library`, `fresh_guide`, `text`                                                                                                                                                  | The kind of the answer the action started from, or `none`                |               |
| `origin_topic` | word (may be left out)      | `meal`, `meet`, `study`, `library_seat`, `library_room`, `library_bookings`, `party_find`, `party_new`, `event`, `guide`, `lookup_way`, `lookup_friend`, `lookup_menu`, `lookup_place`, `lookup_day`, `lookup_tutorial`, `lookup_study`, `refusal`, `other` | The topic of that answer; none for `origin: none`                        | `answerTopic` |
| `turns`        | number (may be left out)    |                                                                                                                                                                                                                                                             | The turn of the answer whose button was pressed; none for `origin: none` |               |
| `context_id`   | random id (may be left out) |                                                                                                                                                                                                                                                             | The flow's random id, made on the phone                                  |               |
| `entry`        | word                        | `assistant`, `push`, `invite_link`, `guide`, `map`, `party_board`, `events`, `today`, `me`, `unknown`                                                                                                                                                       | Where the action began                                                   |               |

### `quest_change_completed`

- When: The request answered.
- Metric: Quests completed, changed and dropped
- Gate: `questLifecycle`, on, from consent version 3
- Held: A change of `member_removed` or `handed_over` waits behind `questMembers` too, which is off: none of its three stages is sent, and its request carries no flow.

| Property       | Type                           | Values                                                                                                                                                                                                                                                      | What it is                                                               | Gate          |
| -------------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------- |
| `change`       | word                           | `done`, `undone`, `settings`, `step_added`, `step_edited`, `step_cancelled`, `replanned`, `left`, `ended`, `member_removed`, `handed_over`                                                                                                                  | What was done to the Quest                                               |               |
| `origin`       | word                           | `none`, or an answer's kind: `plan`, `party`, `event`, `lookup`, `study`, `library`, `fresh_guide`, `text`                                                                                                                                                  | The kind of the answer the action started from, or `none`                |               |
| `origin_topic` | word (may be left out)         | `meal`, `meet`, `study`, `library_seat`, `library_room`, `library_bookings`, `party_find`, `party_new`, `event`, `guide`, `lookup_way`, `lookup_friend`, `lookup_menu`, `lookup_place`, `lookup_day`, `lookup_tutorial`, `lookup_study`, `refusal`, `other` | The topic of that answer; none for `origin: none`                        | `answerTopic` |
| `turns`        | number (may be left out)       |                                                                                                                                                                                                                                                             | The turn of the answer whose button was pressed; none for `origin: none` |               |
| `context_id`   | random id (may be left out)    |                                                                                                                                                                                                                                                             | The flow's random id, made on the phone                                  |               |
| `entry`        | word                           | `assistant`, `push`, `invite_link`, `guide`, `map`, `party_board`, `events`, `today`, `me`, `unknown`                                                                                                                                                       | Where the action began                                                   |               |
| `request_id`   | random id (may be left out)    |                                                                                                                                                                                                                                                             | The main server's id of the request that answered                        | `requestId`   |
| `duration_ms`  | milliseconds (may be left out) |                                                                                                                                                                                                                                                             | How long the request took                                                | `performance` |

### `quest_change_failed`

- When: The request failed for good.
- Metric: Quests completed, changed and dropped
- Gate: `questLifecycle`, on, from consent version 3
- Held: A change of `member_removed` or `handed_over` waits behind `questMembers` too, which is off: none of its three stages is sent, and its request carries no flow.

| Property       | Type                           | Values                                                                                                                                                                                                                                                      | What it is                                                               | Gate          |
| -------------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------- |
| `change`       | word                           | `done`, `undone`, `settings`, `step_added`, `step_edited`, `step_cancelled`, `replanned`, `left`, `ended`, `member_removed`, `handed_over`                                                                                                                  | What was done to the Quest                                               |               |
| `origin`       | word                           | `none`, or an answer's kind: `plan`, `party`, `event`, `lookup`, `study`, `library`, `fresh_guide`, `text`                                                                                                                                                  | The kind of the answer the action started from, or `none`                |               |
| `origin_topic` | word (may be left out)         | `meal`, `meet`, `study`, `library_seat`, `library_room`, `library_bookings`, `party_find`, `party_new`, `event`, `guide`, `lookup_way`, `lookup_friend`, `lookup_menu`, `lookup_place`, `lookup_day`, `lookup_tutorial`, `lookup_study`, `refusal`, `other` | The topic of that answer; none for `origin: none`                        | `answerTopic` |
| `turns`        | number (may be left out)       |                                                                                                                                                                                                                                                             | The turn of the answer whose button was pressed; none for `origin: none` |               |
| `context_id`   | random id (may be left out)    |                                                                                                                                                                                                                                                             | The flow's random id, made on the phone                                  |               |
| `entry`        | word                           | `assistant`, `push`, `invite_link`, `guide`, `map`, `party_board`, `events`, `today`, `me`, `unknown`                                                                                                                                                       | Where the action began                                                   |               |
| `request_id`   | random id (may be left out)    |                                                                                                                                                                                                                                                             | The main server's id of the request that answered                        | `requestId`   |
| `duration_ms`  | milliseconds (may be left out) |                                                                                                                                                                                                                                                             | How long the request took                                                | `performance` |
| `reason`       | word                           | `network`, `timeout`, `server_error`, `refused`                                                                                                                                                                                                             | Why it failed                                                            |               |
| `code`         | word (may be left out)         | the main server's code of the refusal, one word of capitals and underscores, such as `QUEST_FULL`                                                                                                                                                           | The refusal's code, on `refused` only                                    |               |

### `notice_pressed`

- When: A row of 알림 was pressed, on the 오늘 tab or in the list of every Notification (`screen` says which).
- Metric: Notifications bring Users back, inside the app
- Gate: `tabs`, on, from consent version 3

| Property | Type | Values                                                                               | What it is     | Gate |
| -------- | ---- | ------------------------------------------------------------------------------------ | -------------- | ---- |
| `kind`   | word | `invitation`, `join_request`, `holder_note`, `party_news`, `other`, `friend_request` | The row's kind |      |

### `event_starred`

- When: A Global Event's ☆ was pressed, in its row, its sheet, a chat card or a map card.
- Metric: 행사 tab use: interest in events
- Gate: `tabs`, on, from consent version 3

| Property | Type   | Values | What it is                     | Gate |
| -------- | ------ | ------ | ------------------------------ | ---- |
| `on`     | yes/no |        | Starred, or the star taken off |      |

### `events_filter_chosen`

- When: A filter of the 행사 tab was chosen, or its ☆ (별표한 행사만 보기) turned.
- Metric: 행사 tab use: which filters matter
- Gate: `tabs`, on, from consent version 3

| Property | Type | Values                                                            | What it is                                   | Gate |
| -------- | ---- | ----------------------------------------------------------------- | -------------------------------------------- | ---- |
| `filter` | word | `all`, `today`, `week`, `recruiting`, `starred_on`, `starred_off` | The filter chosen, or the ☆ turned on or off |      |

### `event_party_pressed`

- When: An event's party button was pressed: 파티 찾기 (a row or the detail sheet), 파티 만들기, or the User's own 파티 of the event opened.
- Metric: O3 events lead to 파티
- Gate: `tabs`, on, from consent version 3
- Held: A press with `what` `own` waits behind `partyStanding` too, which is off: it is not sent.

| Property | Type | Values                | What it is                   | Gate                                    |
| -------- | ---- | --------------------- | ---------------------------- | --------------------------------------- |
| `what`   | word | `find`, `make`, `own` | Which thing, in a fixed word | `own`: `tabs` and `partyStanding` (off) |

### `party_post_viewed`

- When: A 모집글 was shown with its content, once per opening, in 찾기's sheet or on its own screen.
- Metric: O3 view to join conversion (with `party_join_*` of the same session)
- Gate: `tabs`, on, from consent version 3

| Property | Type                   | Values                                                                                                | What it is                               | Gate                             |
| -------- | ---------------------- | ----------------------------------------------------------------------------------------------------- | ---------------------------------------- | -------------------------------- |
| `how`    | word                   | `sheet`, `screen`                                                                                     | 찾기's sheet, or the 모집글's own screen |                                  |
| `entry`  | word                   | `assistant`, `push`, `invite_link`, `guide`, `map`, `party_board`, `events`, `today`, `me`, `unknown` | Where the action began                   |                                  |
| `viewer` | word (may be left out) | `leader`, `member`, `asked`, `none`                                                                   | What the viewer is to the 파티           | `tabs` and `partyStanding` (off) |

### `party_form_opened`

- When: The 파티 form opened.
- Metric: O3 form opened to 파티 made (with `party_creation_*`)
- Gate: `tabs`, on, from consent version 3

| Property | Type | Values                                                                                                | What it is                                             | Gate |
| -------- | ---- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ---- |
| `mode`   | word | `event`, `new`, `edit`                                                                                | A new 파티, one for a Global Event, or a change to one |      |
| `entry`  | word | `assistant`, `push`, `invite_link`, `guide`, `map`, `party_board`, `events`, `today`, `me`, `unknown` | Where the action began                                 |      |

### `today_pressed`

- When: A row of the 오늘 tab was pressed.
- Metric: 오늘 tab use
- Gate: `tabs`, on, from consent version 3

| Property | Type | Values                                                            | What it is                   | Gate |
| -------- | ---- | ----------------------------------------------------------------- | ---------------------------- | ---- |
| `what`   | word | `quest_row`, `class_row`, `booking`, `booking_act`, `all_notices` | Which thing, in a fixed word |      |

### `map_marker_pressed`

- When: A thing on the main map itself was pressed: a mark, the User's own dot, or a building. Not when a card's row, a Friend's face in a card, the made Quest's line or the context chip opens the same card: only the map's own press handlers say it.
- Metric: Map use: which things are opened
- Gate: `tabs`, on, from consent version 3

| Property | Type | Values                                                                                                                                                                                        | What it is                   | Gate |
| -------- | ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- | ---- |
| `what`   | word | `global_event`, `place_group`, `party`, `shared_quest`, `friend`, `party_member`, `dining`, `shuttle_stop`, `shuttle_vehicle`, `study`, `invitation`, `made_quest`, `class`, `me`, `building` | Which thing, in a fixed word |      |

### `tour_started`

- When: The Tour's first step came up: offered after set-up and accepted, offered again from the chapter reached, or 앱 둘러보기 in 내 정보.
- Metric: O1 guidance: Tour taken
- Gate: `tour`, on, from consent version 3

| Property  | Type   | Values                            | What it is                 | Gate |
| --------- | ------ | --------------------------------- | -------------------------- | ---- |
| `how`     | word   | `first_offer`, `resume`, `replay` | How it began               |      |
| `chapter` | number |                                   | The Tour's chapter, from 0 |      |

### `tour_step_reached`

- When: A step of the Tour came up, the first included.
- Metric: O1 guidance: where the Tour stops
- Gate: `tour`, on, from consent version 3

| Property  | Type   | Values | What it is                              | Gate |
| --------- | ------ | ------ | --------------------------------------- | ---- |
| `chapter` | number |        | The Tour's chapter, from 0              |      |
| `step`    | number |        | The step's place in its chapter, from 0 |      |
| `replay`  | yes/no |        | The Tour was started from 내 정보       |      |

### `tour_ended`

- When: The Tour ended: its last step passed, 건너뛰기 on its offer, or 건너뛰기 at a step.
- Metric: O1 guidance: Tour finished or skipped
- Gate: `tour`, on, from consent version 3

| Property  | Type                     | Values                           | What it is                                         | Gate |
| --------- | ------------------------ | -------------------------------- | -------------------------------------------------- | ---- |
| `how`     | word                     | `finished`, `skipped`, `stopped` | How it ended                                       |      |
| `replay`  | yes/no                   |                                  | The Tour was started from 내 정보                  |      |
| `chapter` | number (may be left out) |                                  | The chapter it stopped at; none for `skipped`      |      |
| `step`    | number (may be left out) |                                  | The step it stopped at, from 0; none for `skipped` |      |

### `tab_tour_shown`

- When: A step of a tab's own tour came up, in Practice as the Tour's.
- Metric: O1 guidance: tab tours seen
- Gate: `tour`, on, from consent version 3

| Property | Type   | Values                           | What it is                                     | Gate |
| -------- | ------ | -------------------------------- | ---------------------------------------------- | ---- |
| `tab`    | word   | `party`, `events`, `today`, `me` | The tab                                        |      |
| `step`   | number |                                  | The step's place among the tab's steps, from 0 |      |

### `tab_tour_ended`

- When: A tab's own tour ended, and its Practice with it: its last 다음, 건너뛰기, a press of the lit thing, the back button, or leaving the tab.
- Metric: O1 guidance: tab tours seen to the end
- Gate: `tour`, on, from consent version 3

| Property | Type   | Values                           | What it is              | Gate |
| -------- | ------ | -------------------------------- | ----------------------- | ---- |
| `tab`    | word   | `party`, `events`, `today`, `me` | The tab                 |      |
| `step`   | number |                                  | The step it showed last |      |

### `app_start_measured`

- When: Once per start of the app: at its first screen, or when sending starts if that is later.
- Metric: Performance: start time
- Gate: `performance`, on, from consent version 3

| Property | Type         | Values | What it is   | Gate |
| -------- | ------------ | ------ | ------------ | ---- |
| `ms`     | milliseconds |        | Milliseconds |      |

### `map_ready_measured`

- When: Once per start of the app: the main map's camera first came to rest.
- Metric: Performance: map ready
- Gate: `performance`, on, from consent version 3

| Property | Type         | Values | What it is   | Gate |
| -------- | ------------ | ------ | ------------ | ---- |
| `ms`     | milliseconds |        | Milliseconds |      |

## Main server events

Source: the main server (`source: server`).

### `assistant_reply_completed`

- When: POST /assistant/messages answered 200.
- Metric: O2 delivery rate, against the app's
- Gate: none, sent for every User who chose usage data

No property of its own.

### `assistant_run_completed`

- When: A run of the model for POST /assistant/messages ended, answered or not.
- Metric: Section 4 AI quality: outcomes, time, cost
- Gate: none, sent for every User who chose usage data

| Property             | Type                            | Values                                                                                    | What it is                                                  | Gate        |
| -------------------- | ------------------------------- | ----------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ----------- |
| `user_messages`      | number                          |                                                                                           | The User's messages the request held, the latest among them |             |
| `total_ms`           | milliseconds                    |                                                                                           | The whole run's time                                        |             |
| `outcome`            | word                            | `answered`, `no_answer`, `timeout`, `model_error`, `error`                                | How the run ended                                           |             |
| `model`              | word (may be left out)          | a word this server's own code holds: a model's id, or the name of one of the chat's tools | The model's id                                              | `runModel`  |
| `via`                | word (may be left out)          | `anthropic`, `openrouter`                                                                 | The provider it was called through                          | `runModel`  |
| `steps`              | number (may be left out)        |                                                                                           | The model calls that ended                                  | `runSteps`  |
| `tool_calls`         | number (may be left out)        |                                                                                           | Every call of a tool                                        | `runSteps`  |
| `tool_errors`        | number (may be left out)        |                                                                                           | The calls that failed                                       | `runSteps`  |
| `tool_ms`            | milliseconds (may be left out)  |                                                                                           | Time inside tools, summed                                   | `runSteps`  |
| `finish`             | word (may be left out)          | `error`, `stop`, `length`, `content-filter`, `tool-calls`, `other`, `none`                | The last step's finish reason                               | `runSteps`  |
| `tools`              | list of words (may be left out) | `readonly RegisteredWord`                                                                 | The chat's tools that ran, each once                        | `toolNames` |
| `input_tokens`       | number (may be left out)        |                                                                                           | Tokens in                                                   | `tokens`    |
| `output_tokens`      | number (may be left out)        |                                                                                           | Tokens out                                                  | `tokens`    |
| `cache_read_tokens`  | number (may be left out)        |                                                                                           | Tokens read from the cache                                  | `tokens`    |
| `cache_write_tokens` | number (may be left out)        |                                                                                           | Tokens written to the cache                                 | `tokens`    |

### `party_creation_completed`

- When: A 파티 was stored: the form's Quest, a Global Event's, or a Plan's that is not taken alone.
- Metric: O3 parties among Friends only
- Gate: none, sent for every User who chose usage data

| Property        | Type   | Values              | What it is                                                         | Gate |
| --------------- | ------ | ------------------- | ------------------------------------------------------------------ | ---- |
| `visibility`    | word   | `public`, `private` | `public` for an Open or Approval Quest, `private` for a Closed one |      |
| `invited_count` | number |                     | The Friends the same request invited                               |      |
| `global_event`  | yes/no |                     | The 파티 is a Global Event's                                       |      |

### `party_join_completed`

- When: The User was stored as a Holder.
- Metric: O3 connected parties
- Gate: none, sent for every User who chose usage data

| Property             | Type   | Values                                                       | What it is                                     | Gate |
| -------------------- | ------ | ------------------------------------------------------------ | ---------------------------------------------- | ---- |
| `how`                | word   | `joined_directly`, `invitation_accepted`, `request_accepted` | Which way                                      |      |
| `friends_in_party`   | number |                                                              | The other Holders who are the joiner's Friends |      |
| `strangers_in_party` | number |                                                              | The other Holders who are not                  |      |
| `leader_was_friend`  | yes/no |                                                              | The Leader was the User's Friend               |      |

### `party_join_requested`

- When: A join request was stored, for the User who asked. The app's first stage of a join has the same name: filter on `source`.
- Metric: O3 join requests answered
- Gate: none, sent for every User who chose usage data

| Property            | Type   | Values | What it is                       | Gate |
| ------------------- | ------ | ------ | -------------------------------- | ---- |
| `leader_was_friend` | yes/no |        | The Leader was the User's Friend |      |

### `party_join_answered`

- When: The Leader answered a join request, for the Leader.
- Metric: O3 join requests answered, and how fast
- Gate: none, sent for every User who chose usage data

| Property  | Type   | Values                 | What it is                                   | Gate |
| --------- | ------ | ---------------------- | -------------------------------------------- | ---- |
| `answer`  | word   | `approved`, `declined` | The Leader's answer                          |      |
| `minutes` | number |                        | Whole minutes from the request to the answer |      |

### `party_closed`

- When: A 파티 closed, once, for one of its Holders who chose usage data: its time ended (a minute's check) or it was deleted.
- Metric: O3 composition kept before the 파티 goes
- Gate: none, sent for every User who chose usage data

| Property               | Type                     | Values                 | What it is                                                         | Gate |
| ---------------------- | ------------------------ | ---------------------- | ------------------------------------------------------------------ | ---- |
| `members`              | number                   |                        | The Holders                                                        |      |
| `pairs_not_friends`    | number                   |                        | Pairs of Holders who are not Friends                               |      |
| `visibility`           | word                     | `public`, `private`    | `public` for an Open or Approval Quest, `private` for a Closed one |      |
| `joined_directly`      | number (may be left out) |                        | Holders who joined directly                                        |      |
| `joined_by_request`    | number (may be left out) |                        | Holders who joined by a request                                    |      |
| `joined_by_invitation` | number (may be left out) |                        | Holders who joined by an invitation                                |      |
| `ended`                | word                     | `time_over`, `deleted` | Its time ended, or it was deleted                                  |      |

### `friendship_creation_completed`

- When: A friendship was stored; once for each of the two Users.
- Metric: O3 new Friends through 파티
- Gate: none, sent for every User who chose usage data

| Property     | Type   | Values                                                         | What it is             | Gate |
| ------------ | ------ | -------------------------------------------------------------- | ---------------------- | ---- |
| `how`        | word   | `request_accepted`, `invite_link_accepted`, `requests_crossed` | Which way              |      |
| `same_party` | yes/no |                                                                | The two held one Quest |      |

### `location_sharing_changed`

- When: The User changed Location Sharing to another value: the Master Switch, a Friend's level, or the Party's switch.
- Metric: O1 core feature reach: Location Sharing
- Gate: none, sent for every User who chose usage data

| Property | Type                   | Values                           | What it is                                                 | Gate |
| -------- | ---------------------- | -------------------------------- | ---------------------------------------------------------- | ---- |
| `what`   | word                   | `master`, `party`, `friend`      | The Master Switch, a Friend's level, or the Party's switch |      |
| `on`     | yes/no                 |                                  | Turned on; for a Friend, a level above `timetable`         |      |
| `level`  | word (may be left out) | `timetable`, `building`, `exact` | A Friend's level; for `what: friend` only                  |      |

### `party_activated`

- When: A Party (활성 파티) was opened, for its opener.
- Metric: O3 met on the day
- Gate: none, sent for every User who chose usage data

| Property    | Type   | Values | What it is                                 | Gate |
| ----------- | ------ | ------ | ------------------------------------------ | ---- |
| `holders`   | number |        | The Quest's Holders, the opener among them |      |
| `strangers` | yes/no |        | Any two of them are not Friends            |      |

### `party_entered`

- When: A User entered a Party after its opener.
- Metric: O3 met on the day
- Gate: none, sent for every User who chose usage data

| Property              | Type   | Values | What it is                                 | Gate |
| --------------------- | ------ | ------ | ------------------------------------------ | ---- |
| `stranger_to_members` | yes/no |        | Not Friends with at least one other member |      |

### `holder_note_saved`

- When: A Holder saved a 한마디; a cleared one sends nothing.
- Metric: O3 한마디 between strangers
- Gate: none, sent for every User who chose usage data

| Property             | Type   | Values              | What it is                                                         | Gate |
| -------------------- | ------ | ------------------- | ------------------------------------------------------------------ | ---- |
| `visibility`         | word   | `public`, `private` | `public` for an Open or Approval Quest, `private` for a Closed one |      |
| `strangers_in_party` | yes/no |                     | The other Holders who are not                                      |      |

### `quest_changed`

- When: The User changed a Quest they hold, once the change is committed: a mark of done or its clearing, the settings, a step added, changed or cancelled, a leaving, the Leader's ending. A member's removal is the Leader's event, never the removed member's. Not for the settings and the steps the app fills in while it makes a Quest (a request with `X-Usage-Part: making`, as the party form sends after attending a 행사 made the Quest): those are part of the making.
- Metric: Quests completed, changed and dropped, and how long after they were made
- Gate: `questLifecycle`, on, from consent version 3
- Held: A change of `removed` waits behind `questMembers` too, which is off: it is not sent.
- Charts: "changed after it was made" needs no filter for the 파티 made from a 행사, whose first settings and steps are not sent.

| Property           | Type                     | Values                                                                                                  | What it is                                                                                  | Gate |
| ------------------ | ------------------------ | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ---- |
| `change`           | word                     | `done`, `undone`, `settings`, `step_added`, `step_edited`, `step_cancelled`, `left`, `ended`, `removed` | What was done to the Quest                                                                  |      |
| `party`            | yes/no                   |                                                                                                         | Another held the Quest then                                                                 |      |
| `hours_since_made` | number (may be left out) |                                                                                                         | Whole hours since the Quest was made; on a mark of done, a leaving, an ending and a removal |      |

### `push_sent`

- When: A push was handed to Expo's push service, one event for each User of it, also for a User with no device registered.
- Metric: Push open rate: the app's `push_opened` over this, kind by kind
- Gate: `pushSent`, on, from consent version 3

| Property    | Type                     | Values                                                             | What it is                                               | Gate                |
| ----------- | ------------------------ | ------------------------------------------------------------------ | -------------------------------------------------------- | ------------------- |
| `kind`      | word                     | `invitation`, `join_request`, `holder_note`, `party_news`, `other` | The push's kind, in the words of the app's `push_opened` |                     |
| `devices`   | number (may be left out) |                                                                    | The devices the push was sent to                         | `pushDevices` (off) |
| `delivered` | yes/no                   |                                                                    | Expo's push service took it for at least one device      |                     |
| `push_id`   | random id                |                                                                    | The random id the main server put in the push            |                     |

`push_id` is added by the service beside the registry's properties: the same id the push carries in its data, which the app's `push_opened` echoes. One id for each User of a push, never shared by two Users.

Only a User the `pushSent` gate releases the event for (consent version 3, usage data chosen) gets an id in the push; the push of any other User carries none, as before the gate.
