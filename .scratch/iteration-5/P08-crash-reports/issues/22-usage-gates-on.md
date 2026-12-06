# 22: Usage data: the gates go on, for a User whose consent is version 3

Parent: [P08 spec](../spec.md), [Correlation and run records](../spec.md#correlation-and-run-records)
Status: ready-for-human
Priority: must before the beta test's first day: a value turned on later is not filled in for the days before it.
Blocked by: None. Ticket 20 (the privacy policy of consent version 3, pull request 1046) and ticket 21 (pull request 1048) are merged, and this ticket's branch holds both.

Native files: none, and the fingerprint stays. No new dependency. No database migration. The main server's part goes
out first, by a main server Release, then the app's over the air.

## What happens now

Tickets 19 and 21 built values the privacy policy of consent version 2 does not name, each behind a gate that is off.
Ticket 20 writes the policy of consent version 3, which names most of them. Nothing turns a gate on, and nothing ties a
gate to the version of the documents a User agreed to: turned on as they are, the gates would send the new values for
a User who agreed to version 2 only.

## What to build

1. **Each gate against the policy's text.** A gate goes on only when every value behind it is named by the policy of
   consent version 3 and no promise of it is broken. A value it does not name is split off behind a gate of its own,
   which stays off.
2. **The consent-version rule, one place on each side.** A gate that is on releases its values only for a User whose
   stored consent is version 3 or later with usage data chosen. A User whose consent is version 2 is sent what the main
   line sends. The rule holds whichever of this pull request and ticket 20's merges first: while the code's
   `CONSENT_VERSION` is 2, nothing new is sent.
3. **Pull request 1045's three follow-ups** (below).
4. **Pull request 1048's review** (below).
5. **`practice: true`** on every app event sent in the Tour's Practice, and how to leave the Practice out of a chart.
6. **The dictionary** says of each gate whether it is on and from which consent version, checked by a test.

## The gates

The paragraphs are those of the privacy policy's "사용 기록" part in consent version 3, counted from 1.
[`docs/usage-events.md`](../../../../docs/usage-events.md) holds the same table with what each gate releases.

| Gate                                | Side             | State | The policy's sentence                                                    |
| ----------------------------------- | ---------------- | ----- | ------------------------------------------------------------------------ |
| `requestId`                         | app, main server | on    | 22: "앱이 서버에 보낸 요청 하나하나에 서버가 붙이는 무작위 번호도…"      |
| `flowOutsideAssistant`              | app              | on    | 20: "기능 하나를 쓰는 흐름마다 붙는 무작위 번호도 담겨요…"               |
| `answerTopic`                       | app              | on    | 7: "…정해진 낱말 하나로 담겨요", the shape "수와 예·아니요로"            |
| `answerDetail`                      | app              | off   | none: `topics` is a list, `no_plan` and `refusal_kind` are words         |
| `questLifecycle`                    | app, main server | on    | 8: "일정과 파티를 만든 것, 완료한 것과 완료를 취소한 것, 고친 것…"       |
| `questMembers`                      | app, main server | off   | none: paragraph 8 names a leaving, not a removal or a handing over       |
| `tabs`                              | app              | on    | 9: "행사에서는 상세 화면을 연 것, 별표를 누른 것…"; `notice_pressed` 16  |
| `pushSent`                          | app, main server | on    | 10: "알림의 종류와 보내기에 성공했는지예요 … 잇는 무작위 번호도 담겨요"  |
| `pushDevices`                       | main server      | off   | none: paragraph 10 names no number of phones                             |
| `tour`                              | app              | on    | 11: "앱 둘러보기를 시작한 것, 어느 단계까지 갔는지…"                     |
| `performance`                       | app              | on    | 12: "앱이 켜지는 데 걸린 시간, 화면이 보이기까지 걸린 시간…"             |
| `toolNames`, `runModel`, `runSteps` | main server      | on    | 13 and 14: what the Assistant looked up, the model, the provider, counts |
| `tokens`                            | main server      | on    | 15: "AI 어시스턴트에게 보낸 내용과 받은 답의 크기도 담겨요…"             |
| `accountAge`                        | main server      | on    | 23: "계정을 만든 뒤 며칠이 지났는지도 담겨요"                            |
| `flowAndSession` (the server's log) | main server      | on    | 24: "…이 두 번호를 그 요청의 서버 기록(로그)에도 적어요"                 |

The sentences the three gates that stay off wait for:

- `answerDetail`: that an answer's every topic, the reason an answer has no plan and the kind of a refusal are sent,
  each as a fixed word.
- `questMembers`: that the Leader's removing a member and handing the Quest over are sent.
- `pushDevices`: that the number of phones a push was sent to is sent.

## Pull request 1045's follow-ups

| Follow-up                                                       | State | How                                                                                                                                                                                                                                           |
| --------------------------------------------------------------- | ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The guard that only `adapter.ts` imports the model library      | done  | The pattern takes `from`, a bare `import`, `import()`, `require()`, a type's `import('ai')` and subpaths such as `ai/test`, for `ai`, `@ai-sdk` and `@openrouter`. Checked on planted sample strings, 15 that must match and 5 that must not. |
| The session read from PostHog's storage before the SDK is ready | done  | A request names no session until the client's `ready()` resolved, so the last run's session is never sent. Tested with a client held back and a last run's session in its storage.                                                            |
| `accountMadeAt` read for every event                            | done  | Kept in the process's memory for each User once read, at most 10,000 Users, the oldest dropped first. A User with no Session and a failed read are not kept. No index and no migration.                                                       |

## Pull request 1048's review

| Point                                                                        | Settled                                                                                                                                                                                              |
| ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `refusal_kind`, `no_plan` and `topics` go past the policy                    | Split off behind `answerDetail`, off. `answerTopic` sends `topic`, `origin_topic`, `plans_offered`, `people`, `with_friends` only.                                                                   |
| `devices` on `push_sent` is not named                                        | Behind `pushDevices`, off.                                                                                                                                                                           |
| `quest_changed` with `change: removed` was the removed member's event        | It is the Leader's event now, and still behind `questMembers`, off, since the policy names no removal.                                                                                               |
| A 파티 made from a 행사 sent `settings` and `step_added` right at its making | The party form fills the Quest in inside `whileMaking`: the app sends no `quest_change_*` for it, and marks the requests `X-Usage-Part: making`, for which the main server sends no `quest_changed`. |
| `map_marker_pressed` fired for every selection                               | Only the map's own press handlers say `'map'` to `select` and `selectPlace`; a card's row, a Friend's face, the made Quest's line and the context chip send nothing.                                 |
| Every recipient's push got a `pushId` before the consent was read            | An id is made only for a User the `pushSent` gate releases the event for (`UsageService.releasedFor`, one read of the recipients' consents).                                                         |

## Found in the policy's text

- The policy names events of a survey card and a bug report button (16, 17). The app has neither, so nothing is sent.
- Once ticket 20 makes the main server's `CONSENT_VERSION` 3, an account still at version 2 is sent nothing by the
  main server until it agrees again (`usageMayBeSent`, ticket 20's rule, not changed here), while its app, until it is
  updated, still sends what the main line sends.
- The line on Expo in "맡긴 곳" names the push token and the notification's title and content. A push's data also
  carries the random id that ties it to `push_opened`, which paragraph 10 names as usage data and that line does not.
- Paragraph 25 says the flow number goes with a request when usage data is off. That holds for the Assistant, a 파티,
  a plan and a seat's booking; a friendship, a timetable import and a Quest's change carry no flow for such a User.
- While `pushDevices` is off, `delivered: false` tells both a push Expo refused and a User with no device.

## Acceptance

- [x] With the gates as shipped, a User whose consent is version 3 with usage chosen sends the gates' values; a User
      whose consent is version 2 sends exactly what the main line sends; a User who chose no sends nothing. Both sides.
- [x] The tests hold whether `CONSENT_VERSION` is 2 or 3.
- [x] The dictionary's Gates table and the code agree on each gate's state, checked by a test on each side.
- [ ] After the Releases: one event of a consent-3 User in PostHog carries `request_id`, and one of a consent-2 User
      does not.

## Comments

### Progress (2026-12-06)

Built on ticket 21's branch, then merged with the main line once pull requests 1046 and 1048 were merged there.

- **The rule.** Main server: `released` and `releasedProperties` in `usage-events.ts`, applied in `UsageService.send`.
  App: `released(gate)` in `usage.ts`, told the consent's version by `allowUsage(chosen, version)`.
- **The tests start with every gate off** on both sides and turn on what they test for a User whose consent is version
  3, so the tests of the main line's events hold before and after ticket 20 merges.
- **The server's log** carries the flow and the session only for a request that names a session, of a User whose
  consent is version 3 with usage chosen; the guard tells the request's context from the Session it reads anyway.
- **Rollback.** Turning a gate off in `POLICY` (or `LOG_POLICY`) stops its values for everyone: a main server Release
  for the server's gates, an over-the-air update for the app's. Nothing stored changes.

### Agent usage (2026-12-06)

An estimate, from one agent session in its own worktree with no subagents, read from the session's transcript shortly
before it ended:

- Agent time: about 3.5 hours of work, not counting waits for a person (there were none). Over an hour of it was
  waiting for tests on a machine under heavy load from other work.
- Tokens: about 0.25 million of output; about 0.65 million of input written to the cache and about 61 million read from
  it, as each turn reads the conversation again; uncached input under 1,000.
