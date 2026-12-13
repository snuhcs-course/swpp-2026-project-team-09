# main-server

The main SNU Now server. The other servers copy its layout, settings and checks.

## Run it

You need Node.js 24 and Docker. With nvm, `nvm install` and `nvm use` read `.nvmrc` at the repository root. The
commands below use pnpm 12.6.0, the version declared in `package.json`. If `pnpm -v` prints another version, type
`npx pnpm@12.6.0` wherever this file says `pnpm`: npm fetches it into its cache without a global install.

First create your settings file in `main-server/`. The second command appends a new access token key pair of your own
to it; `.env` is never committed, so the private key stays on your laptop:

```bash
pnpm install
cp .env.example .env
pnpm keys:generate >> .env
```

The worker server sends what it collects with a secret that the two servers share. Generate one and put the same
line in `worker-server/.env`:

```bash
echo "WORKER_TOKEN=$(openssl rand -hex 32)" >> .env
```

`.env.example` already holds the team's Google client IDs in `GOOGLE_APP_CLIENT_ID` and `GOOGLE_ADMIN_CLIENT_ID` (see
[Sign-in](#sign-in)). Replace the example address in `INITIAL_ADMINISTRATOR_EMAILS` with your own (see
[Administrators](#administrators)). Fill in `KAKAO_REST_API_KEY` with the REST API key that the Owner of the team's
Kakao app shares with you (see [Walking route](#walking-route)); the server does not start without it.
`PUBLIC_URL` and `ANDROID_CERTIFICATE_FINGERPRINTS` work as they are for development (see
[Invite Links](#invite-links)).

To run the whole system, in the repository root:

```bash
docker compose up --build
```

This starts PostgreSQL, Redis and every server. The main server takes its settings from `main-server/.env`, brings its
database up to the current schema and loads the [seed](#seed-data) before it starts. `docker compose down` removes the
containers and keeps the database; `docker compose down -v` deletes it too, with the collected Global Events, what
Administrators did with them and the Administrators themselves. The worker collects nothing when it starts, so after
that run `docker compose exec worker-server node dist/collect snu_events` to fill the Global Events again.

While you work on the main server, start only the data stores in the repository root and run the server yourself in
`main-server/`:

```bash
docker compose up -d postgres redis
```

```bash
pnpm db:migrate
pnpm db:seed
pnpm start:dev
```

The server answers two health checks:

- `GET http://localhost:3000/health/live`: liveness, the process is up.
- `GET http://localhost:3000/health/ready`: readiness, the database and Redis can be reached. It answers 503 and names
  the store when one cannot.

Routes match case, so `/ADMIN/administrators` answers 404. Production's load balancer refuses every path under
`/admin/` with case-sensitive patterns, and this keeps the administrator routes from being reached past it
(`src/common/http-adapter.ts`).

If a setting in `.env` is missing or invalid, the server stops and names it, for example
`Config validation error: PORT: Invalid input: expected string, received undefined`.

The server also stops at startup when it cannot reach the database or Redis, and its log names the address it tried,
for example `Can't reach database server at localhost:5432`. It waits at most 5 seconds for the database to answer.
Start them first with `docker compose up -d postgres redis`.
Once the server is running, a store that goes down makes readiness answer 503 instead.

## Sign-in

The app signs in with Google and sends the ID token it gets to the main server:

- `POST /auth/google` with `{ "idToken": "..." }` answers
  `200 { "accessToken": "...", "refreshToken": "...", "onboarding": { ... }, "consent": { ... } }`. The first sign-in
  of a Google account creates its User, with an empty name and department and a [Friend ID](#friends). `onboarding`
  tells the app where to go next (see [Onboarding and the lobby](#onboarding-and-the-lobby)), and `consent` is the
  account's [consent](#consent), so that a new phone does not ask for it again.
- Only SNU accounts get in: the token's hosted domain claim must be `snu.ac.kr` and its email address verified. Another
  account gets 403. An invalid or expired ID token, or one issued to another client than the app's
  (`GOOGLE_APP_CLIENT_ID`), the admin site's included, gets 401.
- The access token is valid for 1 hour, and its audience is `snu-now-app`. It names the User (`sub`) and the session
  (`sid`). Send it as `Authorization: Bearer <accessToken>`. `GET /users/me` answers the signed-in User once they have finished onboarding. The refresh
  token is valid for 30 days, and only its hash is stored.
- A User has one session: the app signed in on one phone. A sign-in ends the session before it, on whatever phone. The
  ended session's refresh token gets 401, and its access tokens get 401 from the next request on, with
  `"code": "SESSION_REPLACED"` in the body, so that the app can tell the User that a sign-in on another phone signed
  them out.
- Once the access token has expired, `POST /auth/refresh` with `{ "refreshToken": "..." }` and no access token answers
  with new tokens of the same session, in the same form. The refresh token is used up: the answer holds a new one,
  valid for 30 days from the refresh. An unknown, expired or revoked refresh token gets 401.
- A used refresh token that comes back within 60 seconds of its use gets new tokens of the same session, so a refresh
  whose answer was lost, or two refreshes sent at the same moment, keep the User signed in. Later the server takes it
  for a stolen copy: it ends the session, and the app has to sign in again.
- `POST /auth/sign-out` with the access token answers 204. It ends the session and revokes its refresh tokens. The
  session's access tokens then get the plain 401, a second sign-out included, so the app takes a 401 to sign-out as
  done.
- Sessions are kept in the database, and every User's request reads its session, so an access token stops working as
  soon as its session ends. The main server then tells the socket server, which disconnects the session's connections,
  and clears the User's position (see [Location Sharing](#location-sharing)).

`GOOGLE_APP_CLIENT_ID` and `GOOGLE_ADMIN_CLIENT_ID` are the OAuth client IDs of the app and the admin site; startup
stops when they are the same. They are not secrets. Access tokens are signed with ES256 and
`ACCESS_TOKEN_PRIVATE_KEY`. Another server that checks them is given only `ACCESS_TOKEN_PUBLIC_KEY`, never the private
key; the socket server is the first, in ticket 11. It accepts a User's access token only, disconnects the connections
of a session that ends, and closes each connection when its access token expires.

## Onboarding and the lobby

A new User's name and department start empty. Onboarding stores the ones the SNU account gives, which the app shows
fixed: they are never the User's to change. The app enters the lobby, which gives it what it needs to run, after a sign-in or a start with stored tokens, and right after onboarding.

1. The sign-in's `onboarding` is `{ "completed": true }` once the User has finished onboarding. Until then it is
   `{ "completed": false, "suggestion": { "name": ..., "department": ... } }`, read from the Google account's name, which
   for an SNU account reads `홍길동 / 학생 / 컴퓨터공학부`. A part that cannot be read, or that the
   [profile's limits](#profile) refuse, is `null`. Every SNU account is taken to give both.
2. Until then, every User route but those below answers
   `403 { "code": "ONBOARDING_REQUIRED", "message": "Complete onboarding first.", "onboarding": { ... } }`, with the
   sign-in's `onboarding` read from the Google name of the last sign-in. So an app that restarts halfway gets onboarding
   back from its first request, the lobby's. `AccessTokenGuard` checks it on every request, in the query that reads the
   session. The routes open before onboarding are marked `@AllowBeforeOnboarding()`: `POST /users/me/onboarding`,
   `POST /auth/sign-out`, and the [consent](#consent)'s `PUT /users/me/consent` and `PUT /users/me/usage-consent`,
   since the consent screen comes before onboarding.
3. `POST /users/me/onboarding` with `{ "name": "...", "department": "...", "admissionYear": ..., "hashtags": [...] }`
   saves the profile and completes onboarding, and answers 204. The name and the department are the account's: sent,
   they are dropped, so that an older app's request still goes through. An account that does not give one of them is
   logged as a warning and completes onboarding with that part empty. The profile's limits apply. The app sends it again when the answer was lost: a repeat saves the profile again.
4. `POST /lobby`, with no body, answers
   `200 { "profile": { ... }, "masterSwitch": false, "masterOffAsked": false, "consent": { ... } }`, the profile as
   `GET /users/me/profile` gives it, whether the User's [Master Switch](#location-sharing) is on, whether the app has
   asked the User before they turned it off (see [Asking once](#asking-once)), and the account's
   [consent](#consent), as the sign-in's answer gives it. Later features add what the app needs when it starts.

A sign-in on another phone during onboarding ends the first phone's session as any sign-in does: its next request, the
onboarding's included, gets 401 with `"code": "SESSION_REPLACED"`, and the other phone goes through onboarding.

A Google name that is not three parts separated by `/` is logged as a warning with the User's id. The form is confirmed
on an undergraduate's account only.

## Profile

A User reads and edits their own profile. The routes name no User, so they never reach another User's profile.

- `GET /users/me/profile` answers
  `{ "name": ..., "department": ..., "admissionYear": ..., "hashtags": [...], "friendId": "7KX2M9QD", "studentNumber": ..., "registeredName": ..., "affiliation": ... }`.
  Like every User route but those [open before onboarding](#onboarding-and-the-lobby), it needs the User to have
  finished onboarding. `friendId` is the User's
  [Friend ID](#friends).
- `PATCH /users/me/profile` with some of these fields changes only those and answers with the whole profile. `null`
  empties `admissionYear`, `studentNumber`, `registeredName` and `affiliation`, and `[]` empties `hashtags`. The name
  and the department are the SNU account's and cannot be changed: sent, they are dropped, so that an older app's edit
  saves its other fields. Every sign-in of an onboarded User stores them again from the Google name. The Friend ID
  cannot be changed either: a `friendId` sent is ignored.
- `studentNumber` (학번), `registeredName` (학적상 이름, the name the library knows) and `affiliation` (소속) are for
  a group study room's booking at 관정도서관. They start empty, and onboarding does not take them. The 학번 and the
  registered name are in this reply and the Lobby's only: no Friend list, Friend search, Quest, Party or invitation
  carries them, and the profile's routes do not log them. Where the registered name is needed and it is empty, the
  name is used (`registeredNameOf` in `src/users/dto/profile.dto.ts`); the stored value stays empty.
- A value outside these limits gets 400 with a message that starts with the field, and nothing changes. Spaces around
  text are dropped first. The limits are set in `src/users/dto/update-profile.dto.ts`, and onboarding follows the same
  ones.
  - `name` and `department`, as read from the account's Google name: 1 to 30 and 1 to 50 characters. A part over its
    limit is not read.
  - `admissionYear`: a whole number from 1946, when SNU was founded, to this year in Korea.
  - `hashtags`: at most 20. Each is kept without the `#` in front, in the case sent, and then has 1 to 30 characters
    without whitespace. None may appear twice, whatever the case.
  - `studentNumber`: four digits and five more, with a hyphen between them or not, such as `2026-12345`. It is kept as
    the nine digits, `202612345`. An empty one empties it.
  - `registeredName`: at most 30 characters. An empty one empties it.
  - `affiliation`: `undergraduate` (학부), `graduate` (대학원) or `exchange` (교환학생).

## Consent

The account keeps the consent the User gave on the app's consent screen, so that a new phone, or a sign-in again,
does not ask again, and a changed text does. `CONSENT_VERSION` in `src/users/consent.ts` is the version of the legal
documents the app shows: 2 since the beta test's usage data, 3 since the three documents hold their whole text. The
app holds the same number, and the two are raised together, in one pull request.

- Four columns of `users` hold it, all empty for an account that has agreed to nothing: `consent_version`, the version
  agreed to; `usage_consent`, the usage data choice given with it; `consented_at`, when the version was agreed to; and
  `usage_chosen_at`, when the usage choice was last set, by the consent or by the switch.
- The sign-in's answer and the Lobby carry `"consent": { "version": 1, "usage": true }`, the account's as stored, and
  `{ "version": null, "usage": null }` for an account that agreed to none.
- `PUT /users/me/consent` with `{ "version": 1, "usage": true }` is "동의하고 시작" on the consent screen, and is open
  before onboarding. A version from 1 to `CONSENT_VERSION` higher than the account's is stored with the choice and the
  time, and answered 204. The same version again stores the choice it carries and answers 204, so the app may send it
  again when the answer was lost; when the version was agreed to stays. A version lower than the account's gets
  `409 { "code": "CONSENT_VERSION_OUTDATED" }`, and one above `CONSENT_VERSION`, or a body of another shape, 400.
- `PUT /users/me/usage-consent` with `{ "usage": false }` is the switch "사용 기록 보내기" in 내 정보, open before
  onboarding too. It stores the choice and its time and answers 204, the same choice again included, and leaves the
  version and when it was agreed to as they are. A body with a `version` gets 400: a change of the choice never sends
  one, so it cannot be taken for agreeing to the documents, and it keeps working when `CONSENT_VERSION` is raised and
  the User has not yet agreed to the new one. An account that has agreed to no version gets
  `409 { "code": "CONSENT_REQUIRED" }`: the choice is made on the consent screen first.
- Usage data about a User may be sent only while the account holds a version of at least `CONSENT_VERSION` with usage
  chosen. `usageMayBeSent` in `src/users/consent.ts` is the only rule, and `UsersService.usageMayBeSent(userId)` reads
  the account again each time, so a change of the switch holds from the next event.

## Usage data

The main server sends PostHog the closing stage of four actions it does, so that the team can count how often each
goes through and compare it with what the app asked for and heard back (P08 spec: Usage data with PostHog). The app
sends the other stages itself. `src/usage/` is the only place that imports `posthog-node` (6.0.6), and a unit test
(`test/posthog-import-boundary.unit.test.ts`) refuses an import of it anywhere else; `test/posthog-client.integration.test.ts` drives the real SDK over a stand-in `fetch`.

**The events**, sent once their work is committed, never inside a transaction, with the User id (our database's UUID)
as `distinctId`:

| Event                           | When                                                                                                                                                                                                                                                         | Properties                                                                          |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| `assistant_reply_completed`     | `POST /assistant/messages` answers 200; the answers and the taps send nothing                                                                                                                                                                                | none                                                                                |
| `party_creation_completed`      | a 파티 is stored (`POST /quests/own` but one taken alone; `POST /quests` that makes the User's Quest for the Global Event, or gathers others from a Quest taken alone; an invitation that gathers a Quest taken alone; `POST /plans` but a Plan taken alone) | `visibility` of the stored Quest: `public` (Open or Approval) or `private` (Closed) |
| `party_join_completed`          | the User is stored as a Holder, sent for the User who joined, also when the Leader accepted                                                                                                                                                                  | `how`: `joined_directly`, `invitation_accepted` or `request_accepted`               |
| `friendship_creation_completed` | a friendship is stored, sent once for each of the two Users                                                                                                                                                                                                  | `how`: `request_accepted`, `invite_link_accepted` or `requests_crossed`             |

**The beta's additions (P08 ticket 18).** `party_creation_completed` also carries `invited_count` and `global_event`;
`party_join_completed` carries `friends_in_party`, `strangers_in_party` and `leader_was_friend`, counted as the Holder
joins; `party_join_requested` (a join request stored, with `leader_was_friend`) and `party_join_answered` (`answer`
`approved` or `declined`, and the Leader's delay in whole `minutes`, sent for the Leader) are new.
`friendship_creation_completed` carries `same_party`, whether the two hold one Quest. `party_closed` is sent once per
파티 to its Leader, or the earliest Holder who chose usage data, with `members`, `pairs_not_friends`, `visibility`, the
counts of Holders who joined each way (`QuestHolder.joinedBy`; left out if any Holder's is null) and `ended`: `time_over` from the minute's check
(`src/quests/party-closings.ts`, which claims each Quest through `Quest.closedSentAt`, so two pods send it once;
`PARTY_CLOSED_CHECK=off` turns it off, as the tests do) or
`deleted` once a deletion is seen committed. Quests taken alone, Class and Tutorial Quests and booking parties send
none, and every Quest stored before the migration counts as sent. `location_sharing_changed` (`what` `master`,
`party` or `friend`, `on`, and a Friend's `level`) is sent only for a change. Properties are strings, numbers or
booleans of closed lists, typed in `src/usage/usage-events.ts`; `test/usage-registry.unit.test.ts` refuses an open
string or an id, name, title, text or place key, and a list of anything but words this server registered. A push's data also carries its Notification's `kind`.
The Party's spare events: `party_activated` for the opener (`holders`, the Quest's Holders with the opener, 0 for a
Party without a Quest, and `strangers`, whether any two of them are not Friends), `party_entered` for each later
member by any way in (`stranger_to_members`, from `PartiesService.entered`), and `holder_note_saved` for a 한마디
saved, never cleared (`visibility`, and `strangers_in_party`, whether another Holder is not the writer's Friend), never
the note. Each is read after the commit (`src/usage/party-counts.ts`).

**`context_id`.** A request's `X-Context-Id` header, a UUID and nothing else (`src/common/request-context.middleware.ts`),
is kept for the request, and every event sent while handling it for the signed-in User of that request carries it as
`context_id`, so that one flow's app and server events can be joined. Another User's event sent during it (the
applicant's `party_join_completed` when a Leader approves, a `party_closed` told to another Holder) carries none, so
that no `context_id` links two people. Anything else in the header is ignored. The minute's checks send none.

**The request's other ties (P08 ticket 19).** The middleware also keeps two more headers of the app's, each only in
its shape, and `UsageService` puts them on the same events as `context_id`, by the same rule (`tiesFor` in
`src/common/request-context.ts`): the request's own User only, never another User's event, never the minute's checks.

| Header          | Taken when                                                                                                             | On the event as | On a JSON log line                                                                   |
| --------------- | ---------------------------------------------------------------------------------------------------------------------- | --------------- | ------------------------------------------------------------------------------------ |
| `X-Context-Id`  | a UUID                                                                                                                 | `context_id`    | not logged (`context_id` once gated on, and only for a request that names a session) |
| `X-Session-Id`  | a UUID: the app's PostHog session, sent only for a User who chose usage data                                           | `session_id`    | not logged (`session_id` once gated on)                                              |
| `X-App-Release` | at most 64 characters of letters, digits, `.`, `_`, `/` and `-`; the app sends it only for a User who chose usage data | `app_release`   | not logged                                                                           |

**The gates and the consent version (P08 ticket 22).** The values tickets 19 and 21 built wait behind the gates of
`POLICY` (`src/usage/usage-events.ts`) and `LOG_POLICY` (`src/common/logger.ts`). A gate is on once the privacy policy
of consent version 3 names its values, and a gate that is on releases them only for a User whose stored consent is
version 3 or later with usage data chosen (`POLICY_CONSENT_VERSION`; `released` and `releasedProperties`, applied in
`UsageService.send`, the one place every event passes). `CONSENT_VERSION` is 3, so for a User whose consent is below
version 3 the main server sends nothing at all, of the gates or of anything else, until the account agrees again
(`usageMayBeSent`). On: `requestId`, `tokens`, `toolNames`, `runModel`, `runSteps`, `accountAge`, `questLifecycle`,
`pushSent`, and `LOG_POLICY.flowAndSession`. Off, for a value no version of the policy names: `questMembers`
(`quest_changed` with `change: removed`) and `pushDevices` (`devices` on `push_sent`).
[`docs/usage-events.md`](../docs/usage-events.md) lists each gate with the policy's sentence. The tests start with
every gate off (`test/gates-off.ts`, `test/start-app.ts`) and turn on what they test for a User whose
consent is version 3 (`test/gates.ts`), so they hold whether the code's `CONSENT_VERSION` is 2 or 3;
`test/usage-gates.unit.test.ts` and `test/usage-consent-version.integration.test.ts` run the gates as shipped.

An app that sends none of them (every app before ticket 19) is answered as before, and its events carry what they
carried. The request's own id, `req_id`, is on an event as `request_id` behind `POLICY.requestId`, and the flow and
the session are on the request's log lines behind `LOG_POLICY.flowAndSession` ("Logging", below): both for a User
whose consent is version 3. For a User whose consent is version 2 an event is matched with its request's lines by the
User id and the time.

The app decides which requests carry `X-Context-Id` (the Assistant's conversation, and a 파티, a plan or a seat's
booking; not yet a friendship or a timetable import, the app README's "Correlation"); the main server puts on an event
whatever valid id the request carried.

**A User who chose no usage data.** The app sends `X-Context-Id` whatever the choice, as it has since ticket 18, and
`X-Session-Id` and `X-App-Release` only for a User who chose usage data. Of a request with no session the main server
keeps nothing new: no event (the consent is read for each), no `context_id` or `session_id` on a log line though
`LOG_POLICY.flowAndSession` is on, and no line of the run (below). Its log lines are what they were before ticket 19.

**`account_age_days`.** The whole days since the event's own User first signed in, on every event of a User the
`accountAge` gate releases it for; for any other User the first sign-in is not read. The date is read once for each
User and then kept in the process's memory (`UsageService`, at most 10,000 Users, the oldest dropped first), since it
never changes: one read of a User's Sessions, not one for each event. A User with no Session and a failed read are not
kept, and are read again at the next event. A User's row keeps no date of
its making, so the date is the User's first Session's (`UsersService.accountMadeAt`; a sign-in makes the User and then
a Session, and Sessions are never deleted): no column and no migration. The app holds no such date. Left out for a User
with no Session, and when the read fails.

**`assistant_run_completed` (P08 ticket 19).** One for each run of the model for `POST /assistant/messages`, answered
or not, sent as the run ends for the User who asked, with the request's ties. `POST /assistant/answers` and the taps
run no model and send none; a request refused before the model (no key, the day's messages used up) sends none. It is
a new event beside `assistant_reply_completed`, which still counts answers with 200 and nothing else.

| Property                                                                   | Sent                          | What it is                                                                                                                                                          |
| -------------------------------------------------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `outcome`                                                                  | always                        | `answered`; `no_answer` (the steps ran out on tools, or nothing to say or show); `timeout`; `model_error` (the provider refused or failed); `error` (anything else) |
| `total_ms`                                                                 | always                        | the whole run                                                                                                                                                       |
| `user_messages`                                                            | always                        | how many messages of the User the request held, the new one among them: the app's `turn` for a conversation started in this run of the app                          |
| `model`, `via`                                                             | once `POLICY.runModel` is on  | the model's id as the provider is asked for it (`MODEL_IDS`), and the provider, `anthropic` or `openrouter`                                                         |
| `steps`                                                                    | once `POLICY.runSteps` is on  | the model calls that ended                                                                                                                                          |
| `tool_calls`, `tool_errors`                                                | once `POLICY.runSteps` is on  | every call of a tool, and those that threw or that the tool's schema refused                                                                                        |
| `tool_ms`                                                                  | once `POLICY.runSteps` is on  | the time inside tools summed over the calls; the tools of one step run together, so `total_ms - tool_ms` is at least the time inside the model                      |
| `finish`                                                                   | once `POLICY.runSteps` is on  | the last step's finish reason (`stop`, `length`, `content-filter`, `tool-calls`, `error`, `other`), `none` for a run that ended before its first step did           |
| `tools`                                                                    | once `POLICY.toolNames` is on | the names of the chat's own tools that were called, each once, in the alphabet's order; a name the model made up is left out                                        |
| `input_tokens`, `output_tokens`, `cache_read_tokens`, `cache_write_tokens` | once `POLICY.tokens` is on    | the run's token counts, summed over its steps                                                                                                                       |

Every one of these gates is on, for a User whose consent is version 3. The privacy policy of consent version 2 names
the Assistant's answer with its result ("완료, 또는 실패와 그 이유"), the time the answer took ("답이 오기까지 걸린
시간") and which question of the flow it was ("그 흐름에서 몇 번째 질문인지"): `outcome`, `total_ms` and
`user_messages`, which every User who chose usage data sends. The model, the provider, the counts of steps and tool
calls, the time inside tools, the finish reason, the tools' names and the token counts are named from version 3 on.

Each run has a record of its own (`src/assistant/run-record.ts`), a `RunObserver` (`src/assistant/run-observer.ts`)
that `AssistantService` makes for the run and that also tells the benchmark's observer when one is bound: one shared observer could not tell two runs at
once apart. It keeps counts, times and names of this server's own tools, never a tool's input or result, the question
or the answer. The event is handed to `UsageService.sent` after the run, which returns at once, and a record that
cannot be read is one warning: the answer waits for nothing and nothing reaches the request. The record does not import the model library, which ADR 0005 keeps
to `adapter.ts`: `adapter.ts` says whether an error is the provider's (`isModelFailure`).

The run's counts, times and token counts (input, output, cache read, cache written) are written to the run's log line,
`The Assistant's run ended: answered, 3 steps, 2 tool calls, 6210 ms (840 ms in tools), tokens …`, whatever the
event's gates say. The line is written only for a request that names the app's session, which the app sends only for
a User who chose usage data: a run of a User who chose no leaves no such line.

Every event also carries `source: "server"` and the request's ties above, and nothing else: no text of a message or an answer, no title, Place,
coordinates, name, Student Number or Friend list, no person property, and GeoIP is off. Not counted: a Quest taken
alone, a Class Quest, a Tutorial Quest, a booking party's Quest and its invitation accepted with the room's consent,
the Party (활성 파티), the admin site's befriending and the demo seed. The event names and their properties are typed
in `src/usage/usage-events.ts`, and `UsageService.sent(userId, event, properties)` takes only those.

**Consent.** Before each event the service reads the account with `UsersService.usageMayBeSent` (Consent, above) and
sends nothing unless it holds a version of at least `CONSENT_VERSION` with usage chosen. No copy is kept, so a change
of the switch in 내 정보 holds from the next event. A failed read drops the event with a warning.

**Never in the way of a request.** `sent` returns at once: the read and the send run beside the request, which waits for
neither. Each event is its own request to PostHog (`captureImmediate`), tried once and given 5 seconds; a failure or a
timeout drops it and logs one warning that names the error's type and its cause's, such as `A usage event was not sent
to PostHog: CaptureError (AbortError)`, never the token or the error's message. At the application's close the client's
`shutdown` sends what is still pending, waiting at most 3 seconds.

**The setting.** `POSTHOG_PROJECT_TOKEN`, the project's token (`phc_…`), optional and empty by default. Empty, as in
development, the Dev Server and the tests that do not set it, no client is made and nothing is sent; there is no
route. A value of another shape refuses the start without repeating it. PostHog's host, `https://us.i.posthog.com`,
is a constant. The token is a write-only client token, but it is kept out of the repository and of every log line
all the same. In Production it is the parameter `posthog-project-token` (`infra/production/README.md`: Usage data in
PostHog).

**A Quest's changes and the pushes sent (P08 ticket 21).** Two more events, each behind a gate of `POLICY`
(`src/usage/usage-events.ts`) that is on, for a User whose consent is version 3. A removal (`change: removed`) waits
behind `questMembers` too and `devices` behind `pushDevices`, both off: the policy names neither.

- `quest_changed` (`POLICY.questLifecycle`), for the User who changed a Quest they hold, once the change is committed:
  `change` (`done`, `undone`, `settings`, `step_added`, `step_edited`, `step_cancelled`, `left`, `ended`, or `removed`
  for the Leader who removed a member, never for the member; no `settings` or `step_added` for a request the app
  marks `X-Usage-Part: making`, which fills in a Quest it is making), `party` (another held it then), and for a mark of done, a leaving, an ending and a
  removal `hours_since_made`, whole hours. The Quest's `createdAt` is read only while the gate is on
  (`src/quests/quest-made-at.ts`).
- `push_sent` (`POLICY.pushSent`), one for each User of a push handed to Expo: `kind` in the five words of the app's
  `push_opened` (`pushWord`), `devices`, `delivered` (Expo took it for at least one device), and `push_id`, a random
  UUID made for that User's push. The push carries the same id in its data (`pushId`), and the app's `push_opened`
  echoes it, so the pushes opened divide by the pushes sent. The id is added by the service beside the registry's
  properties, which may hold no id. An id is made only for a User the gate releases the event for
  (`UsageService.releasedFor`, one read of the push's Users' consents): the push of any other User carries what it
  carried, and no id is made while the gate is off.

Both read the account's consent as every event does. [`docs/usage-events.md`](../docs/usage-events.md) is the
dictionary of every event of the app and of this server; `test/usage-dictionary.unit.test.ts` reads the registry
through the compiler and fails when the two disagree on an event or a property, either way.

In a test, `test/usage.ts` gives a placeholder token and `PostHogStub`, which stands in for PostHog's client and keeps
each event: `startApp(…, { posthog: stub.clients })`. No test reaches PostHog.

## Friends

Every User has a Friend ID: 8 characters from capital letters and digits, without `0`, `O`, `1`, `I` and `L`, such as
`7KX2M9QD`. The server makes it at random when it creates the User (`src/users/friend-id.ts`) and draws another when
one is already held, the database keeps it unique, and it never changes. The User gives it to someone in any way they like, and that person sends a Friend
Request to it. The routes, all a User's:

- `GET /friend-ids/:friendId` answers the owner's `{ "name": ..., "department": ... }`.
- `POST /friend-requests` with `{ "friendId": "7KX2M9QD" }` sends a Friend Request to the owner and answers
  `201 { "status": "waiting" }`. When the owner's own request to the sender is waiting, the two become Friends at once,
  no request is left, and the answer is `201 { "status": "friends" }`. A repeat is refused as a request already sent,
  so it takes no `Idempotency-Key`. `{ "userId": "..." }` in place of the Friend ID, as a 파티's member rows send it,
  goes only to a User who holds a Quest with the sender; a user id nobody holds is refused the same way.
- `GET /friend-requests` answers the waiting requests sent to the User and those the User sent, the newest first, each
  with the other User's id:
  `{ "received": [{ "id", "sender": { "id", "name", "department" }, "sentAt" }], "sent": [{ "id", "receiver": { ... }, "sentAt" }] }`.
- `POST /friend-requests/:id/accept` makes the two Friends, and `POST /friend-requests/:id/decline` removes the request.
  Only its receiver answers it. `POST /friend-requests/:id/cancel` removes it, and only its sender cancels it. Each
  answers 204.
- `GET /friends` answers the User's Friends in the order of their names:
  `[{ "id", "name", "department", "friendId", "level", "seen", "sharing", "visible", "askedOff", "askedPlan", "friendsSince" }]`,
  where `id` is the Friend's User id, `friendId` the Friend's Friend ID, `level` the User's own end of the friendship, `seen` what the two see of each
  other by the friendship (the lower of the two ends, `timetable` while either Master Switch is off; a common Party
  does not raise it, and nothing else of the Friend's own end is given), `sharing` whether `level` is above
  `timetable`, `visible` whether the User sees the Friend's position or Place on the map now, never why not (see
  [Location Sharing](#location-sharing)), `askedOff` and `askedPlan` whether the app has asked the User about the
  Friend (see [Asking once](#asking-once)), and `friendsSince` when the friendship was accepted, in Korea with its
  offset (`2026-11-15T14:03:27+09:00`). The Friend ID and the date tell apart two Friends of the same name on their
  profile card.
- `DELETE /friends/:userId` ends the friendship for both and answers 204.
- `PUT /friends/:userId/level` with `{ "level": "timetable" }`, `"building"`, or `"exact"` sets what the User lets the
  Friend see of where they are, and answers 204. It changes the User's own end only.
- `PUT /friends/:userId/sharing`, for an app of before the levels: `{ "on": true }` sets the User's end to `exact`, and
  `{ "on": false }` to `timetable`.

A Friend ID is read in capitals, so one typed in small letters is found too. The refusals each have a `code`:

| Refusal                                                                    | Status | `code`                        |
| -------------------------------------------------------------------------- | ------ | ----------------------------- |
| A Friend ID nobody holds, looked up or sent to                             | 404    | `FRIEND_ID_NOT_FOUND`         |
| A Friend Request to the sender's own Friend ID                             | 400    | `OWN_FRIEND_ID`               |
| A Friend Request to the sender's own user id                               | 400    | `OWN_USER_ID`                 |
| A Friend Request by user id to a User who holds no Quest with the sender   | 403    | `NOT_FELLOW_HOLDER`           |
| A Friend Request to a Friend                                               | 409    | `ALREADY_FRIENDS`             |
| A Friend Request to a User the sender's request already waits for          | 409    | `FRIEND_REQUEST_ALREADY_SENT` |
| An answer to a request that is not waiting for it from this User           | 404    | `FRIEND_REQUEST_NOT_FOUND`    |
| Ending a friendship, or setting its level, with a User who is not a Friend | 404    | `FRIEND_NOT_FOUND`            |

A request answered or cancelled already is not waiting, so a second answer gets `FRIEND_REQUEST_NOT_FOUND`.

How they are stored: the table `friendships` holds one row for two Users, a waiting Friend Request while `accepted_at`
is empty and a friendship once it is set. The row keeps the two Users in the order of their ids, `user_a_id` before
`user_b_id`, and `sender_id`, who sent the request. A unique index on the two Users therefore allows one friendship or
one waiting request between them, whichever sent it. Every change between two Users also locks both Users' rows in the
order of their ids first, so that two requests that cross, or two answers to one request, run one after the other: the
later sees what the earlier left and is refused or makes the two Friends. Another feature asks whether two Users are
Friends with `FriendsService.areFriends(userId, otherUserId, tx?)`, exported by `FriendsModule`.

After each change, `friends-changed` goes to both Users: when a request is sent, accepted, declined or cancelled, and
when a friendship ends. It carries nothing, and the app fetches `GET /friends` and `GET /friend-requests` again (see
[Signals](#signals)).

A friendship starts at `building` on both ends, so accepting a Friend Request starts Location Sharing between the two
at the building. The table keeps each User's level at their own end, in `user_a_level` and `user_b_level`.

### Asking once

The app asks a User at two moments and asks each once; the server keeps when it first asked
(`src/friends/friend-asks.service.ts`). Nothing about a question reaches the other User, and none of these routes sends
a signal of its own.

- **Before turning location off**: before a Friend's level is set to `timetable` from above it, the app asks about that
  Friend, and before the Master Switch is turned off, about the Master Switch. Each answer, "취소" included, is recorded:
  `POST /friends/asked` with `{ "userIds": ["..."], "moment": "off" }`, or `POST /users/me/master-switch/asked` with no
  body. The Master Switch's "건물까지만" sends `PUT /users/me/friend-levels` with `{ "level": "building" }`, which
  lowers every Friend above that level to it at the User's end, with the announcements a change of each level sends.
- **After a first Plan with a Friend**: the reply of `POST /plans` gains
  `"askLevels": [{ "userId", "name", "level" }]`, the Friends of the Plan whom the User was not asked about yet, in the
  Plan's order, each with the User's end; none once all were asked. The app records an answer or a skip with
  `POST /friends/asked` and `"moment": "plan"`, and sets a chosen level with `PUT /friends/:userId/level`. Accepting an
  invitation never asks.

Each answers 204, and a repeat keeps the first time. `POST /friends/asked` takes 1 to 8 User ids and is refused with
`FRIEND_NOT_FOUND` when one is no Friend, recording nothing. Stored: `off_asked_at` and `plan_asked_at` at each end of a
friendship (`user_a_off_asked_at`, …), and `users.master_off_asked_at`. `GET /friends` gives them as `askedOff` and
`askedPlan`, and the lobby as `masterOffAsked`.

An Administrator sets up demo accounts through `src/friends/admin-friends.controller.ts`, whose routes need an
Administrator's access token (see [Administrators](#administrators)). Nothing else about a User is read or changed
there:

- `GET /admin/users` answers every User as
  `{ "id", "name", "email", "department", "friendId", "onboarded", "friendCount" }`, where `friendCount` is the number
  of their Friends. The order is by name in the Korean order, then by email address; Users before onboarding, whose
  name and department are empty, come last.
- `GET /admin/users/:id/friends` answers the User's Friends in the order of `GET /friends`, each as
  `{ "id", "name", "email", "department", "friendId", "since" }`, `since` being when the friendship started.
- `POST /admin/friendships` with `{ "userAId": "...", "userBId": "..." }`, in either order, makes the two Friends and
  answers 204. The friendship is stored and announced as an accepted Friend Request's: the same row, both at `building`,
  and `friends-changed` to both once it is stored. A Friend Request waiting between the two becomes the friendship and
  keeps its sender, as accepting an Invite Link does; otherwise the sender is `userAId`. A repeat is refused as already
  Friends, so it takes no `Idempotency-Key`.
- `DELETE /admin/friendships/:userAId/:userBId`, in either order, ends the friendship as `DELETE /friends/:userId`
  does, and answers 204: `friends-changed` to both and `position-removed` to each who saw the other.

Both changes go through `FriendsService`, so a change by an Administrator and one by either User lock the two Users
alike and run one after the other. The refusals each have a `code`, checked in the order of the table, and a refusal
stores nothing and sends no signal:

| Refusal                                                        | Status | `code`               |
| -------------------------------------------------------------- | ------ | -------------------- |
| Making a User a Friend of themselves                           | 400    | `SAME_USER`          |
| Reading the Friends of, or making a Friend of, an unknown User | 404    | `USER_NOT_FOUND`     |
| Making a Friend of a User before onboarding                    | 409    | `USER_NOT_ONBOARDED` |
| Making two Friends Friends                                     | 409    | `ALREADY_FRIENDS`    |
| Ending a friendship between two Users who are not Friends      | 404    | `FRIEND_NOT_FOUND`   |

An id that is not a UUID gets 400 before any of these. Unknown Users are not Friends, so ending a friendship between
them gets `FRIEND_NOT_FOUND`.

## Invite Links

A User creates an Invite Link and sends it through any messenger. Whoever opens it sees who sent it and, on accepting,
becomes the sender's Friend with no further step. A link works once and for 24 hours, and a User may hold several
unused ones. The routes, all a User's:

- `POST /invite-links`, with no body, answers `201 { "url": "https://…/invite/<token>", "expiresAt": "…" }`. The
  address is `PUBLIC_URL` followed by `/invite/` and a random token of 43 characters. A repeat creates one more link, so
  it takes no `Idempotency-Key`.
- `GET /invite-links/:token` answers `{ "sender": { "name", "department" }, "status": … }`, where `status` says whether
  the User asking can accept it: `usable`, `used`, `expired`, `own` (the User's own link) or `friend` (from a Friend).
- `POST /invite-links/:token/accept` makes the two Friends, turning a Friend Request waiting between them into the
  friendship, uses the link up and answers 204. `friends-changed` goes to both. Declining sends nothing: a link nobody
  accepted stays usable until it expires.

| Refusal                                    | Status | `code`                  |
| ------------------------------------------ | ------ | ----------------------- |
| A token nobody made, looked up or accepted | 404    | `INVITE_LINK_NOT_FOUND` |
| Accepting the User's own link              | 400    | `OWN_INVITE_LINK`       |
| Accepting a link that was used             | 409    | `INVITE_LINK_USED`      |
| Accepting a link past its 24 hours         | 410    | `INVITE_LINK_EXPIRED`   |
| Accepting a link from a Friend             | 409    | `ALREADY_FRIENDS`       |

The table `invite_links` keeps the SHA-256 of each token, not the token, with the sender, `expires_at` and `used_at`.
Accepting runs through `FriendsService.befriend(senderId, receiverId, alongside)`, which locks both Users as every
change between two Users does and runs `alongside`, here the link's use, in the same transaction. The link is used up
only while `used_at` is still empty, so of two Users who accept one link at the same moment one becomes the Friend and
the other gets `INVITE_LINK_USED`.

In a browser the link's address answers a page, `GET /invite/<token>`, without a sign-in
(`src/invite-links/invite-page.ts`): the app's wordmark, "SNU Now 친구 초대", one button "SNU Now에서 열기" that opens
`snunow://invite/<token>`, and under it "앱이 설치돼 있어야 열려요.". A messenger that opens links in its own browser, an
iPhone, whose build declares no link that opens the app, and a phone without the app show it; a phone that verified
the App Link opens the app without it. The page looks nothing up, so a token nobody made, a used one and an expired one
get the same page, which names no sender: the app's accept screen says who sent the link and whether it can be
accepted. It does not open the app by itself, which a browser blocks without a press, and it has no link to an APK. A
token not of an Invite Link token's form, 43 characters of base64url, answers 404 with "찾을 수 없는 초대 링크예요", no
button and nothing of the address. The page loads nothing and runs no script, which its `Content-Security-Policy`
enforces, and asks search engines not to index it (`X-Robots-Tag: noindex` and the robots meta tag). Its wordmark is
`docs/design/app-icon/sign-in-wordmark.svg`, copied into the page; a new design is copied again.

Android opens the app from the link through App Links. It asks for `GET /.well-known/assetlinks.json` on the link's
host, without a token and following no redirect, and the server answers the Digital Asset Links file: the app's package
name, `com.bonnieandclaude.snunow`, and the SHA-256 fingerprints of the certificates the app is signed with. Two
settings serve this:

- `PUBLIC_URL`: the address the apps reach this server at from outside, such as `https://snunow.example`, without a
  path. App Links need https; `http://localhost:3000` serves for development, where the app opens a link only
  through `snunow://invite/<token>`. A link made under one address stops working when the address changes.
- `ANDROID_CERTIFICATE_FINGERPRINTS`: the fingerprints separated by commas, so that a development build and the demo
  build both open the links. `.env.example` holds the one of the Expo template's debug key, which signs development
  builds.

A certificate's fingerprint is the `SHA256:` line that `keytool` prints for its keystore, for the debug key:

```bash
keytool -list -v -keystore android/app/debug.keystore -alias androiddebugkey -storepass android -keypass android
```

For a build signed on EAS, `eas credentials` shows the SHA-256 fingerprint of the Android keystore. An app the Play
Store signs needs the fingerprint of the app signing key from the Play Console as well.

## Location Sharing

A User's app uploads the phone's positions, and the User's Friends see the User's Avatar move on their map. The
numbers below are provisional until P17 has checked them on a phone.

- **The Master Switch** turns all of a User's Location Sharing on or off. It is kept on the User
  (`users.master_switch_on`), starts off, and signing in and signing out leave it as it is.
  `PUT /users/me/master-switch` with `{ "on": true }` or `{ "on": false }` answers 204, and the lobby returns it as
  `masterSwitch`. Turning it off clears the User's position.
- **The level of a friendship** is each Friend's own, on their end of the friendship: `timetable` (the Timetable
  only), `building` (the Place they are in), or `exact` (their position). It starts at `building` (see
  [Friends](#friends)).
- **Who sees what of whom** (`src/location-sharing/friend-level.ts`): nothing while either Master Switch is off; the
  position between members of a common Party who both have its switch on; and otherwise the lower of the two ends of
  their friendship. The rule is the same both ways, and a User who lowers their end also sees the other no higher. A
  viewer at `exact` sees the subject's position, which is kept only inside the [Campus Boundary](#campus-boundary). A
  viewer at `building` sees only the Place the position is in, at the Place's own point, and nothing while it is in no
  Place: no position of the subject ever reaches them. A Friend off campus, one at `timetable` and one whose position
  has expired look the same: no position, and `visible` false.
- `POST /positions` with `{ "latitude": 37.4594, "longitude": 126.95199, "accuracy": 12, "measuredAt": "..." }`
  uploads a position, where `accuracy` is the radius in metres within which the phone places itself and `measuredAt`
  the time the phone measured it, in ISO 8601 with an offset. It answers
  `200 { "offCampus": false, "privateZone": false }` when the position was kept. A position outside the Campus Boundary
  is not kept and clears the one stored, and the answer is `200 { "offCampus": true, "privateZone": false }`: the app
  tells the User that they are not shared because they are off campus. The Boundary is checked in server code, without
  a database query. A position inside one of the User's [Private Zones](#private-zones) is not kept either and clears
  the one stored, and the answer is `200 { "offCampus": false, "privateZone": true }`. Each upload replaces the one
  before, so it takes no `Idempotency-Key`.
- `GET /positions` answers what the User may see now of each subject: `{ "userId", "latitude", "longitude",
"measuredAt", "level": "exact" }` with the position, or `{ "userId", "placeId", "latitude", "longitude",
"measuredAt", "level": "building" }` with the Place's id and point. Each also has `nearPlace`, the name of the Place
  nearest the subject, and `walkMinutes`, the walk to that Place from the Place nearest the User's own last position,
  from the walking table ([ADR 0010](../docs/adr/0010-travel-time-from-a-walking-table-and-logged-shuttle-times.md)):
  0 when both are the same Place. Either is null when its Place is unknown, and `walkMinutes` also while the User has
  no position kept. The app fetches it when it connects, reconnects and returns to the front, and every minute while
  a screen shows the positions.

An upload is refused, and nothing is stored, with these codes. The three numbers are `MAX_POSITION_AGE_MS`,
`MAX_POSITION_LEAD_MS` and `MAX_ACCURACY_METRES` in `src/location-sharing/location-sharing.service.ts`.

| Refusal                                                   | Status | `code`                    |
| --------------------------------------------------------- | ------ | ------------------------- |
| The User's Master Switch is off                           | 409    | `MASTER_SWITCH_OFF`       |
| Measured more than 60 seconds ago                         | 400    | `POSITION_TOO_OLD`        |
| Measured more than 10 seconds ahead of the server's clock | 400    | `POSITION_IN_THE_FUTURE`  |
| An accuracy radius over 100 metres                        | 400    | `POSITION_TOO_INACCURATE` |

What is stored: only each User's latest position, in Redis under `position:<userId>` as
`{ "latitude", "longitude", "measuredAt", "placeId" }`, `placeId` being the Place it is in or null, which expires 10
minutes after it was stored. Redis counts the 10
minutes. No position is written to the database or to a log (the request lines of `/positions` carry no body,
[Logging](#requests)), and no history is kept. The position is cleared when the
User turns the Master Switch off, uploads a position off campus or inside one of their Private Zones, makes a Private
Zone round the position stored, and when the User's session ends, by a sign-in on
another phone, a sign-out or a used refresh token, so that the phone's last position does not linger.

What is pushed, through the [socket server](../socket-server/README.md#signals):

- Each position kept goes as `position`, in the form `GET /positions` gives without `nearPlace` and `walkMinutes`
  (the minutes are each viewer's own), to the Users who may see the subject at
  that moment: to a viewer at `exact` each time, and to one at `building` only when the Place differs from the one of
  the position before. Delivery is lossy on purpose: only the newest position matters.
- `position-removed`, with `{ "userId" }`, the subject, goes at once to each viewer who could see something of the
  subject before a change and nothing after it: when either turns the Master Switch off or lowers the friendship to
  `timetable`, when the friendship ends, when the subject leaves the Campus Boundary or enters one of their Private
  Zones, or every Place for a viewer at
  `building`, and when the subject's session ends.
- A viewer who sees only the subject's Place after a change and saw the position, or nothing, before it gets
  `position` with the Place at once: when the friendship is lowered from `exact` to `building`, or raised from
  `timetable`, and when a common Party ends for Friends at `building`. One raised to `exact` gets the next upload.

`VisibilityService` in `src/location-sharing/visibility.service.ts`, exported by `LocationSharingModule`, is the one
place that decides who sees what of whom:

- `viewersOf(subjectId)`: who may see the subject now, each with their level.
- `visibleTo(viewerId)`: what the viewer may see now of each subject, as `GET /positions` gives it.
- `announceRemovals(userId, change)`: runs `change`, a change that may alter what the User sees or what others see
  of the User, and tells each viewer whose sight of a subject it altered, as above. It compares who sees what of whom
  among the pairs that include the User, before and after the change. Pass the User whose switch, level, relationship
  or position the change touches: every sight it can alter includes that User, so a new cause, such as leaving a
  Party, only wraps its change in it. A change that touches several Users at once, as the end of a Party does, passes
  them all as a list, and each sight is announced once.

### Private Zones

A User draws round an area of the campus, and inside it their position is not kept: Friends see them as off campus,
at the Timetable only, with no reason given. The User's own map and Assistant are not lowered, since the phone sends
its own position with each request. Each zone (`private_zones`) is one closed outline, a ring of points left open, and
only its owner reads it; no Assistant tool does. A User keeps at most five.

- `GET /users/me/private-zones` answers `{ "zones": [{ "id", "label", "outline", "createdAt" }] }`, the oldest first.
- `POST /users/me/private-zones` with `{ "outline": [{ "latitude", "longitude" }, ...] }` answers 201 with the zone.
  A last point that repeats the first is dropped. The server names the zone after the Place nearest the middle of the
  outline's bounding box, "301동 근처", or "그린 구역" with no Place within 150 m. A zone round the position stored
  clears it at once.
- `DELETE /users/me/private-zones/:id` answers 204, and 404 `PRIVATE_ZONE_NOT_FOUND` for a zone that is not the
  User's. The User shows again from their next upload outside every zone.

A position is inside a zone when the outline encloses it by the nonzero winding rule, SVG's default fill, so that a
loop that crosses itself hides everything the app shows filled, or when it lies within 10 m of the outline. Each upload
reads the User's zones once by an indexed query, without a cache (`src/location-sharing/private-zones.service.ts`).

| Refusal                                                                          | Status | `code`                    |
| -------------------------------------------------------------------------------- | ------ | ------------------------- |
| Not `{ outline }`, or fewer than 3 or more than 200 points                       | 400    | `PRIVATE_ZONE_INVALID`    |
| A point more than 300 m outside the Campus Boundary, or none inside it           | 400    | `PRIVATE_ZONE_OFF_CAMPUS` |
| An outline that fits in a 17 m square: both sides of its bounding box under 17 m | 400    | `PRIVATE_ZONE_TOO_SMALL`  |
| Five zones already                                                               | 409    | `PRIVATE_ZONES_FULL`      |

## Administrators

An Administrator is not a User, even when the same person also uses the app. Administrators sign in to the admin site,
are kept in their own table and get access tokens of their own. They never appear among Users, and a User's access
token and an Administrator's are each refused where the other belongs.

Signing in and out:

- `POST /admin/auth/google` with `{ "idToken": "..." }` answers `200 { "accessToken": "..." }`. The ID token must be
  issued to the admin site's client (`GOOGLE_ADMIN_CLIENT_ID`); one issued to the app's gets 401. Any Google domain is
  accepted, but the email address must be verified and registered; otherwise 403. Signing in creates no User.
- The first sign-in binds the Google account to the registered address. After it the Administrator is recognised by the
  account, and another account with the same address gets 403.
- The access token has the audience `snu-now-admin`, the Administrator's id and no email address. It is valid for 8
  hours and comes without a refresh token: when it expires, the admin site sends the person through Sign in with Google
  again. There is no idle timeout; ticket 14 says why.
- `GET /admin/auth/me` answers the signed-in Administrator as `{ "id", "email" }`, for the admin site to show.
- `POST /admin/auth/sign-out` answers 204 and ends every access token issued to that Administrator so far, in every
  browser. A new sign-in works afterwards.

Registering and removing:

- When the server starts with no Administrator registered, as on a new database, it registers the addresses in
  `INITIAL_ADMINISTRATOR_EMAILS`. After that the setting registers nobody, but it must still hold valid addresses.
- `GET /admin/administrators` lists the Administrators as `{ id, email, signedIn }`, ordered by email address.
- `POST /admin/administrators` with `{ "email": "..." }` registers an address of any Google domain and answers 201 with
  the Administrator. Case is ignored. Registering an address that is already registered changes nothing and answers 201
  with the existing record.
- `DELETE /admin/administrators/:id` removes an Administrator, the caller included, and answers 204. An unknown id gets
  404 and an id that is not a UUID 400. Removing the last one gets 409, also when two Administrators remove each other
  at the same moment.

Writing a test log line, for the admin site's Log test page:

- `POST /admin/log-test` with `{ "level": "info" | "warn" | "error" }` writes exactly one line at that level through
  `LogTestController`'s logger (info through `log`) and answers 204. The Administrator is named by ID, never by email
  address:
  - `A test info line from the admin site, by Administrator <id>`
  - `A test warning from the admin site, by Administrator <id>`
  - `A test error from the admin site, by Administrator <id>`
- Another level, or no body, gets 400 and nothing is logged.
- It changes nothing else, so it needs no Idempotency-Key: a repeat writes one more test line. In Production the warn
  and error lines reach the Slack channel and the info line does not ([Logging](#logging)), which is how the page checks
  the whole path. The load balancer refuses `/admin/*`, so there only the admin site reaches it.

Mark an administrative route, or a whole controller, with `@AdministratorOnly()` from
`src/common/administrator-only.decorator.ts`, and put its path under `/admin`:

```ts
@AdministratorOnly()
@Controller('admin/events')
export class AdminEventsController {
```

- It needs an Administrator's access token in `Authorization: Bearer <accessToken>`. A request without one, or with a
  User's access token or a Google ID token, gets 401.
- Every request reads the Administrator, so a removed Administrator, or a token issued before their last sign-out, gets
  401 at once.
- A handler reads the signed-in Administrator with `@CurrentAdministrator() administrator: SignedInAdministrator`, as
  `src/auth/administrator-auth.controller.ts` does.
- In a test, `signInAsAdministrator(app)` from `test/sign-in.ts` signs in as `admin@example.com`, the initial
  Administrator of the test settings, and `signInAsNewAdministrator(app)` registers a new one and signs in as them. The
  test files share one database, so sign out or remove only a new one.

## Global settings

Global settings are the settings an Administrator changes at run time, for the whole service, without a Release.
They are separate from the env settings in `src/common/settings.ts`, which stay as they are and are read at start.

- Each one is registered in code, in `registeredSettings()` in `src/global-settings/registered-settings.ts`, with a
  name, a type (`STRING`, `INTEGER` or `BOOLEAN`), a default and, when it has them, its allowed values and a check of
  its own, and a `label` that names a value on the Settings page. Five are registered: `llm.key`, the name of the AI's
  key ([Assistant](#assistant)); the switches of the step after a Collection ([Global Events](#global-events)),
  `judgement.automatic`, `sameEvent.titleRule` and `sameEvent.aiChoice`; and `collection.extraSnu`, whether the worker's
  schedule collects extra.snu, which the worker asks ([Requests from the worker server](#requests-from-the-worker-server)).
  The four switches are `BOOLEAN` with the labels on and off. A switch's default is its env setting,
  `AUTOMATIC_JUDGEMENT`, `SAME_EVENT_TITLE_RULE`, `SAME_EVENT_AI_CHOICE` and `EXTRA_SNU_COLLECTION`, so a server with nothing saved behaves as before, and a saved value wins over it until it is
  saved again. The two that call the model refuse `true` when the server holds no key, `OPENROUTER_API_KEY` or one in
  `LLM_KEYS`.
- The table `settings` holds a row only for a setting that was saved. A setting with no row has its default. The table
  `setting_changes` keeps every save: the old and the new value, the Administrator and the time. The one row of
  `settings_revision` counts the saves.
- A save checks the name against the registry and the value against its type and allowed values, and writes the
  setting, its history row and the revision in one transaction. A setting's own `check`, when it has one, refuses a
  save with its reason, whoever saves.
- Each pod loads every row at start and does not start when it cannot. Every minute at second 0 it reads the revision
  and reloads the rows when it changed, so a change applies on every pod at the next minute, the saving pod included.
  A failed check keeps the last copy and logs. A read of a setting makes no query.
- A row whose value the registry no longer takes, for example a value that is no longer allowed, reads as the default
  and logs a warning. A row of a name no longer registered is ignored.

The admin site's Settings page changes them through these routes, guarded like every `/admin` route. Any
Administrator may change any setting.

- `GET /admin/settings` lists every registered setting in the registry's order, each with `name`, `type`,
  `description`, `default`, `value`, `allowed` and `lastChange`. `value` is the one in effect on the pod that answers;
  `allowed` is null when any value of the type is allowed, or each allowed value as `{ value, label }`; `lastChange`
  is null, or the latest save as `{ newValue, appliesAt }`. `llm.key` labels each key's name with its provider, such
  as `default (OpenRouter)`, and never gives a key's value.
- `PUT /admin/settings/:name` with `{ "value": "..." }`, the value as text, saves it and answers `200 { appliesAt }`,
  the next minute. An unregistered name, a value of the wrong type or not allowed, or one the setting's check refuses,
  such as a key name the server has no key for, gets 400 with the reason as `message`, and nothing is saved.
- `GET /admin/settings/history` lists the latest 100 saves, newest first, each with `name`, `oldValue`, `newValue`,
  `administratorEmail`, `changedAt` and `appliesAt`.

To register a setting, add it with `defineSetting()` from `src/global-settings/registry.ts`, and read it with
`GlobalSettings.get(THE_SETTING)`, which answers a value of its type:

```ts
export const ROUND_MINUTES = defineSetting({
  name: 'rounds.minutes',
  type: 'INTEGER',
  description: 'How long a round lasts.',
  default: 10,
});
```

`registeredSettings()` takes what the server holds at start, such as the AI's keys (`AI_KEYS`, built once from the
checked settings in `src/common/ai-keys.module.ts`), and `GlobalSettingsModule` provides the registry from it, so a
default or allowed values known only at start come from there. A server whose registry gives a default that is not allowed, or one name
twice, does not start.

## Global Events

A Global Event is an Event published to every User. The worker server collects them from the university's events list
and programme site, extra.snu, and posts them to `/global-events/collected` (see
[Requests from the worker server](#requests-from-the-worker-server)). Users read the published ones, and Administrators
read every one, and create and change them, through the routes below.

A Global Event, model `GlobalEvent` in `prisma/schema.prisma`, holds:

- `title` and `description`. A collected event's description is the post's body as text, one line of the page per
  line.
- `startsAt` and `endsAt`, both optional, because a Draft may have neither. A day read without a time of day is stored
  at 00:00 Asia/Seoul.
- `place`, the place as text, and its position, `latitude` and `longitude`. All three are optional.
- `state`, one of four:
  - `draft`: not shown to Users. A collected event that could not be read fully, or one an Administrator is writing. An
    Administrator publishes it or discards it.
  - `published`: shown to Users. A published event has a title, a start and a position.
  - `cancelled`: an event an Administrator called off after it was published.
  - `discarded`: an event that should not be shown, such as a post that is not an event. It stays stored, so that the
    next Collection does not bring its post back.
- `version`, which starts at 1 and which every change by an Administrator raises by one, so that a change made from an
  older version is refused (see below).
- `publicationRoute`, how it came to be published: `administrator`, `rule` or `judgement`. It is empty while a Draft and
  on an event discarded as a Draft. An Administrator's publishing or editing sets `administrator`, since they have
  looked at it; cancelling leaves it as it is.
- `needsAdministrator`, a flag that an Administrator must look at it.
- For a collected event, its links to its Source Posts (below). An event an Administrator creates has none.

A **Source Post**, model `SourcePost`, is one post on a Source, stored once: its `source`, its `key` on that Source
(SNU Now's `bbsidx`, extra.snu's `dataSeq`) and its `address`; (`source`, `key`) is unique. It is read as one or more
numbered sessions, model `SourcePostSession`, each linked to one Global Event with its `number`, how it was attached
(`attachedBy`: `own` for the event made from it, `rule`, `ai` or `administrator`) and the `reason`; (Source Post,
`number`) is unique, and a Global Event can have links from several posts. What differs by Source, whether a building
number alone is taken as Gwanak and the pattern by which a body's link names a post, is a setting of that Source in
`src/global-events/post-sources.ts`, so that the steps reading a post do not ask which Source it came from.

`publicationRoute`, `needsAdministrator` and the links are for Administrators, and no DTO the app receives carries them.
The app's `sourceUrl` is the address of the event's own post. The columns `post_number` and `source_url` of
`global_events` were moved to Source Posts by the migration `add_source_posts`; nothing reads or writes them, and a
later migration drops them, once no pod of an older server can run.

An event has ended when its end has passed or, when it has no end, once the day of its start has passed in Asia/Seoul:
an event without an end that starts today is listed until midnight. The same rule decides both lists of published
events below.

`GET /global-events` with a User's access token answers the published Global Events that have not ended, ordered by
start, then by title. The app fetches it again on `global-events-changed`.

```json
[
  {
    "id": "5d0e…",
    "title": "[연합전공 지능형통신] 2027학년도 1학기 선발 및 설명회 안내",
    "description": "안녕하세요.\n…",
    "startsAt": "2026-10-13T08:00:00.000Z",
    "endsAt": null,
    "timeOfDayKnown": true,
    "place": "뉴미디어통신공동연구소 이충웅홀(132동 103호)",
    "latitude": 37.45487,
    "longitude": 126.95407,
    "sourceUrl": "https://www.snu.ac.kr/snunow/events?md=v&bbsidx=176525",
    "publishedAt": null,
    "favorite": false
  }
]
```

- A Draft, a cancelled, a discarded and an ended event are never in it.
- `timeOfDayKnown` is `false` when only the event's day is known, its `startsAt` that day's 00:00 in Korea: the app
  says "시간 미정" (P05-130). An app before it ignores the field.
- `sourceUrl` is `null` for an event an Administrator created.
- `publishedAt` is when the event was published, `null` for an event published before it was recorded. It is recorded
  by each of the four writes that publish: the rules and a Judgement, when the step after a Collection settles a post,
  an Administrator's publish of a Draft, and an Administrator's publish from the Same-event queue. An edit keeps it.
- `favorite` is whether the caller starred the event, which makes it a Favorite Event.
- An Administrator's access token gets 401, and a User before onboarding 403 `ONBOARDING_REQUIRED`, as on every User's
  route.

`PUT /global-events/:id/favorite` stars a published event for the caller and `DELETE /global-events/:id/favorite`
clears the star, both with 204. A repeat changes nothing, so neither takes an Idempotency-Key. An event that is not
published, or an id no event has, is refused with 404 `GLOBAL_EVENT_NOT_FOUND`, as the User's list never shows it. A star
is kept in `global_event_favorites` and deleted with the User or the event.

An Administrator reads them through `src/global-events/admin-global-events.controller.ts`, and the lists the admin site
needs beside them through a controller of their own feature. Each route needs an Administrator's access token (see
[Administrators](#administrators)):

- `GET /admin/global-events?state=draft` answers every Draft, and `GET /admin/global-events?state=published` the
  published events that have not ended. Both are ordered by start, the events without a start last, then by title. A
  missing or other `state` gets 400. Each entry is:

  ```json
  {
    "id": "8c2a…",
    "title": "[연합전공 지능형통신] 2027학년도 1학기 선발 및 설명회 안내",
    "startsAt": null,
    "endsAt": null,
    "timeOfDayKnown": true,
    "place": "뉴미디어통신공동연구소 이충웅홀(132동 103호)",
    "latitude": 37.45487,
    "longitude": 126.95407,
    "state": "draft",
    "version": 1,
    "source": "snu_events",
    "postKey": "176525",
    "sourceUrl": "https://www.snu.ac.kr/snunow/events?md=v&bbsidx=176525",
    "publicationRoute": null,
    "needsAdministrator": false,
    "missing": ["startsAt"]
  }
  ```

- `missing` names what publishing a Draft still needs, `startsAt` and `position` in that order, so a Draft that could
  not be read fully shows it. It is `[]` for an event in any other state. An empty `missing` does not make a Draft
  right: its start may be the header's date (see below).
- `GET /admin/global-events/:id` answers one event in any state, as an entry of the lists with its `description`, the
  text to check against the post at `sourceUrl`, and `judgement`, its post's Judgement or `null` (see
  [the step](#requests-from-the-worker-server)). An unknown id gets 404 `GLOBAL_EVENT_NOT_FOUND`, and an id that is
  not a UUID 400.
- `GET /admin/places` answers every Place in the order and form of `GET /places` (see [Places](#places)), so that the
  admin site offers the list without a User's token. `src/places/admin-places.controller.ts` serves it.
- `GET /admin/collection-statuses` answers one entry for every Source, in the order of the `Source` enum:
  `{ "source": "snu_events", "lastSucceededAt": "…", "lastFailedAt": null, "lastFailureReason": null,
"lastSkippedPosts": null }`. The times and the reason are `null` for a Source never collected (see
  [Requests from the worker server](#requests-from-the-worker-server)). `lastSkippedPosts` is how many posts the Source's
  last Collection skipped, needing a sign-in or never reaching their page, `null` for a Source that does not send the number.
  `src/collection/admin-collection.controller.ts` serves it.

An Administrator creates and changes them through the same controller. Each answers the event as
`GET /admin/global-events/:id` does:

- `POST /admin/global-events` with `{ "title", "description", "startsAt", "endsAt", "place", "latitude", "longitude" }`
  creates a Draft by hand, such as from an organizer's submission, and answers 201 with it: version 1, `source`, `postKey` and
  `sourceUrl` `null`. `title` and `description` are required, and a field left out is `null`. It requires an
  `Idempotency-Key` (see [Making a handler safe to repeat](#making-a-handler-safe-to-repeat)).
- `PATCH /admin/global-events/:id` with `{ "version", ... }` and any of the same fields edits a Draft or a published
  event, which stays published, and answers 200 with it. A field left out stays as it is, and `null` clears an optional
  one.
- `POST /admin/global-events/:id/publish`, `/discard` and `/cancel`, each with `{ "version" }`, change the event's
  state and answer 200 with it.

The fields, on creating and editing. A body that breaks a rule gets 400 with a message that starts with the field, such
as `endsAt: The end must be after the start`, and nothing changes:

- `title`: 1 to 200 characters, with the spaces around dropped.
- `description`: any text, empty included.
- `startsAt` and `endsAt`: times with their offset, or `null`. The end is after the start, also when an edit sends one
  of them and the other is stored.
- `place`: 1 to 200 characters, with the spaces around dropped, or `null`.
- `latitude` and `longitude`: given together, both `null` to clear the position, and inside the
  [Campus Boundary](#campus-boundary). The boundary is checked by `GlobalEventsService`, not by the body's schema.

The changes of state an Administrator makes are these, and no other:

| Change    | From        | To          |
| --------- | ----------- | ----------- |
| `publish` | `draft`     | `published` |
| `discard` | `draft`     | `discarded` |
| `cancel`  | `published` | `cancelled` |

Publishing needs a title, a start and a position, and a published event keeps all three: an edit that would leave it
without its start or its position is refused too. The refusal's `missing` names what is lacking, as in the lists; a
title is never empty.

Every change carries the version the Administrator loaded and raises it by one. The version is compared and raised in
the statement that writes the change, so of two changes made from the same version at the same moment one is applied
and the other refused, and an Administrator who edited from an older version is told instead of overwriting another's
work.

The refusals each have a `code`, and are checked in the order of the table:

| Refusal                                                                                   | Status     | `code`                                              | Also in the body |
| ----------------------------------------------------------------------------------------- | ---------- | --------------------------------------------------- | ---------------- |
| An unknown id                                                                             | 404        | `GLOBAL_EVENT_NOT_FOUND`                            |                  |
| Attaching or publishing a queued session no longer queued, or detaching a session unknown | 409 or 404 | `POST_SESSION_NOT_QUEUED`, `POST_SESSION_NOT_FOUND` | —                |
| A change the state does not allow, or an edit of a cancelled or discarded event           | 409        | `GLOBAL_EVENT_STATE`                                | `state`          |
| A `version` that is not the stored one                                                    | 409        | `GLOBAL_EVENT_CHANGED`                              | `version`        |
| Publishing without a start or a position, or an edit that would remove one                | 409        | `GLOBAL_EVENT_INCOMPLETE`                           | `missing`        |
| Attaching a queued session to an event that is no longer its candidate                    | 409        | `CANDIDATE_GONE`                                    | —                |
| Detaching a session of its own, or one that kept nothing of its Draft                     | 409        | `POST_SESSION_NOT_DETACHABLE`                       | —                |

An id that is not a UUID gets 400, as does a body that breaks the rules above, before any of these.

Once the change is written, `global-events-changed` goes to every connected app when an event is published, when a
published event is edited and when it is cancelled. Creating, editing a Draft, discarding and a refused change send
none. When a published event is edited or cancelled, `quests-changed` goes to the Holders of every Quest for it too,
since their attending Sub Quests read the event (see [Quests](#quests)).

The worker sends each post of the events list as one event, all those of a Collection in one message:

```json
{
  "source": "snu_events",
  "collectedAt": "2026-10-02T06:00:00+09:00",
  "failureReason": null,
  "posts": [
    {
      "key": "176525",
      "address": "https://www.snu.ac.kr/snunow/events?md=v&bbsidx=176525",
      "title": "[연합전공 지능형통신] 2027학년도 1학기 선발 및 설명회 안내",
      "description": "안녕하세요.\n…\n- 일시: 2026. 10. 13.(화) 17:00\n- 장소: 뉴미디어통신공동연구소 이충웅홀(132동 103호)\n…",
      "start": "2026-10-13T17:00:00+09:00",
      "end": null,
      "readFrom": "body",
      "place": "뉴미디어통신공동연구소 이충웅홀(132동 103호)"
    }
  ]
}
```

- `events` holds the posts the main server did not store when the worker asked, and is `[]` when there are none.
- `failureReason` says why the Collection stopped early: at a page it could not fetch, at the firewall's block page,
  at the third post in a row whose page was not the post, or with no post read. It is `null` when the Collection went
  through the whole list. A Collection that stopped hands over the posts it read all the same, and the main server stores them and
  records the reason as the Collection's failure in the same transaction, so that `lastSucceededAt` stays the time of
  the last Collection that went through the whole list.
- `skippedPosts`, which extra.snu's Collection sends and SNU Now's does not, counts the posts it skipped, needing a
  sign-in or never reaching their page. They are not stored, and it is not a failure: `CollectionService.recordSkippedPosts()` keeps the number in
  the same transaction as `lastSkippedPosts`.
- A session's `name`, which is optional, is its own name on its Source, as extra.snu's 강좌명. The main server titles
  every session's Global Event itself (`sitting-titles.ts`), from the post's title, which it keeps on the Source Post,
  and these names: one sitting is the post's title; of several, one with a name of its own is `title · name` and the rest
  `title (n회차)`, counted among themselves by start order. A name the post's title already says, or one every sitting
  shares, is not used. The publication step gives the post's own events these titles again once a Judgement has added
  sittings, but only Drafts nobody has edited and the events that step published; an event published before keeps its
  title. A worker before P05-127 sends a session `title` of its own, which is not used.
- `start` and `end` are each a time with its offset, or a day when no time of day was read. `readFrom` says where they
  were read: `body` for the post's own statement of the event's time, its body's time line or extra.snu's session field,
  `header` for the header's date. All three are `null` when no day was read. A time may come with `readFrom` `null`, when
  the worker keeps it for a person and not for the rules, as extra.snu's sessions of over 24 hours are.
- `place` is the body's place line as the post writes it, or `null`.
- A post whose page the worker could not read as the post comes with its title from the list, an empty `description`
  and no time or place, so it is stored as a Draft. An Administrator reads it at its address.

The events list's rules read one start and one end per post, so a post of that list that describes several sessions, such
as a lecture series, is one session and one event, which an Administrator splits. A message can carry several sessions
of a post, and each becomes its own event.

A Collection's message is stored and answered at once, since the worker waits only five seconds: every session is stored
as a Draft, and nothing is published inside the request. The step after the answer, `PublicationStepService`, then goes
through each Source Post of that Source not yet through it, `stepFinishedAt` empty: the link rule, then the rules' reading
and a Judgement's, then the comparison with the events that exist (below), then publication of the sessions neither
attached nor held, the rules' with the route `rule`. Their version stays 1, since it counts an Administrator's changes. An event an
Administrator edited or discarded before the step ran is left as it is. A worker that gave up while its message was
stored does not stop the step. When the step fails on a post, or the server restarts before it ran, the post stays as it
is, and the next Collection of its Source takes it up; a Collection whose list holds nothing new still sends its
message, so at the latest at that Source's next scheduled Collection.

A Global Event's `timeOfDayKnown` is false when only its day is known: its start is that day's 00:00 in Korea, and the
app says "시간 미정" instead of the hours. A session the worker read as a day alone is stored so; a Judgement's session
with a day alone, or at the 00:00 extra.snu writes, is false, one with a time true. Every event stored before is true.
Such a sitting fails `hasTimeOfDay` and stays a Draft unless `DAY_ONLY_PUBLICATION=on` (default `off`), which
publishes it as "시간 미정" with no Administrator step, as long as its place names a Place: a Judgement then publishes a
day alone and the days of a period without hours; and a day alone the worker read from the post's own time line is
published as the rules' own session once no Judgement will settle the post, that is with Judgements off
(`day-only-sittings.ts`). With them on, a post the Judgement called no event, or could not answer in two tries, keeps
its days alone as Drafts, as it keeps what the rules read (`holdsRulesReading`). The rules do not take such a session before a Judgement, since the post may give its time
elsewhere, which a Judgement reads. The setting is to be turned on when the app that lets a 파티 set the time of such an
event (P06 ticket 214) is released (P05-130).

With the setting `AUTOMATIC_PUBLICATION=off` (default `on`) the step publishes nothing: it still stores Judgements and
attachments, every other session stays a Draft for an Administrator, and turning it on again does not publish those. [infra/production/README.md](../infra/production/README.md)
says how to turn it off in Production.

**The same event posted twice** (`same-event.ts`). A new post's sessions are only ever attached to events that exist, and
two existing events are never merged. The step reads only a post's title, text and links, and what differs by Source is
its address pattern in `post-sources.ts`. Comparing and publishing a post hold one transaction-scoped lock, so that of two
posts of one event on two pods the second sees the first.

- **The link rule** comes first and asks no model. The worker sends where the links of a post's body lead as `links`, since
  words can hide an address; the rule reads those and the body's text. When they name one stored post (not the post
  itself) with as many sessions, the sessions are attached in the order of their numbers, whatever their times, with the
  reason `link`. A session whose time the post states, more than a header's date, and that differs from its event's leaves the event as it is and
  sets its `needsAdministrator`, without raising its version. Several posts, or another number of sessions, leave the
  post's sessions Drafts with `heldFor` `link_not_one_to_one`: they are neither judged nor published, with one exception: a post
  with one session that no rule read, often only its header's date, that links one programme of several sessions announces
  that programme, and its session goes to the programme's first with the reason `link`. A linked event that
  is a Draft no one read a time for, neither an Administrator nor the rules, takes nothing: it may never be published, so
  the post goes on through the step and may publish itself. A Draft only a Judgement read is such a one: the comparison
  then takes it into the post's published event. Should that Draft be published later, the event can show
  twice unless the title rule catches it. A flag on a Draft moves with it when it is attached in its turn. Only a new post that
  links a stored one is looked at, so a post stored first and linked by nothing later comes to the title rule alone.
- **The candidates**, once a session's time is known, are the events of any Source starting within one day, other than the
  post's own, in any state, so that a cancelled or discarded event does not come back through another post. A session
  read over a period of days ("11. 4.~11. 5.") meets the events from a day before its start to a day after its end, the
  period counted up to a week. A Draft is a candidate only if its post has been through the step and an Administrator made
  it, the rules read it, or a Judgement read it, not held, with its stored session passing the checks a comparison needs
  (`isReadByJudgement`, ADR 0014's bar): the start of any other may be only an application period, and attaching to it
  could hide the post for good. When a session that is published is the same event as such a Judgement-read Draft, the
  Draft's session moves to the published event (`adoptDraft`), and the event is flagged if the starts differ; a Draft an
  Administrator has changed, or that is no longer a Draft, stays as it is. A session whose
  Judgement could not be made is compared at its retry, and stays a Draft until then.
- **The refusing rules** read the titles as written (only with their width folded), never the body, which often speaks of the other kind. They refuse two
  times of day on one day, a title naming one day (`11월 4일`, `10/19`, `2026.10.28`, but not a range's first day nor a
  deadline such as `~11/1` or `11월 20일까지`) against a session on another day (`different_days`), and titles that say
  different rounds (`1차`, `2회차`, also the composed `title (n회차)`), modes (대면 against 비대면) or roles (헬퍼, 디자이너, 멘토, 멘티, 튜터, 튜티, 스태프: what a participant does, not who it is for). A
  title saying nothing of it is not refused. Candidates on the day before or after are kept.
- **The attaching rule** runs only while the global setting `sameEvent.titleRule` is on (its default `SAME_EVENT_TITLE_RULE`,
  `off` unless set, also in Production): a wrong attachment
  hides an event from Users, flagged by nothing, so it stays off until evaluation B has measured it. With it off the
  candidates are not looked at and both posts are published. Equal normalised titles (NFKC, lower case, without what is in `[]`, `()`, `【】` or `<>`, spaces or
  punctuation) and equal starts attach, with the reason `equal_title_and_start`. Several such events leave the session a
  Draft with `heldFor` `several_matches`.
- **What attaching does:** the session's link moves to the event, with `attachedBy` `rule`. Its own Draft is removed and what
  it held, the only copy of the post's title and text, stays in the session's `ownDraft`, for detaching (ticket 08b). The
  event's `sourceUrl`, its version and its route stay, since those read its own session. Attaching tells no app to refetch.
  A session's `globalEventId` in a Judgement is the event it was published as or attached to, or its Draft while held.

- **The AI's choice** runs only while the global setting `sameEvent.aiChoice` is on (its default `SAME_EVENT_AI_CHOICE`,
  `off` unless set, also in Production; with `on` the server refuses to start without a key, `OPENROUTER_API_KEY` or one
  in `LLM_KEYS`, and the setting refuses `true` without one). `off` calls no model, sends nothing out and asks
  nothing of the candidates, so a session the rules do not attach is published as before. For the sessions of a post
  with candidates the refusing rules left, whether the rules read them or a Judgement's session is compared, it makes one call,
  outside any transaction and lock, with no retry. No model is called for a session with no candidate, one the rules
  decided, or a post the link rule decided. An answer is stored in `same_event_answers`, one row per session named by
  its start, made before the call: of two servers one calls, and a session is never asked about twice. The call has
  the Judgement's limits, `JUDGEMENT_TIMEOUT_MS` and `JUDGEMENT_MAX_OUTPUT_TOKENS` (120,000 and 12,000 unless set), and
  an answer claimed longer ago than twice the time limit (240 s by default) was left by a server that stopped.
- **What leaves the server for it:** the Source's name, the post's title and text, each session's start and place,
  and each candidate's title, start, place and text, masked as for a Judgement. Candidates are numbers, never ids; one that a refusing rule refused is not sent.
- **An answer is applied under the step's lock**, once checked. `same` attaches with `attachedBy` `ai` and the AI's sentence as the `reason`. Another time flags the event and changes nothing else, nor its version. `different` lets the session go on to publication. Attaching still happens with `AUTOMATIC_PUBLICATION=off`; nothing is published and no app is told.
- **The queue** is a session's `heldFor`, a value saying why it waits, so that an evaluation can count them (`holdOf` in
  `same-event-choice.ts`): `link_not_one_to_one`, `several_matches` (several title matches, or two sessions chose one
  event), `ai_unsure`, `ai_failed` (a failed call, a timeout, a malformed answer, a candidate not offered, or a server
  that stopped during the call), `candidates_changed` (the chosen event is no longer a candidate, or one the AI was not
  asked about has appeared, as when another server published it meanwhile), `place_unchecked` (a Judgement's session
  whose place failed the checks, and for which the AI did not answer `same`, so that it may not become its own event). It stays a Draft, is neither judged nor
  published, and its post finishes the step. A post another server is asking about is left to it.
- **What an Administrator does** (`admin/global-events`, each under the step's lock, so that of two one acts and the
  other gets 409): `GET queue` lists the sessions with their candidates, worked out when asked, so a removed event goes,
  a cancelled one says so and a later one appears, and those of the posts the body links are among them. `POST
queue/:sessionId/attach` (`attachedBy` `administrator`, reason empty, no flag) takes only a candidate; `POST
queue/:sessionId/publish` publishes the Draft by an Administrator's route, or answers `GLOBAL_EVENT_INCOMPLETE` for
  what it still needs, and it stays queued while they fill it in on its page. Both take the Draft's version. Publishing
  or discarding a queued Draft on its own page takes it out too. Only publishing tells the apps to refetch.
- **Detaching** (`POST sessions/:sessionId/detach`, listed by `GET :id/sessions`) makes a session with an `ownDraft` its
  own Draft again, with a new id, with `readByRules` off and `reason` and `ownDraft` empty. The event, its Quests and
  its flag stay. The Draft has version 2, an Administrator's change, so that neither the next Collection nor `overDraft`
  judges or attaches the post again. `POST :id/acknowledge` takes an event's flag off, also without a new version.

**A Judgement** ([ADR 0008](../docs/adr/0008-judgements-publish-only-what-the-server-checks.md)) reads what the rules
left. While the global setting `judgement.automatic` is on (its default `AUTOMATIC_JUDGEMENT`, `off` unless set, also in
Production) the step calls the model once for each post with a
session the rules did not read, one post at a time, after the posts that need no model. `off` calls no model, sends no post
out and leaves the rules' publication alone; Drafts stored meanwhile are not judged when it is turned on. With `on`, the
server refuses to start without a key, `OPENROUTER_API_KEY` or one in `LLM_KEYS`. Each Judgement reads `llm.key` once, at
its start ([Assistant](#assistant)); the AI's choice reads it for each call.

- **What leaves the server:** the post's title and text and the Source's name, with e-mail addresses and phone numbers
  starting with 0 masked (`judgement-post.ts`), and today's date, by which the model chooses the year of a date written
  without one. The checks compare the quoted lines with the masked text.
- **What the model answers:** whether the post announces an event, and per session the start, end, place, its own name
  where the post gives each session one, and for a session over several days its `period`: the weekdays it is held
  (`null` for every day), the daily hours and the days left out; and the lines each came from (`judgement-answer.ts`,
  prompt variant `period-and-names`, P05-128). A stored Judgement of before keeps `overPeriod` and has no name or period.
  A name is checked by `nameInLines` (in its quoted line, not the post's title, not a round's number alone such as
  `[1회차]`), a period by `periodInLines` (each weekday, hour and day left out written on its lines; held every day only
  when no line leaves a weekday out, `names-and-periods.ts`). The call is limited by `JUDGEMENT_TIMEOUT_MS` (120,000)
  and `JUDGEMENT_MAX_OUTPUT_TOKENS` (12,000; a notice of twenty sittings needs about 9,000), is not sent again, and runs outside any transaction, after the Collection's
  answer. It uses the key `llm.key` names, as the Assistant does, so it spends the same credit. `judgement-model.ts` calls the
  model library itself, because the Assistant's adapter runs a User's tools and stays as the chat's evaluations measured it.
- **What the server checks** (`judgement-checks.ts`), each on its own: the post is called an event, each quoted line is
  in the post, the date, weekday and time agree with the lines, the whole line and a short label above it are not an
  application period, the start is before the end, it has a time of day, it lasts at most 24 hours and ends where a time
  line that runs across days ends, the place is in its lines and names exactly one Place on a line that names nowhere
  else, it is not a session the rules or the same answer already gave, and no line of the post gives its day another
  time (`timesConsistent`, `times-consistent.ts`). On a Source whose `campusDefault` is `gwanak` (both are,
  `post-sources.ts`), a place that does not write 서울대 is read on Gwanak when it holds none of `ELSEWHERE`'s markers
  (another campus, a hospital, a station, a `…대학교`, a district of Seoul, a province, a flat, another street) and writes
  nothing beside a Place's name or number but a floor or a room: `301동 2층 세미나실` is 301동 and `문화관 로비` 문화관, but `고려대 문화관`
  and `OO구민체육센터 2층 체육관` are no Place. A name that other institutions use too (`GENERIC_PLACE_NAMES` in `named-place.ts`,
  such as 체육관 or 미술관) is not matched after another facility's name, 서울대 or not. `timesConsistent` reads every line that
  writes a day with a time, its start and any end, and a time field under a line of a day alone (`일시: 11월 3일` above `시간:
19:00 ~ 21:00`) as one line. It does not read any other line with a time and no day, such as a running order, nor one
  labelled an application period (`신청 마감: …`, or a short label above), and reads extra.snu's `[n회차]` line only for
  session n (the number of the line its start is quoted from, or else its place in the answer). It fails when a line for
  the session's day writes another start, or another end; a line of sittings each written from start to end,
  `14:00~16:00, 17:00~18:00`, needs only one of them to be the session's. A line with a start alone leaves the end to
  one that has it, and `오후 2시` is `14:00`. A session failing only this check still fills its Draft with the time it was
  read at. A session read as running over a period (one with a `period`) may last longer than 24 hours, but it must
  end on two different days, with one quoted line holding both of them, and it needs its daily hours, since each day it
  is held becomes a sitting of its own. The lines' ranges may be written with `~`, `부터`
  or a hyphen. A placeholder span is no period and fails `hasTimeOfDay`: both its ends at 00:00, which extra.snu writes
  where it has no time, or extra.snu's `[n회차]` row over several days when no other line of the body (the title and the
  application period apart) writes a weekday or an hour, since such a row often stands for a series of sittings.
- **What it publishes:** each passing session becomes its own Global Event with the route `judgement`, at version 1,
  taking the post's Draft with its start, or else a free one, or else a new event linked as another own session of the
  post. A post called no event stays as it is, with the outcome `no_event`. A Global Event is one sitting within one day,
  so a passing session over a period is stored, after the checks, as one session per day it is held: each day of its
  span on one of its weekdays and not left out, from its start to its end hour (`period-days.ts`); each is new unless
  the rules read its start, and each becomes its own event, titled `title (n회차)` over the open days, or
  `title · name (n회차)` (P05-129). Each day is compared with the events that exist, held for an Administrator or
  published on its own, as any session is. A failing session over a period stays whole in its Draft; one whose end is
  a day alone, or the 00:00 extra.snu writes where it has no time, is stored as ending at 23:59 of that day in Korea.
  Failing sessions are never published
  (`session-verdict.ts`,
  [ADR 0014](../docs/adr/0014-a-session-whose-place-fails-is-still-compared-as-the-same-event.md)):
  - one that fails only `length`, `placeInLines`, `placeMatches` or `timesConsistent` is compared with the events that
    exist, its place given to the AI as written. The checks it needs are a named list, which `timesConsistent` is
    outside of, so that a check added later only stops publication. It is attached when
    its normalised title and start equal the event's (`attachedBy` `rule`, reason `equal_title_and_start_without_place`),
    or when the AI answers `same` (`attachedBy` `ai`, reason `same_by_ai_without_place`; the AI's sentence stays in
    `same_event_answers`; rows attached before keep `same_minute_and_contained_title`).
    Otherwise it is held with `heldFor` `place_unchecked`, or as the AI's answer says. With no candidate, or with
    `SAME_EVENT_AI_CHOICE=off` and no title match, it stays its own Draft with its time filled;
  - one whose lines are in the post and whose time checks, or place checks, all pass fills its Draft with that time, or
    that place and its position;
  - the rest are written in the Judgement only;
  - such a session takes its own Draft, or the post's only one, or one with no start, as a passing one does. A post
    keeps a Draft for the sessions that settle nothing, so that no time the worker read is lost: the session then gets a
    new Draft, which the link rule counts as one of the post's sessions, as it counts a passing session's new event.
- **What it leaves alone:** a post with any session an Administrator changed is not judged, and a change while the model
  reads it publishes nothing of that Judgement. A post the link rule decided is not judged. With
  `AUTOMATIC_PUBLICATION=off` the Judgement and what it attaches are stored and nothing is published.
- **Failing closed and tries:** an error, a timeout or a malformed answer publishes nothing. A post has at most two tries,
  counted when claimed in `judgements.attempts`, so a server that dies during a call has used its try, and of two servers
  one calls. A claim older than twice the time limit (240 s by default) was left by such a server. `source_posts.step_finished_at` has no
  limit: the step comes back to an unfinished post at each Collection of its Source, and asks the model only while a try
  is left. It finishes a post once its Judgement has an answer or no try left. A stored answer whose publication failed is
  published by the next Collection without another call.
- **One step over one Draft:** `JudgementsService.judgeDraft(globalEventId)` judges and stores whatever
  `AUTOMATIC_JUDGEMENT` says, for the evaluation, and `PublicationStepService.overDraft(globalEventId)` also publishes what
  passed, for a later script. Both judge the Draft's whole post, since its Drafts share one text, and keep to its tries.

Administrators read a post's Judgement in `judgement` of `GET /admin/global-events/:id`. `GET
/admin/global-events/unsettled-posts` gives the posts the step failed on or has not finished with, and those whose
Judgement could not be made while a Draft waits, since a Collection is recorded as a success whatever the step does. No
DTO the app receives carries any of it. An entry of that list:

```json
{
  "source": "snu_events",
  "key": "178226",
  "address": "https://www.snu.ac.kr/snunow/events?md=v&bbsidx=178226",
  "stepFinished": false,
  "stepFailure": null,
  "stepFailedAt": null,
  "judgementFailure": "APICallError: HTTP 402, the OpenRouter credit is used up",
  "judgementAttempts": 1,
  "drafts": [{ "id": "…", "title": "…" }]
}
```

The `judgement` of an event's page holds `outcome` (`judged`, `no_event` for a post called no event, `failed` for one that
could not be made, `null` while a try runs), `failure`, `attempts`, `isEvent` (stored in the column `announces_event`), `modelId`, `judgedAt` and `sessions`,
each with `start`, `end`, `place`, `name`, `period`, `overPeriod` (whether it has a period), `lines`, `placeId`, `checks` (each `name` and `passed`), `passed` and
`globalEventId`, the event it was published as or attached to, or the Draft it fills or waits in.

A collected event is published, with no person involved, when the rules read both its time and its place:

- its start comes from the post's own statement of the event's time, its body's time line or extra.snu's session field
  (`readFrom` is `body`), and has a time of day. A start read from the header's date does not count, because that date is
  often the application period;
- it ends within 24 hours of its start: a span over several days is left to the Judgement, which reads on which days
  it is held;
- its place names exactly one Place of the [list](#places). Its position is that Place's coordinates;
- with automatic Judgement on, a post the Judgement reads (`isJudgeable`) is published by the rules only once its
  Judgement took it for an event (`holdsRulesReading` in `judgements.service.ts`): a post called no event, or whose
  Judgement could not be made, keeps what the rules read as Drafts;
- its post does not say its participants are picked from those who apply (`choosesParticipants` in
  `src/global-events/chosen-participants.ts`): a review of applications (`서류 심사`), an interview (`면접`, `면담 후`), a
  screening call, those who passed (`합격자`), or a number to select (`30명 선발`, `선발 방법`). Such a programme's sittings
  are only for those chosen, so every session of the post is left to the Judgement, which decides with the whole post.
  First come and draws are taken out before the signs are looked for (`선착순 30명 선발`, `선발방법: 추첨`, "selected based
  on application order"), and so is `대상자 선정 후`, which only says who gets the link: those posts stay open, unless a
  review of papers, an interview or a screening call follows the draw or first come on the same line, or an interview
  comes before it on the same line (`선발방법: 추첨 후 면접`, `면접 및 추첨으로 30명 선발`, "After a short interview,
  participants will be selected by lottery").

Any other collected event stays a Draft with whatever was read: an event online or off campus, one whose place
names no Place or several, and a post that is not an event, which mostly writes no such time and place. A rule that
is not sure makes a Draft.

A Draft may already hold a start and a position, so the check before an Administrator publishes one cannot rest on
those fields being filled:

- its start may be the header's date, which is often the application period, and a day read without a time of day is
  stored at 00:00;
- its position is set whenever its place named exactly one Place, even when its time was not read.

A place names a Place, in `src/global-events/named-place.ts`, only when all that it writes is that Place. A wrong
position is published to every User, while a Draft only waits for an Administrator, so whatever the rules cannot
account for makes a Draft:

- A Place is written by number, as in `302동 105호`, `학생회관(63동)` or `71-1동`, but not a number inside a word, as
  in the address `역삼1동`. Or by name, as a whole word, with or without the name's own spaces or a `·` between its
  words, and whatever the case of its Latin letters: `국립중앙박물관` does not name 박물관, nor `행정관리팀` 행정관. A
  name inside a longer one that the place also names does not count, so `서울대 유전공학연구소 신관` is 105-2동 and not also
  105동. A name without a letter, such as OpenStreetMap's `901`, is matched by number only. The university's name
  written onto a name, as in `서울대학교미술관`, is taken apart.
- A place is on the Source's campus, Gwanak for both Sources (`campusDefault` in `post-sources.ts`), unless it says
  otherwise, as a Judgement reads it: `21동 113호` and `906동 3층 세미나실` are 21동 and 906동, and `체육관 2층` is 71동.
  A place that does not write `서울대`, `관악캠퍼스`, `SNU` or `Seoul National University` counts only when it writes
  nothing beside a Place's name or number but a floor or a room, so `한빛고등학교 체육관` and `고려대 문화관` name none.
- A number decides the Place, and a name beside it has to agree: one of the Places the name names, its series
  included, has the same number before the hyphen. `(관악사)학부 생활관 919동` is 919동 only, `국제대학원(140-2동)`
  140-2동, and `302동 학생회관` names none.
- A name that another Place's name continues with a number names that whole series: `국제대학원` alone is 140동 or
  국제대학원2, 140-1동, so it names none.
- A building's name alone names its main hall, the Place named `<name> 본관`, when no Place holds the bare name and the
  rest of the place is only the campus, a floor or a room: `서울대학교 중앙도서관` and `SNU Commons 중앙도서관 1층` are 62동,
  중앙도서관 본관. A hall's room may be written by its own name, so `서울대 중앙도서관 양두석홀` (a room of 관정관, 62-1동)
  and `중앙도서관(관정관)` name no Place by the bare name.
- The place is cut where it lists several or writes a route, at `,` `，` `、` `/` `&` `·` `ㆍ` `;` `및` `또는` `→` `⇒`
  `->`, but not inside a name, as in `데이터사이언스대학원 및 공과대학 강의동 1`. Every part has to name the same Place, apart from a part that is online
  (`Zoom`, `온라인`, `비대면` and the like) or only a room or a floor. So `서울대학교 103동 444호 & Zoom` is 103동, while
  `종합운동장, 보조운동장`, `301동 및 302동` and `302동 및 999동` name none.
- A place elsewhere names none: on another of the university's campuses, at its hospitals or at its schools (`연건`,
  `시흥`, `평창`, `수원`, `의과대학`, `간호대학`, `서울대학교병원`, `부설` and the like), at the stations named after it, at
  another university, at an address in another district or region, or in a flat. The list is Gwanak's.

No Collection changes a stored event, whatever its state. A post is stored once, by its Source and key, and a later
message carrying it again leaves it exactly as it is. So an Administrator's edits stay, and a discarded post does not
come back: a discarded event keeps its Source Post. The worker asks which posts are stored before it reads any (`/global-events/stored-posts`), so it does not read a
stored post again: an edit or a deletion at the Source after that is not seen.

The step sends `global-events-changed` to every connected app once when it published at least one event, and the app
fetches the published events again (see [Signals](#signals)). It carries nothing. A step that publishes nothing sends
none. `GlobalEventsService.signalChanged()` sends it, also
after an Administrator's change (see above).

What the rules read from a post, and how, is in the worker server's README. In a test, `collectedPost()`,
`eventsMessage()` and `postNumbersFrom()` in `test/global-events.ts` build what the worker sends, and `stepOver()` waits
for the step after the answer, as `test/global-events.integration.test.ts` does; it reads what a Collection stored, by
post, with a database connection of its own. `ownSession()` links an event a test stores to a post. `test/global-event-lists.ts` reads the lists above, and `test/global-event-changes.ts` calls the
Administrator's changes. The test files share one database, so `publishedAmong()` and `listedAmong()` keep only the
events a test names, in the list's order. `signalsWhile()` in `test/signals.ts` gives the `global-events-changed`
signals sent while a test acts, between two signals of the test's own. Other files publish, edit and cancel events
too, so `test/global-events.integration.test.ts` and `test/admin-global-event-signals.integration.test.ts`, which
check that none is sent, each run their server and `SignalWatcher` on a Redis of their own, where no other file's
signal can reach them.

## Quests

A Quest is what one or more Users set out to do and what Users gather around: a title, its Holders, a Leader, a
capacity, a Join Policy, an optional Global Event and one or more Sub Quests, which carry the times and places. A Quest
with two or more Holders is a Shared Quest; nothing else tells it apart. The plan is shared and done is personal: a
Sub Quest is one record for all Holders, and whether the Quest is done is kept for each Holder. A User gets a Quest by
attending a published Global Event or by making one of their own, and enters another's by joining it, by a request to
join that the Leader accepts or by the Leader's invitation. A plan with a
Friend is a Closed Quest the User makes and invites the Friend into. The routes, all a User's:

- `POST /quests` with `{ "globalEventId": "...", "title"?, "takenAlone"? }` attends the Global Event and answers 201 with the User's
  Quest for it. The first time it creates the Quest, with the `title` given (1 to 50 characters once trimmed) or else
  the event's, the User as its only Holder and the Sub Quest for attending. The title is the Quest's own: it does not
  follow later changes to the event's title, which the attending Sub Quest and `globalEvent` still read. Attending
  again, also twice at the same moment, answers the same Quest and changes nothing, its title included, so it takes no
  `Idempotency-Key`. With `"takenAlone": true` (P06 ticket 190) a new Quest is taken alone, capacity 1 and no 파티, so
  it counts as no 파티 made; a Quest the User took alone for the event stays alone, and one that is not taken alone is
  answered as it is. Without it, a Quest the User took alone for the event gathers others from then on.
- `POST /quests/own` makes a Quest of the User's own, without a Global Event, and answers 201 with it. It requires an
  `Idempotency-Key`, which is why it is a route apart from attending. The body:
  `{ "title": "저녁 같이 먹어요", "subQuests": [{ ... }, { ... }], "joinPolicy": "open", "board": "meal", "description": "…" }`:
  the title has 1 to 50 characters, `subQuests` holds 1 to 20 steps, each the body of adding a Sub Quest below, made
  in one transaction in the order given (P06 ticket 82; a step's time and place may be left out). An app before it
  sends one step as `subQuest`, which is still taken; both at once, or neither, is refused with 400 on `subQuests`. A
  step refused (such as a Place not in the list) makes nothing. And `capacity` (1 to 8), `joinPolicy` (`open`, `approval` or `closed`), `board` and `description` are optional in
  the schema. `board` is required for an `open` or `approval` Quest and refused for a Closed one, also when
  `joinPolicy` is left out (see the boards below). An `open` or `approval` Quest of capacity 1 is refused with 400 on
  `capacity`: it recruits someone besides its Leader.
  `"takenAlone": true` makes a Quest of the User's own with nobody in it, a to-do of theirs (P05 ticket 87): Closed, on
  no board, capacity 1, and `takenAlone` in its answer, which the app draws among the User's Quests and in no list or
  count of 파티. With `open` or `approval` it is refused with 400 on `board`, and with a capacity other than 1 on
  `capacity`. It counts as no 파티 made (`party_creation_completed` is not sent). As every Quest taken alone but a
  seat's stay, it gathers by a later invitation or a change of its settings to more than one (below).
- `GET /quests/recruiting` answers the list of recruiting Quests, `GET /quests/recruiting?globalEventId=...` the same
  for one Global Event and `GET /quests/recruiting?board=meal` for one board; the two combine (see below).
- `POST /quests/:questId/join` joins an Open Quest and answers 201 with it. A second join is refused, so it takes no
  `Idempotency-Key`. A User the Leader removed from the Quest is refused, and asks to join instead (below).
- `GET /quests` answers the User's Quests in the order they were created, then today's Class Quests (below), leaving
  out each Quest whose Sub Quests have all ended, that is each is cancelled or past its end time; a Quest marked
  done stays. A stored Quest whose last end, of its Sub Quests not cancelled, is on today's date in Korea stays as well
  until that day ends (P06 ticket 190), so that the app can fold it; one moved later is simply not ended any more. A Quest whose Party is still on stays, past its last end, until the Party is turned off or its
  last member leaves (P06 ticket 95). `GET /quests/:questId` answers one, ended or not.
- `DELETE /quests/:questId` drops the Quest and answers 204. It removes the User as a Holder, with the User's mark of done.
  The other Holders keep the Quest. When the last Holder drops it, it is deleted with its Sub Quests, and its running
  Party, if any, is closed with it in the same transaction (`QuestParty.drop`), its members told `party-changed`.
- `POST /quests/:questId/sub-quests` adds a Sub Quest and answers 201 with it. It requires an `Idempotency-Key` (see
  [Making a handler safe to repeat](#making-a-handler-safe-to-repeat)). The body:
  `{ "title": "카페", "startsAt": "...", "endsAt": "...", "place": ... }`. The title has 1 to 50 characters and the
  times are optional, but an end is after the start and on the start's day in Korea (24:00
  at the latest; P06 ticket 86). A start with `endsAt` left out, as the app before it sends, ends an hour later, stopped
  at 23:55 of its day (24:00 for a start at 23:55 or later). `endsAt: null` sent on purpose keeps no end: the app's
  모이기 at an event's own time, which may have begun earlier. An end with no start, or one on a later day, is refused with 400: no app
  sends it, and dropping it would lose a time the app showed. The steps of `POST /quests/own` and of the Assistant's
  Proposal follow the same rule. `place` is optional and is a Place from the list,
  `{ "placeId": "..." }`, or a point on the map with the label the app showed, `{ "latitude", "longitude", "label" }`,
  the label 1 to 50 characters.
- `PUT /quests/:questId/sub-quests/:subQuestId` replaces what a Holder wrote with the same body and answers 200 with the
  Sub Quest. The released app's 일정 수정 leaves `endsAt` out whatever was changed: the step keeps the end it had when
  the start stays, and its length, kept on the start's day, when the start moves; a step that had no end ends an hour
  later. `DELETE /quests/:questId/sub-quests/:subQuestId` cancels it, which removes it, and answers 204.
- `POST /quests/:questId/done` marks the whole Quest done at `now()` of `CLOCK` and answers 204. A mark is always the
  caller's own (`quest_holders.done_at`), Leader or member, a Quest taken alone's one Holder included, and only they
  undo it: `DELETE /quests/:questId/done` answers 204 and removes the caller's own mark. A second mark or undoing
  changes nothing. A mark stays when its Holder becomes Leader, and they still undo it. Done does not end the Quest and
  changes nothing of its listing, recruiting, ending or Party, and it sends no push or Notification. A change sends
  `quests-changed` to the caller alone; one that changes nothing sends nothing.
- `PUT /quests/:questId/note` with `{ "holderNote": "회색 코트, 정문 왼쪽이에요" }` writes or replaces the User's own
  Holder Note in the Quest and answers 204; the empty text clears it. The words become one trimmed line, each run of
  spaces, line breaks and other control characters one space, and are at most 40 characters, counted by code point, so
  that an emoji is one; more is refused with 400. Any Holder writes one at any time, ended or not, Party or none, but
  not in a Quest taken alone. The same words again keep the time and send nothing, so it takes no `Idempotency-Key`.

A Quest reads:

```json
{
  "id": "…",
  "title": "지능형통신 연합전공 설명회",
  "globalEvent": { "id": "…", "title": "지능형통신 연합전공 설명회" },
  "leader": { "id": "…", "name": "홍길동", "department": "컴퓨터공학부" },
  "capacity": 4,
  "joinPolicy": "closed",
  "board": null,
  "description": "",
  "createdAt": "2026-10-06T08:00:00.000Z",
  "holders": [{ "id": "…", "name": "홍길동", "department": "컴퓨터공학부" }],
  "subQuests": [
    {
      "id": "…",
      "attending": true,
      "title": "지능형통신 연합전공 설명회",
      "startsAt": "2026-10-13T08:00:00.000Z",
      "endsAt": null,
      "place": {
        "placeId": null,
        "label": "뉴미디어통신공동연구소 이충웅홀(132동 103호)",
        "latitude": 37.45487,
        "longitude": 126.95407
      },
      "completion": "by_hand",
      "cancelled": false,
      "done": false,
      "ended": false
    }
  ],
  "done": false,
  "classQuest": false,
  "classmates": [],
  "takenAlone": false,
  "waitingJoinRequests": 0,
  "roomRequest": null
}
```

- `globalEvent` is `null` for a Quest without one. The Holders are in the order they entered, and the Sub Quests start
  with the attending one, then in the order they were added.
- A Sub Quest's `place` is `null` when it has none. `placeId` is the Place's id for a Place from the list, whose name
  is then the `label`, and `null` for a point.
- `done` is the reading User's: `true` once the reader marked the Quest done for themselves. A Sub Quest's
  `ended` is the same for every Holder. A Sub Quest's `done` is always `false`: it is kept only for apps from before
  P06 ticket 190, whose answer check requires it, and nothing sets it. Overlapping times, within a Quest or across a
  User's Quests, are accepted.
- `board` is `null` for a Closed Quest, `description` is `""` when there is none, and `createdAt` is when the Quest was
  made.
- `classQuest` is `true` for a Class Quest and `false` for every stored Quest. `leader` and `createdAt` are `null` for
  a Class Quest only.
- `classmates` lists, for a Class Quest, the User's Friends who take the same class today, each once and by name, in
  the shape of `holders`; it is `[]` for every stored Quest (see Class Quests below).
- `takenAlone` is `true` for a Quest taken alone, which gathers nobody (P06 ticket 84). A Quest of the User's own,
  without a Global Event, is one by rule from what it is now: Closed, held by one Holder, and with no invitation waiting
  for an answer, whatever its capacity; so one whose 인원 was brought down to one is, and one whose invitation was
  declined or cancelled is again. A Quest for a Global Event is one only while it was made alone (from a Plan for one,
  the party form's "혼자", or a booked seat) and has not gathered: a 비공개 파티 for an event that nobody was invited
  into yet is a 파티, so that the app warns before joining another's 파티 of the event removes it. An Open or an
  Approval Quest of one recruits; a Class Quest is none. While taken alone it is no 파티: it is in no list or count of
  parties, it switches no Party on and takes no Holder Note (`QUEST_TAKEN_ALONE`). One made alone gathers, its time and
  place as they are, when its Leader invites a Friend (`POST /quests/:questId/invitations`) or changes its capacity to
  more than one (`PATCH /quests/:questId`): it takes capacity 4 for an invitation or the capacity given, and its
  `leave-by` goes, as attending gathers it; an invitation also sends `party_creation_completed` (P05 ticket 87). A
  seat's stay (`seatStay`), one person's booking, gathers nobody: an invitation and a change of its settings are refused
  with 409 `QUEST_TAKEN_ALONE` (P03 ticket 17).
- `seatStay` is `true` for a booked seat's stay at 관정관 (`POST /library/seat-stays`), one person's booking, and
  `false` for every other Quest, a Class Quest's included (P05 ticket 89). It tells the one Quest taken alone that never
  gathers: its room offers no 수정 and no invitation.
- `waitingJoinRequests` is the number of requests to join waiting for the Leader's answer when the reading User leads
  the Quest, and `0` otherwise.
- `members` are the Holders in the order they entered, then the invited and those who declined, each
  `{ "user", "state", "lateMinutes", "holderNote" }`; none for a Class Quest. `holderNote` is the Holder Note,
  `{ "text", "notedAt" }`, and `null` for a Holder without one, the invited and those who declined. Only the Holders
  read it: the list of recruiting Quests, an invitation and a request to join have no members.
- `roomRequest` is set on a booking party, the Quest a room request made (Group study room requests), for the map's
  Quest tag ("동의 1/3"): `{ id, status, consented, asked }`, the request's id and status, and of the companions still
  in, how many consented and how many were asked; once booked, both are the party's other Holders. It is `null` for
  every other Quest, an existing Quest a request asks the Holders of too. It is read as stored, without applying the
  room requests' deadlines or expiries, which the next read of a room request applies.
- `bookedRoom` is the room the library booked for the Quest's latest booked room request, as the booker's phone
  reported it (`"G412"`), a booking party's or an existing Quest's; `null` for every other Quest and for a booking
  reported without it. Only Holders are shown a Quest, so only the party sees it.

The refusals each have a `code`:

| Refusal                                                   | Status | `code`                   |
| --------------------------------------------------------- | ------ | ------------------------ |
| Attending a Global Event that is unknown or not published | 404    | `GLOBAL_EVENT_NOT_FOUND` |
| A Quest the User does not hold, or that does not exist    | 404    | `QUEST_NOT_FOUND`        |
| A Sub Quest the Quest does not have                       | 404    | `SUB_QUEST_NOT_FOUND`    |
| A `placeId` that is not a Place of the list               | 404    | `PLACE_NOT_FOUND`        |
| Editing or cancelling the attending Sub Quest             | 409    | `ATTENDING_SUB_QUEST`    |
| Cancelling the only Sub Quest of a Quest                  | 409    | `LAST_SUB_QUEST`         |
| Joining a Closed Quest, or one that does not exist        | 404    | `QUEST_NOT_FOUND`        |
| Joining an Approval Quest                                 | 409    | `QUEST_NOT_OPEN`         |
| Joining an Open Quest the Leader removed the User from    | 409    | `QUEST_REMOVED_ASK`      |
| Joining a Quest the User holds                            | 409    | `ALREADY_HOLDER`         |
| Joining a Quest without a Sub Quest ahead                 | 409    | `QUEST_ENDED`            |
| Joining a Quest whose Holders fill its capacity           | 409    | `QUEST_FULL`             |
| Joining while holding a Shared Quest for its Global Event | 409    | `SHARED_QUEST_HELD`      |
| A Holder Note in a Quest taken alone                      | 409    | `QUEST_TAKEN_ALONE`      |
| A Class Quest of the User's, on a route that changes it   | 409    | `CLASS_QUEST`            |

A body that does not match gets 400 with a message naming the field, such as `endsAt: The end must be after the start`.

**The attending Sub Quest** stores no title, time or place. Each read takes the Global Event's title, `startsAt`,
`endsAt`, `place` as the label and its position, so a change to the event shows at once. Once the event is no longer
published, as when it is cancelled, the Sub Quest reads as `cancelled` and ended. No Holder edits or cancels it. When
an Administrator edits a published event or cancels it, the Holders of every Quest for it get `quests-changed`.

**How a Sub Quest ends.** Its `completion` is `by_time` when it has an end time and `by_hand` when it has none; for the
attending Sub Quest, when the Global Event has none. A Sub Quest is ended when its end time has passed or when it is
cancelled, for every Holder alike. A Holder's mark of done on the Quest does not end it. This is computed when it is
read and nothing is written. The time it is computed at is `now()` of `CLOCK` (`src/quests/clock.ts`), which a test
moves with `vi.spyOn(app.get<Clock>(CLOCK), 'now')`, as `test/quest-done.integration.test.ts` does.

**Class Quests.** A Class Quest stands for one of the User's classes on a day it is held. It is computed from the
[timetable](#timetable) each time `GET /quests` or `GET /quests/:questId` is read, and nothing is stored for it, so a
change to the timetable shows in the next read. `ClassQuestsService` (`src/quests/class-quests.service.ts`) builds it
from `TimetableService.classesOf`:

- There is one for each class with a time on today's weekday, by the date in Asia/Seoul at `now()` of `CLOCK`, every
  week. The list puts them after the stored Quests, in the order of their first start today.
- Its `id` is the class's and its `title` the course name. `globalEvent`, `leader`, `board` and `createdAt` are
  `null`, `description` is `""`, `capacity` is 1, `joinPolicy` is `closed` and the User is its only Holder.
- It has one Sub Quest for each of the class's times today, in the order of their starts. The Sub Quest's `id` is the
  time's, `attending` is `false`, its `title` is the course name, `startsAt` and `endsAt` are today's start and end as
  instants (the `HH:MM` at +09:00), `completion` is `by_time`, and `cancelled` and `done` are `false`. The Quest's `done` is `false`. Its `place` is
  the time's Place, labelled `<Place name> <room>`, or the Place's name alone for a time without a room; a time without
  a Place gives `null`, and its room is not shown.
- Its `classmates` are the accepted Friends with a time today on the same weekday, at the same `startTime` and
  `endTime`, at the same Place and in the same room as one of the class's times; the course name is not compared, and
  a time without a Place or a room matches nobody. Every Friend sees at least the other's Timetable, so no level or
  Master Switch hides them. `ClassQuestsService` loads the Friends' times for today's weekday in one query.
- It ends by time and leaves the list once all its Sub Quests have ended, as any Quest. `GET /quests/:questId` answers
  it, ended or not, on a day its class has a time, and `QUEST_NOT_FOUND` on another day.

It takes no part in what Users do with stored Quests. For the identifier of any of the User's classes, held today or
not, these routes refuse with 409 `CLASS_QUEST` and change nothing: dropping it; adding a Sub Quest, and editing and
cancelling one; marking it done and undoing the mark; leaving a Holder Note; joining; asking to join; the Leader's
controls, ending it included; listing, accepting and declining its requests to join; and inviting, listing its
invitations and cancelling one. Another
User's class is no Quest of the User, and each of these routes answers it as a Quest the User does not hold:
`QUEST_NOT_FOUND`. The check is asked only when no stored Quest answers the identifier, where each route first looks its
Quest up, so stored Quests are served as before: `QuestsService.inQuest` for dropping, the Sub Quest routes and the
note, `LeaderService.ledBy` for the Leader's controls, the requests and the invitations, `RecruitingService.enter` for joining
and `JoinRequestsService.ask` for asking. A Class Quest is no stored Quest, so it is never in the list of recruiting
Quests, and opening a [Party](#party) for it gets `QUEST_NOT_FOUND`.

**One Quest for a Global Event.** A User holds at most one Quest for a Global Event, which the database enforces: the
row of each Holder, in `quest_holders`, repeats the Quest's Global Event, and a unique index on the User and the Global
Event allows one such row. A Quest without a Global Event leaves the column empty, so a User holds any number of those.
Attending locks the User's row first, so that two attempts at the same moment run one after the other and the later
finds the Quest of the earlier.

**Leader, capacity and Join Policy.** The Leader is one of the Holders. The capacity, from 1 to 8, or 2 to 8 for an
`open` or `approval` Quest, is the most Holders the Quest takes. The Join Policy says how others enter: `open`, whoever
can see the Quest joins at once; `approval`, they ask and the Leader decides; `closed`, only by the Leader's invitation.
A Quest starts by how it came to be:

- from attending a Global Event: led by the User, `closed`, capacity 4. The Leader opens it to others by changing the
  Join Policy.
- made by a User: led by the User, with the capacity and the Join Policy given, 4 and `closed` when left out.

When the Leader drops the Quest, the Holder who entered earliest leads it. `quest_holders.joined_at` keeps when each
Holder entered. The Leader changes the settings, hands the role over and removes Holders (see below).

**Boards and the description.** An `open` or `approval` Quest is posted on a board, where the list of recruiting Quests
shows it: `meal` (식사), `career` (진로), `hobby` (취미) or `show` (공연). A `closed` Quest is on none. Every Quest,
under any Join Policy, carries a `description` of 0 to 200 characters, its recruiting post, empty by default. A Quest
from attending or from a match starts Closed, on no board and with an empty description. The Leader sets
both when making the Quest (`POST /quests/own`, which refuses with 400 naming `board` a recruiting Quest without one
and a Closed Quest with one, and naming `description` one over 200 characters) and changes them with
`PATCH /quests/:questId` (below), also for a Quest with a Global Event. The migration checks both rules, so no way of
storing a Quest breaks them.

**The list of recruiting Quests** holds the `open` and `approval` Quests that the reader does not hold and that the
board still lists, the newest first, by `createdAt`; `?board=` narrows it to one board, and a board outside the four is
refused with 400. One function decides whether the board lists a Quest (`onBoard`, `quests/on-board.ts`):

- a timed Sub Quest passes at its end, or at 24:00 Korea time of its start's day when it has no end;
- a cancelled Sub Quest has passed;
- a Quest with a timed Sub Quest is listed while one of them has not passed;
- a Quest with no timed Sub Quest is listed for 7 days after it was made (`UNTIMED_POST_MS`);
- a Holder's mark of done on the Quest does not count.

Every reader of the list shares the rule, as each goes through `RecruitingService`'s list: an event's recruiting list
(`?globalEventId=`), the Assistant's tools (`searchRecruitingQuests`, whose counts in `searchCounts` count only the
Quests the board lists, `showQuests` and the Plan of recruiting Quests), and the interest-new notice. Joining, the room
and a Holder's own steps go by a Sub Quest being ahead instead: it is ahead while it is not cancelled and its end time
has not passed, so a start with no end never passes there. A `closed` Quest is in no list. Each entry reads:

```json
{
  "id": "…",
  "title": "저녁 같이 먹어요",
  "globalEvent": null,
  "leader": { "id": "…", "name": "홍길동", "department": "컴퓨터공학부" },
  "holderCount": 2,
  "capacity": 4,
  "joinPolicy": "open",
  "board": "meal",
  "description": "학관에서 저녁 먹을 사람",
  "createdAt": "2026-10-06T08:00:00.000Z",
  "nextSubQuest": {
    "id": "…",
    "attending": false,
    "title": "저녁",
    "startsAt": "2026-10-13T09:00:00.000Z",
    "endsAt": null,
    "place": { "placeId": null, "label": "132동 앞", "latitude": 37.45487, "longitude": 126.95407 }
  },
  "steps": [{ "id": "…", "attending": false, "title": "저녁", "startsAt": "2026-10-13T09:00:00.000Z", "endsAt": null, "place": { … } }]
}
```

`nextSubQuest` is the first Sub Quest ahead, in the Quest's order. `steps` holds every Sub Quest ahead in that order,
`nextSubQuest` first, each in its shape (P05 ticket 98): the steps the 파티's scene shows one who has not joined, as a
received invitation's card shows its invitee. Passed and cancelled ones are left out. The field is new; an app before it
ignores it, and the Assistant's 파티 cards carry it too, since they serve the Quest as this list does.

**Joining** makes the User a Holder of an `open` Quest at once. Every way into a Quest, joining and those of later
features, ends in `RecruitingService.enter`, which:

- locks the User, then the Quest and the Quest the User holds for its Global Event, in the order of their ids;
- refuses a User who holds the Quest, a Quest without a Sub Quest ahead and a full Quest. The capacity is counted after
  the lock, so two Users taking the last free place at the same moment leave one of them a Holder;
- keeps the one-Quest rule for a Quest with a Global Event: a Quest the User held alone for that event is deleted, with
  its Sub Quests and the User's progress; a User who holds a Shared Quest for it is refused and keeps it until they
  drop it. A Quest without a Global Event has no such rule;
- ends the User's request to join the Quest and invitation into it.

Joining changes no Party.

**Requests to join and invitations.** A User asks to join an `approval` Quest, and the Leader accepts or declines. The
Leader invites a Friend into the Quest whatever its Join Policy, and the Friend accepts or declines. Accepting either
goes through `RecruitingService.enter`, so it is refused as joining is: `QUEST_ENDED`, `QUEST_FULL` and
`SHARED_QUEST_HELD`, while a Quest the User holds alone for the Global Event is replaced. A refused acceptance leaves
the request or the invitation waiting. Both wait until they are answered, or the Leader cancels the invitation, and end
with the Quest and when their User enters that Quest in any way; entering another Quest leaves them. A request stays the
Leader's to accept or decline after the Leader changes the Join Policy, since accepting it is the Leader's own decision,
as an invitation is. The routes:

- `POST /quest-join-requests` with `{ "questId": "..." }` asks to join and answers 201 with the request. A second
  request is refused, so it takes no `Idempotency-Key`. `GET /quest-join-requests` answers the User's waiting requests,
  and `POST /quest-join-requests/:id/withdraw` withdraws one and answers 204. An Open Quest takes a request only from a
  User the Leader removed from it. `GET /quest-removals` answers the Quests the Leader removed the User from since the
  User last entered each, the latest first: `[{ "questId", "removedAt" }]`.
- `GET /quests/:questId/join-requests` answers the Leader the Quest's requests, whatever its Join Policy, with who
  asked and whether the Leader removed them from it before,
  `{ "id", "user": { "id", "name", "department" }, "sentAt", "removedBefore" }`. `POST /quests/:questId/join-requests/:id/accept` makes
  the User a Holder and `.../decline` ends the request; both answer 204.
- `POST /quests/:questId/invitations` with `{ "userId": "..." }` invites a Friend of the Leader and answers 204. A
  Quest its Holders fill at that moment is refused with 409 `QUEST_FULL`; waiting invitations take no place, so a Quest
  with places left may invite more Friends than it has places.
  `GET /quest-invitations` answers the User's invitations, each with its Quest's next Sub Quest as the recruiting list
  carries it (`"nextSubQuest": { "id", "attending", "title", "startsAt", "endsAt", "place" }`), so that the card says
  when and where the 파티 meets, and with the Leader who sent it (`"invitedBy": { "id", "name", "department" }`), kept
  past a hand-over; an invitation sent before the sender was kept names the Quest's Leader. `GET /quest-invitations/:id`,
  the card the invited User opens, names it the same way. `POST /quest-invitations/:id/accept` makes the User a Holder
  and answers 201 with the Quest, and `.../decline` ends the invitation and answers 204.
- `GET /quests/:questId/invitations` answers the Leader the Quest's waiting invitations with who was invited,
  `{ "id", "user": { "id", "name", "department" }, "sentAt" }`, as the list of requests reads.
  `DELETE /quests/:questId/invitations/:id` cancels a waiting invitation and answers 204. An invitation that is not
  waiting in this Quest, a repeat included, is refused, so it takes no `Idempotency-Key`. Accepting checks once the
  Quest is locked that the invitation still waits, so an acceptance and a cancel at the same moment leave either a
  Holder or a cancelled invitation.

A request as its User lists it, and an invitation, read `{ "id", "quest": { "id", "title", "globalEvent", "leader",
"holderCount", "capacity", "joinPolicy", "board", "description", "createdAt" }, "sentAt" }`, the Quest as it is now;
the lists are the newest first.

**The Leader's controls**, each refused with `NOT_QUEST_LEADER` for another Holder:

- `PATCH /quests/:questId` with any of `{ "title", "capacity", "joinPolicy", "board", "description" }` changes the
  settings and answers 200 with the Quest. What is left out stays, and the Quest the change leads to is checked: an
  `open` or `approval` Quest without a board, from the body or stored, is refused with `BOARD_REQUIRED`; a `board` in a
  body that leaves the Quest Closed with `BOARD_FOR_CLOSED_QUEST`; a change of the capacity or the Join Policy that
  leads to an `open` or `approval` Quest of capacity 1 with `OPEN_QUEST_OF_ONE`, while one stored so before that rule
  still takes a change of anything else; a change to `closed` without a board clears the stored one, and a `description`
  of `""` clears it. A Quest with a Global Event takes a title like any other. Making a Quest from attending `open` or
  `approval`, on a board, is how it starts gathering people.
- `PUT /quests/:questId/leader` with `{ "userId": "..." }` hands the role to another Holder and answers 204.
- `DELETE /quests/:questId/holders/:userId` removes a Holder and answers 204. The Holder goes as one who dropped the
  Quest, with their progress. The removal is kept in `quest_removals` in the same transaction, so that the User comes
  back only by asking to join and the Leader accepting, even to an Open Quest; entering the Quest in any way deletes
  it. A Holder who drops the Quest leaves no removal. A Holder in the Quest's running Party leaves it in the same
  transaction, as leaving it does (`QuestParty.leave`), so that its members no longer see them by it, and the Party's
  audience is told `party-changed`.
- `POST /quests/:questId/end` ends the Quest for every Holder and answers 204: it is deleted with its Sub Quests, the
  Holders' progress, its requests to join and its invitations, as when its last Holder drops it, and its running
  Party is closed with it, members included (`QuestParty.close`): the members' rows are locked, in the order of their
  ids, before the Quest and then the Party, as a Party's end does. A repeat is refused as a Quest the User does not
  hold, so it takes no `Idempotency-Key`. An entry, an answer or another control at the same moment runs after it and
  is refused as for a Quest that is gone. `DELETE /quests/:questId` stays one Holder's drop.

Accepting a request and removing a Holder lock that User before the Quest, as entering does, and every control checks
the Leader once the Quest is locked, so that a control and a change of Leader at the same moment run one after the
other.

| Refusal                                                               | Status | `code`                            |
| --------------------------------------------------------------------- | ------ | --------------------------------- |
| Asking to join a Closed Quest, or one that does not exist             | 404    | `QUEST_NOT_FOUND`                 |
| Asking to join an Open Quest the Leader did not remove the User from  | 409    | `QUEST_NOT_APPROVAL`              |
| Asking to join a Quest the User holds, or inviting one of its Holders | 409    | `ALREADY_HOLDER`                  |
| Asking to join while holding a Shared Quest for its Global Event      | 409    | `SHARED_QUEST_HELD`               |
| A second request to the same Quest                                    | 409    | `QUEST_JOIN_REQUEST_ALREADY_SENT` |
| A request that is not waiting, or not the User's or the Quest's       | 404    | `QUEST_JOIN_REQUEST_NOT_FOUND`    |
| Inviting a User who is not the Leader's Friend                        | 404    | `FRIEND_NOT_FOUND`                |
| A second invitation of the same User into the Quest                   | 409    | `QUEST_INVITATION_ALREADY_SENT`   |
| An invitation that is not waiting for the User, or in the Quest       | 404    | `QUEST_INVITATION_NOT_FOUND`      |
| A Leader's action by another Holder                                   | 403    | `NOT_QUEST_LEADER`                |
| A Leader's action by a User who does not hold the Quest               | 404    | `QUEST_NOT_FOUND`                 |
| A capacity below the number of Holders                                | 409    | `CAPACITY_BELOW_HOLDERS`          |
| A change to an `open` or `approval` Quest of capacity 1               | 409    | `OPEN_QUEST_OF_ONE`               |
| An `open` or `approval` Quest without a board                         | 409    | `BOARD_REQUIRED`                  |
| A `board` for a Quest that stays or becomes Closed                    | 409    | `BOARD_FOR_CLOSED_QUEST`          |
| Handing the role to, or removing, a User who does not hold the Quest  | 404    | `NOT_QUEST_HOLDER`                |

How they are stored: `quests` holds the title, the Global Event, which never changes, `leader_id`, `capacity`, which the
migration checks to be from 1 to 8, `join_policy`, `board` of the type `quest_board`, which a check keeps set exactly
when the Join Policy is not `closed`, and `description`, which a check keeps to 200 characters; `quest_holders` one row
for each Holder, unique for the Quest and the User, with the time the Holder entered and their Holder Note, `note` and
`noted_at`, which a check keeps both set, the words 1 to 40 characters, or both empty, and `done_at`, when the Holder
marked the Quest done for themselves, empty while not done; `quests.done_at`, the Leader's mark for every Holder from
before own-only marks, is kept unread until the old server is gone from every pod, and then dropped; `sub_quests` the Sub Quests, `attending` marking the one for the Global Event, of which a Quest has at most
one; `quest_join_requests` and `quest_invitations` one row for each waiting request and invitation, unique for the
Quest and the User, deleted with the Quest; `sub_quest_progress`, the marks of done on a step from before P06 ticket
190, is kept unread until the old server is gone from every pod, and then dropped. Checks in the migration keep the
attending Sub Quest without title, time and place, the end after the start, and the place a Place, a point with its
label, or neither.

Another feature changes Quests in its own transaction with `QuestsService`, exported by `QuestsModule`. Every change to
one Quest locks it first, so that changes run one after another:

- `lock(questId, tx)` locks the Quest's row until the transaction ends.
- `heldFor(userId, globalEventId, tx)` answers the id of the Quest the User holds for the Global Event, or `null`.
- `createForGlobalEvent(globalEvent, holderIds, tx, settings?)` creates a Quest for the Global Event with these Holders
  and the attending Sub Quest, titled as the event unless `settings.title` is given, and answers its id. A Holder who
  already holds a Quest for the event makes the unique index refuse it, so ask `freeForSharedQuest` first.
- `createWithSubQuest(subQuest, holderIds, tx, settings?)` creates a Quest without a Global Event with these Holders
  and one Sub Quest, titled as the Sub Quest unless `settings.title` is given, and answers its id.
- Both take `settings` as `{ leaderId?, capacity?, joinPolicy? }`, by default the first Holder, 4 and `closed`. The
  Holders enter in the order given.
- `removeHolder(questId, userId, tx)` removes the Holder with the Holder's progress, passes the Leader's role to the
  Holder who entered earliest when the Leader goes, and deletes the Quest when nobody holds it any more.
- `holderIds(questId, tx)` answers the Holders' User ids in the order they entered.
- `freeForSharedQuest(userId, globalEventId, tx)` answers whether the User may become a Holder of a Shared Quest for
  the Global Event: true when the User holds no Quest for it, or held one alone, which it deletes with its Sub Quests
  and the User's progress; false when the User holds a Shared Quest for it, which stays.
- `holdsSharedQuestFor(userId, globalEventId, tx)` answers whether the User holds a Shared Quest for the Global Event,
  without a lock; entering checks it again.
- `withSubQuestsAhead(questIds, tx?)` answers those of the Quests that have a Sub Quest ahead.
- `columnsOf(content, tx)` turns the body of a Sub Quest into the columns it is stored in, and refuses a `placeId` that
  is not a Place of the list.

`RecruitingService`, also exported, has `enter(questId, userId, tx, admits?)`, described above. `admits(quest)` is the
way in's own check, such as the Join Policy, made once the Quest is locked; it throws, or rejects, to refuse. It answers
the Holders to send `quests-changed` to, the User included, once the transaction commits.

`quests-changed` goes to every Holder, the one who acted included, when a Quest is created by attending or made, when a
Sub Quest is added, edited or cancelled, when a Holder Note changes, when a User enters, when a Holder drops
the Quest, which may pass on the Leader's role, and when the Leader changes the settings, hands the role over or removes
a Holder, the removed one included, and when an Administrator edits or cancels the Quest's published Global Event. When
the Leader ends the Quest, it goes to every Holder and to every User whose request or invitation was waiting, all read
before the Quest is deleted. It goes to the Leader when a request arrives or is withdrawn and when an invitation is
declined, to the Leader and the User when the Leader declines the User's request, to a User who declines an
invitation, and to an invited User when invited and when the Leader cancels the invitation. The Leader's mark of done and
its undoing go to every Holder, a member's to that member alone. The signal carries nothing, and the app fetches `GET /quests`, the
requests to join and the invitations again (see [Signals](#signals)).

In a test, `test/quests.ts` stores a Global Event with a connection of its own, in any state and without the signals of
the Administrator's routes, and calls the routes above; `test/quest-recruiting.ts` calls those of requests, invitations and the Leader's
controls. `storeSharedQuest()` stores a Quest with
several Holders the same way, led by the first.

## Party

A Party is the group of Users who are together now: a title, a capacity from 1 to 8, a Join Policy, a Leader, its
members and, when it was opened for one, its Quest. A User is in at most one Party. A Party is opened by hand: a Holder
opens the Party of one of their Quests when the time comes, or a User opens one tied to no Quest to be with Friends.
The opener is its Leader and first member. When the Leader leaves, the member who entered earliest becomes Leader, and
the Party ends when its last member leaves or when the Leader ends it. It never ends by itself. The routes, all a User's:

- `POST /parties` with `{ "title": "설명회 같이", "capacity": 4, "joinPolicy": "open", "questId": "..." }` opens a
  Party and answers 201 with it. The title has 1 to 50 characters; `capacity` is 4 and `joinPolicy` (`open`,
  `approval` or `closed`) is `closed` when left out; `questId`, the Party's Quest, is optional and names a Quest the
  opener holds whose Sub Quests are not all passed. The Party's Quest never changes. A repeat is refused as a User in
  a Party, so it takes no `Idempotency-Key`.
- `GET /parties` answers the Parties the User can see and is not in, the newest first (see below).
- `POST /parties/:partyId/join` makes the User a member and answers 201 with the Party.
- `GET /parties/mine` answers the User's Party.
- `POST /parties/mine/leave` takes the User out of their Party and answers 204.
- `PUT /parties/mine/sharing` with `{ "on": false }` turns the User's switch for the Party off, `{ "on": true }` on, and
  answers 204.

The User's Party reads:

```json
{
  "id": "…",
  "title": "설명회 같이",
  "capacity": 4,
  "joinPolicy": "open",
  "quest": {
    "id": "…",
    "title": "지능형통신 연합전공 설명회",
    "globalEvent": { "id": "…", "title": "지능형통신 연합전공 설명회" }
  },
  "sharing": true,
  "members": [
    { "id": "…", "name": "홍길동", "department": "컴퓨터공학부", "leader": true, "visible": true },
    { "id": "…", "name": "김철수", "department": "경영학과", "leader": false, "visible": false }
  ]
}
```

- `quest` is `null` for a Party tied to no Quest. A Party whose Quest is deleted, by its last Holder's drop or its
  Leader's end, is closed with it; one whose Quest is deleted another way, such as a room request's booking party,
  goes on with `quest: null`. Its `globalEvent` is `null` for a Quest without one.
- `sharing` is the reading User's own switch for the Party. The members are in the order they entered, the reading
  User among them, and `visible` says whether the reading User can see each on the map now, never why not (see
  [Location Sharing](#location-sharing)).

**Who can see a Party.** There is no public list of Parties and none for a Global Event. A User sees the running Party
of each Quest they hold and the Parties their Friends are in, whatever their Join Policy. `GET /parties` answers them,
without the User's own:

```json
[
  {
    "id": "…",
    "title": "설명회 같이",
    "memberCount": 2,
    "capacity": 4,
    "joinPolicy": "approval",
    "quest": { "id": "…", "title": "지능형통신 연합전공 설명회", "globalEvent": { "id": "…", "title": "…" } },
    "leader": { "id": "…", "name": "홍길동" },
    "holdsQuest": true,
    "friends": [{ "id": "…", "name": "김철수", "department": "경영학과" }],
    "members": [
      { "id": "…", "name": "홍길동" },
      { "id": "…", "name": "김철수" }
    ]
  }
]
```

`leader` is the Party's Leader now, its opener until the role passes. `holdsQuest` says whether the reading User holds
the Party's Quest, and `friends` are the reading User's Friends among the members, in the order they entered.
`members?: { id, name }[]` names every member, in the order they entered. It is present only when the reading User
holds the Party's Quest, and left out otherwise, so a Friend who does not hold it learns no names beyond `friends`. The
`party` of `GET /party-join-requests` and `GET /party-invitations` has the same shape (`toVisiblePartyDto`), so it
carries `members` on the same terms. No position is in the list.

**Who enters.**

- A Holder of the Party's Quest enters at once with `POST /parties/:partyId/join`, whatever the Join Policy.
- A Friend of any member enters an `open` Party at once with `POST /parties/:partyId/join`, asks to enter an
  `approval` Party, which the Leader accepts or declines, and enters a `closed` Party only by invitation.
- The Leader invites a Friend of theirs or a Holder of the Party's Quest, whatever the Join Policy, and the invited
  User enters on accepting.
- Anyone else is answered as for an unknown Party, so that a Party stays hidden from those who cannot see it.

Every entry holds only within the capacity, counted in the transaction that adds the member after the Party is locked.

**Requests to enter** an Approval Party, the asking User's routes:

- `POST /party-join-requests` with `{ "partyId": "..." }` asks to enter and answers 201 with the request as
  `GET /party-join-requests` lists it. Whoever can see the Party may ask, a Holder of its Quest too, though they can
  enter at once instead. A User in another Party may ask, and must have left it by the time the Leader accepts. A
  repeat is refused as a request already sent, so it takes no `Idempotency-Key`.
- `GET /party-join-requests` answers the User's waiting requests, the newest first, each with the Party as
  `GET /parties` shows it: `[{ "id", "party": { "id", "title", "memberCount", … }, "sentAt" }]`.
- `POST /party-join-requests/:id/withdraw` ends the request and answers 204.

And the Leader's:

- `GET /parties/mine/join-requests` answers the requests to the Leader's Party, the newest first:
  `[{ "id", "user": { "id", "name", "department" }, "sentAt" }]`.
- `POST /parties/mine/join-requests/:id/accept` adds the User who asked and answers 204, and
  `POST /parties/mine/join-requests/:id/decline` ends the request and answers 204. A request stays when the Leader
  changes the Join Policy, and the Leader may still accept or decline it: accepting is the Leader's own decision, as
  an invitation is.

**Invitations.** The Leader invites into the Party, whatever its Join Policy:

- `POST /parties/mine/invitations` with `{ "userId": "..." }` invites a Friend of the Leader, by the User id
  `GET /friends` gives, or a Holder of the Party's Quest, and answers 204. A User in another Party may be invited, and
  must have left it by the time they accept. A repeat is refused as an invitation already sent, so it takes no
  `Idempotency-Key`.
- `GET /party-invitations` answers the invitations of the User, the newest first, each with the Party as
  `GET /parties` shows it and its Leader now:
  `[{ "id", "party": { "id", "title", "memberCount", … }, "leader": { "id", "name", "department" }, "sentAt" }]`.
- `POST /party-invitations/:id/accept` makes the User a member and answers 201 with the Party, and
  `POST /party-invitations/:id/decline` ends the invitation and answers 204.

A request and an invitation wait until they are answered. They end when the Party ends and when their User enters any
Party, by any way in or by opening one. Ending this way sends no signal of its own.

**Entering a Party changes no Quest.** A User who enters, by any way, without holding the Party's Quest does not
become its Holder, and a Quest the User holds for the same Global Event stays. Joining the plan goes through the Quest
([Quests](#quests)). Leaving, a removal and the Party's end leave every Quest as it is, and dropping or ending the
Party's Quest leaves the membership as it is.

**The Leader's controls**, each refused for another member:

- `PATCH /parties/mine` with any of `{ "title", "capacity", "joinPolicy" }` changes those and answers 200 with the
  Party. A field left out stays as it is, and the Party's Quest never changes. A capacity below the number of members
  is refused.
- `PUT /parties/mine/leader` with `{ "userId": "..." }` hands the role to that member and answers 204.
- `DELETE /parties/mine/members/:userId` removes that member and answers 204. A removed member may enter again.
  A User the Leader removed from the Party's Quest (`quest_removals`) left the Party with that removal, so the call for
  them answers 204 too, rather than `NOT_PARTY_MEMBER`: the app from before P06 ticket 23 sends it after 내보내기.
- `POST /parties/mine/end` ends the Party for every member and answers 204: every member is taken out, and the Party is
  deleted with its requests and invitations, as when its last member leaves. A repeat is refused as a User in no Party,
  so it takes no `Idempotency-Key`. It locks every member, in the order of their ids, and then the Party, so a User
  entering or leaving at the same moment runs before or after it; after it, entering gets `PARTY_NOT_FOUND` and
  leaving `NOT_IN_PARTY`.

The refusals each have a `code`:

| Refusal                                                                   | Status | `code`                          |
| ------------------------------------------------------------------------- | ------ | ------------------------------- |
| Opening or entering while in a Party, also the same one                   | 409    | `ALREADY_IN_PARTY`              |
| A Quest that is no stored Quest the opener holds                          | 404    | `QUEST_NOT_FOUND`               |
| A Quest whose Sub Quests have all passed                                  | 409    | `QUEST_ENDED`                   |
| A Quest that a running Party has; `partyId` in the body names the Party   | 409    | `PARTY_EXISTS_FOR_QUEST`        |
| Entering, or asking to enter, a Party not running or hidden from the User | 404    | `PARTY_NOT_FOUND`               |
| A Friend of a member entering an `approval` or `closed` Party             | 409    | `PARTY_NOT_OPEN`                |
| Entering, or accepting a request or invitation into, a full Party         | 409    | `PARTY_FULL`                    |
| Reading, leaving, switching or an action of the Leader while in no Party  | 404    | `NOT_IN_PARTY`                  |
| Asking to enter an `open` or `closed` Party                               | 409    | `PARTY_NOT_APPROVAL`            |
| Asking to enter, or inviting into, a Party the User is a member of        | 409    | `ALREADY_MEMBER`                |
| Asking to enter a Party the User's request already waits for              | 409    | `JOIN_REQUEST_ALREADY_SENT`     |
| An answer to a request that is not waiting for it from this User          | 404    | `JOIN_REQUEST_NOT_FOUND`        |
| Inviting a User neither the Leader's Friend nor a Holder of the Quest     | 404    | `INVITEE_NOT_FOUND`             |
| Inviting a User whose invitation into the Party already waits             | 409    | `PARTY_INVITATION_ALREADY_SENT` |
| An answer to an invitation that is not waiting for this User              | 404    | `PARTY_INVITATION_NOT_FOUND`    |
| An action of the Leader by another member                                 | 403    | `NOT_PARTY_LEADER`              |
| A capacity below the number of members                                    | 409    | `CAPACITY_BELOW_MEMBERS`        |
| Handing the role to, or removing, a User who is not a member              | 404    | `NOT_PARTY_MEMBER`              |

A Class Quest is computed and never stored, so giving it as the Party's Quest gets `QUEST_NOT_FOUND`. A body that does
not match gets 400 with a message naming the field.

**Two rules the database enforces.** `party_members` is unique on the User, so a User is in one Party at most, and
`parties` is unique on its Quest, `quest_id`, so one running Party has a Quest. An ended Party's row is deleted with its
members, its requests and its invitations, so a new Party can be opened for the Quest. Besides, every change to a
membership locks the row of the User who enters or goes and then the Party's, also when the Leader accepts a request or
removes a member, whose role is checked once the Party is locked; and opening the Party of a Quest locks the Quest. So
two Users taking the last free place, by any way in, one User entering two Parties and two Holders opening a Party for
one Quest run one after the other: the later is refused with its code.

**Which Sub Quests are ahead.** For the Quest given at opening, a Sub Quest is ahead while it is not cancelled and its
end time has not passed at `now()` of `CLOCK`, the same for every Holder. A Holder's mark of done on the Quest does not
stop the opening.

**Location Sharing.** A common Party is a relationship of [Location Sharing](#location-sharing): two members see each
other while both have the Party's switch on, which starts on with each membership. Holding the Party's Quest is no
relationship: a Holder shares nothing with the Party until they enter it. Leaving, a removal and the switch are wrapped
in `VisibilityService.announceRemovals`, so `position-removed` goes at once to and about the member; the Party's end
wraps its change around all the members, so it goes for every sight the end takes away.

How they are stored: `parties` holds the title, the capacity, which a check keeps from 1 to 8, the Join Policy, the
shared `join_policy` type of Quests, the Leader and the Quest, which becomes empty when its Quest is deleted;
`party_members` one row for each member, with the time they entered and their switch; `party_join_requests` and
`party_invitations` one row for each waiting request and invitation, each unique on the Party and the User and deleted
with the Party.

`party-changed` carries nothing, and the app fetches `GET /parties/mine`, `GET /parties`, the requests and the
invitations again (see [Signals](#signals)). It goes:

- to the members, the Holders of the Party's Quest and the Friends of its members when a Party opens, when a User
  enters by any way, when a member leaves or is removed, the one who went and their Friends included, when the Leader
  changes the settings and when the Party ends, also by the Leader's end, to the audience it had before;
- to the members when the Leader hands the role over;
- to the Leader when a request arrives or is withdrawn;
- to the User who asked when the Leader declines, and to the invited User when invited and when they decline.

`PartiesService`, in `src/parties/`, is where every way in and out goes:

- `admit(party, userId, tx)` adds a member within the capacity, refuses a User in a Party and a full Party, and ends
  the User's requests and invitations. Every way into a Party ends here, after the User's row and then the Party's are
  locked; opening ends them too.
- `removeMember(party, userId, tx)` takes a member out, hands the Leader's role on and ends the Party with its last
  member. Every way out ends here, after the same locks and inside `VisibilityService.announceRemovals` for the User.
- `audienceOf(party, tx)` answers who hears of a change to the Party: its members, the Holders of its Quest and the
  Friends of its members. `admit` answers it after the change and `removeMember` before; send `party-changed` to it
  once the transaction commits.
- `canSee(party, userId, tx)` says whether the User is a Holder of the Party's Quest or a Friend of a member.

`LeaderService.ledBy(userId)` answers the Party the User leads, read without a lock, and `lockLed(partyId, userId, tx)`
locks it and refuses unless the User still leads it.

## Menus

The worker server collects the menus of three Sources, the Co-op's, the dormitory's and the veterinary college's page,
for today and the six days after, and posts them to `/menus/collected` (see
[Requests from the worker server](#requests-from-the-worker-server)). The app reads them:

- `GET /menus?date=2026-10-01` with a User's access token answers the menus of that day, a calendar day in
  Asia/Seoul, as a list of restaurants in the Korean order of their names:

  ```json
  [
    {
      "name": "두레미담",
      "placeId": "9a1f0c3e-6d0b-5a0a-8f3e-2f6a7c1b4d21",
      "collectedAt": "2026-09-30T20:00:00.000Z",
      "meals": [
        {
          "meal": "lunch",
          "lines": [
            { "text": "<셀프코너> 7,000원", "kind": "heading", "name": null, "price": 7000 },
            { "text": "잡곡밥", "kind": null, "name": null, "price": null },
            { "text": "고등어 소금구이  : 14,000원", "kind": "dish", "name": "고등어 소금구이", "price": 14000 },
            { "text": "※운영시간 : 11:00~14:00", "kind": "note", "name": null, "price": null }
          ]
        }
      ]
    }
  ]
  ```

- `placeId` is the restaurant's Place, from `seed/restaurant-places.json`, or `null` for a restaurant the seed does not
  hold. Each restaurant's key is its name here. `RestaurantPlaces` (`src/menus/restaurant-places.ts`) reads the seed once
  when the server starts.
- A meal is the lines of its cell on the page, in the page's order
  ([ADR 0001](../docs/adr/0001-menus-kept-as-lines.md)). `meals` holds the meals that have lines, in the order
  breakfast, lunch, dinner, and a restaurant the page lists with empty cells is served with `meals: []`. `collectedAt`
  is the time of the Collection that stored the restaurant's menus for the day.
- `text` is the line as the page wrote it, prices and markers such as `(#)` (no meat) included. The worker sets the
  rest only when it is sure, and leaves it `null` otherwise:
  - `kind`: `heading` for a corner or section, `dish`, or `note` for hours, notices and closures such as
    `개천절 휴무`. Hours stay note lines of the meal here; the hours read from them are kept apart
    ([Restaurant hours](#restaurant-hours)) and are not served by this route.
  - `name`: a dish's text without its price, when the line ends with that price.
  - `price`: in won, when the line gives exactly one price. `9,900원 / 12,400원`, or a price with a typo, stays in
    `text` alone.
- The app shows a line that has a `name` and a `price` as a row with both, and every other line as its `text`, styled
  by `kind` where there is one. A line the worker could not read is still shown.
- A day with nothing stored answers `[]`. A `date` that is not a calendar day gets 400.

For each day a message to `/menus/collected` carries, it replaces everything its Source had stored for that day. So the
same message twice leaves one set of records, and a restaurant the page dropped or renamed does not linger. The
Source's other days and the other Sources' restaurants stay as they are. A failed Collection changes no menu, so the app
keeps getting the last menus collected.

- A collector therefore sends every restaurant its page lists for a day, one listed with empty cells with `lines: []`,
  and a day on which the page lists none with `restaurants: []`.
- A restaurant is known by its name. The same name sent by two Sources for one day is served twice, so each
  restaurant is collected from one Source.

The worker server's README says how each line is read and how to run a Collection by hand. What the collectors sent
on the real pages is recorded in `.scratch/iteration-1/P07-campus-feeds/issues/01-menus-first-collection.md`.

### Restaurant hours

A message to `/menus/collected` also carries each restaurant's `hours`, which the worker read from the one hours line
of a meal's cell (`※ 운영시간 : 11:00~14:30`; the worker server's README lists the forms it reads):

```json
{ "meal": "lunch", "opensAt": "11:00", "closesAt": "14:30", "line": "※ 운영시간 : 11:00~14:30" }
```

`RestaurantHours` (`src/menus/restaurant-hours.ts`) keeps them in `restaurant_hours`, one row for each Source,
restaurant name, meal and kind of day (`weekday`, `saturday` or `sunday`, from the day's date), with `opensAt` and
`closesAt` as times of day in Asia/Seoul, the line they were read from, and `readAt`, the time of the Collection that
read them. The line stays a menu line as well.

- Hours rarely change, so a Collection writes a row only when it reads other times than the kept ones, or none were
  kept. A day whose cell has no hours line, such as a closure (`개천절 휴무`) or a day not yet filled in, leaves them.
  When the days of one message read different times for one kind of day, the earliest day's are kept.
- The pages give no hours for a public holiday, and the server keeps no calendar of holidays, so a holiday is read by
  its day of the week. Whether a Restaurant serves on that day is in the day's cell
  ([ADR 0011](../docs/adr/0011-a-restaurant-is-open-when-a-meal-cell-has-a-line-that-is-not-a-note.md)).
- `hoursOf(restaurant, meal, date)` answers `{ opensAt, closesAt }` for a restaurant's name as `GET /menus` gives it, a
  meal and a calendar day in Asia/Seoul, or `null` when no hours were read for that kind of day. Nothing guesses hours
  that were never read.
- A message without `hours`, as from a worker that does not read them, keeps the hours as they are.

## Walking route

The app asks for a walking route between two points and draws its line. The main server asks Kakao's walking route API
(`.scratch/research/external-sources.md` §7.4) for it:

- `GET /walking-route?startLatitude=37.4664&startLongitude=126.9486&endLatitude=37.4592&endLongitude=126.9524` with a
  User's access token answers Kakao's walk from the start to the end:

  ```json
  {
    "status": "OK",
    "route": {
      "line": [
        { "latitude": 37.46632762, "longitude": 126.94829436 },
        { "latitude": 37.46608837, "longitude": 126.94838354 }
      ],
      "distance": 1105,
      "duration": 1216
    }
  }
  ```

  `line` holds the points of Kakao's line in order, `distance` is in metres and `duration` in seconds. Kakao begins and
  ends the line on the path nearest to each point: in the walk above, both ends lie about 30 m from the points asked
  for.

- When Kakao finds no route, the answer is still 200, with Kakao's status and no route, so that the app says so instead
  of drawing a wrong line:

  ```json
  { "status": "SAME_POINT", "route": null }
  ```

  Kakao's statuses for no route are `SAME_POINT`, `START_LINK_NOT_FOUND`, `END_LINK_NOT_FOUND`,
  `TOO_MANY_SEARCH_LINK`, `TOO_FAR_AWAY` and `ROUTE_RESULT_NOT_FOUND`.

- Any other answer, such as a quota or key error, or no answer within 5 seconds, gets 502
  `{ "statusCode": 502, "error": "Bad Gateway", "message": "Kakao's walking route API failed." }`. The server logs a
  warning with Kakao's HTTP status and Kakao's own `status` or error `code`, such as
  `Kakao's walking route API failed: HTTP 429 {"code":-10}`, or why Kakao gave no answer. The log never holds a route
  or the points asked for: the request line leaves out the query string and the body ([Logging](#requests)).
- A coordinate that is missing, is not a decimal number, or lies outside -90 to 90 for a latitude or -180 to 180 for a
  longitude gets 400 with a message that starts with the field, and Kakao is not asked.

The main server never stores or caches a route, because Kakao's operating policy does not allow it. Every request asks
Kakao once, and the answer carries `Cache-Control: no-store`, so that no HTTP cache, the app's included, keeps it. Nothing else
calls Kakao. The team's Kakao app has a free quota of 1,000 routes a day, and a call beyond it fails (§7.5), so the app
asks for a route when the User does, never on every position. Pending the owner's decision (P15 ticket 56, "Open
questions for the owner"): the app also asks, by itself, for the walks of the Plan or Lookup on screen in the answer
frame, at most three a scene, each pair of ends once. A path is held only while the answer that draws it is on screen,
in the running app's memory, so a Plan of that answer shown again asks nothing; a typical answer costs 2 to 3 routes a
Plan shown the first time.

The REST API key is `KAKAO_REST_API_KEY`, a secret that stays on the main server: it goes to Kakao in the
`Authorization` header and nowhere else. The server stops at startup and names the setting when it is missing or empty.

In a test, give `startApp` a `KakaoStub` from `test/walking-route.ts` in place of the HTTP call to Kakao, and give the
stub the answer to send back:

```ts
const kakao = new KakaoStub();
const app = await startApp(inject('settings'), [], kakao.fetch);
kakao.answers(savedAnswer('kakao-walk-main-gate-to-central-library-2026-10-02'));
```

Without a stub, every call to Kakao fails. `test/answers/` holds Kakao's answers to two real calls, each made once on
2026-10-02, from the main gate to the central library and from the main gate to itself. What they answered is recorded
in `.scratch/iteration-1/P07-campus-feeds/issues/05-walking-route-through-kakao.md`.

## Places

A Place is a building of the campus or a spot without a number, such as `종합운동장`. The Places are
[seed data](#seed-data), not collected. A User's app lists and searches them, so that the User picks a place without
typing coordinates:

- `GET /places` with a User's access token answers every Place inside the [Campus Boundary](#campus-boundary):

  ```json
  [
    { "id": "4f6c…", "number": "1", "name": "인문관1", "latitude": 37.46027, "longitude": 126.95234 },
    { "id": "9a01…", "number": null, "name": "자하연", "latitude": 37.4607006780578, "longitude": 126.952103365166 }
  ]
  ```

  The Places with a number come first, by number (`25`, `25-1`, `26`), then those without one, such as `자하연`, in the
  Korean order of their names. `id` is the same in every database and never changes, so a class's time can point at it
  (`docs/adr/0002-place-ids-computed-from-the-source.md`).

- An Administrator reads the same list at `GET /admin/places`, each Place with two more fields, so that the admin site
  can show how the seed placed and outlined it: `origin`, `campus_map`, `openstreetmap` or `national_map`, and
  `outlines`, the stored outlines, `[]` for a Place without one:

  ```json
  { "id": "1b7e…", "number": "301", "name": "제1공학관", "latitude": 37.45016, "longitude": 126.95259,
    "origin": "campus_map", "outlines": [[{ "latitude": 37.4504, "longitude": 126.9521 }, …]] }
  ```

- `GET /places/search?q=공학관` answers, in the same order and form, the Places whose name holds `q`, whatever the
  case of its Latin letters, and the Place whose number is `q`, written with or without `동` (`302`, `302동`). A search
  that finds nothing answers `[]`, and `q` without text gets 400.
- A name is the campus map's, except a name the map wraps, such as `관악 223동[우석경제관]`, which is stored as
  `우석경제관`. Several Places share a name.

A Place also keeps its outlines, the drawings of its walls or of the edge of a field (see [Seed data](#seed-data)).
The routes above do not serve them. They let the server say which Place a position is in, without a database query: a
feature injects `PlaceLookup` from `src/places/place-lookup.ts`, which `PlacesModule` exports, and asks it for a
position.

```ts
constructor(private readonly placeLookup: PlaceLookup) {}

const found = this.placeLookup.at({ latitude, longitude });
// { place: { id, number: '301', name: '제1공학관', latitude, longitude }, relation: 'inside' }, or null
```

- The answer is the nearest Place. A Place is as far as the edge of its nearest outline, and at no distance when an
  outline holds the position; a Place without an outline is as far as its own position.
- `relation` is `inside` when an outline holds the position or its edge is within 5 m, since a phone inside a building
  is often placed just outside its walls, and `near` up to 20 m. Farther than 20 m from everything, the answer is
  `null`. A Place without an outline can only be `near`.
- Where the outlines of two Places hold the position, the earlier of the list is the answer: in the stand of
  `종합운동장` that is `종합운동장본부석` (149동).
- It does not check the [Campus Boundary](#campus-boundary): a feature that hides a User outside it checks that first.
- The Places are read once, when the server starts, after the seed was loaded.

The app asks the same lookup for a point a User picks on the map, so that a Sub Quest shows a name instead of
coordinates:

- `GET /places/at?latitude=37.45016&longitude=126.95259` with a User's access token answers the Place at the position,
  in the form of the list, and its `relation`, `inside` or `near` as above:

  ```json
  {
    "place": { "id": "1b7e…", "number": "301", "name": "제1공학관", "latitude": 37.45016, "longitude": 126.95259 },
    "relation": "inside"
  }
  ```

  A position farther than 20 m from every Place is answered `{ "place": null, "relation": "none" }`. The answer comes
  from the lookup's memory, without a database query.

- A coordinate that is missing, is not a decimal number, or lies outside -90 to 90 for a latitude or -180 to 180 for a
  longitude gets 400 with a message that starts with the field.

## Campus Boundary

The Campus Boundary is a file of the main server, `seed/campus-boundary.geojson`: OpenStreetMap's relation 11917142
as one polygon. The server reads it once, when it starts, and never stores it in the database. A feature injects
`CampusBoundary` from `src/common/campus-boundary.ts`, which `CampusBoundaryModule` gives to every feature, and checks
a position without a database query:

```ts
constructor(private readonly campusBoundary: CampusBoundary) {}

if (!this.campusBoundary.contains({ latitude, longitude })) {
  // Off campus.
}
```

A position up to 10 m outside the polygon counts as inside, because a phone reports its position some metres off; the
file itself is OpenStreetMap's outline, unchanged. Every check goes through `contains()`, so the one rule holds for a
User's position and for the list of Places alike.

`outline` holds the polygon's positions. The outline leaves out a wedge in the north-east, with the faculty housing,
the president's residence and the dormitory buildings 915 to 917, and four facilities on the hillside in the south: a
position there is outside.

## Shuttle

The circular shuttle, the operator's route 41946, runs anticlockwise around the campus. Its stops and its line are
[seed data](#seed-data). The worker server collects the operator's route page once a day and its vehicle positions
every 15 seconds while the shuttle runs (`.scratch/research/external-sources.md` §5), and sends them as
`POST /shuttle/stops/collected` and `POST /shuttle/vehicles/collected`. The app reads them with a User's access token:

- `GET /shuttle` answers the route:

  ```json
  {
    "serviceHours": "· 운행시간 안내(주말,공휴일,개교기념일 미운행)\n-  학기 8:00~21:00 / 계절학기, 방학 8:00~18:00\n※ 학기 8:00~19:00 (5~7분), 19:00~21:00 (20분 간격)\n※ 계절학기 5~7분 간격 / 방학 10분 간격",
    "stops": [
      { "id": "1b2c…", "name": "정문", "latitude": 37.4656884925184, "longitude": 126.948449058974 },
      { "id": "7d8e…", "name": "법과대", "latitude": 37.4627402015981, "longitude": 126.949069941419 }
    ],
    "line": [
      { "latitude": 37.4656903, "longitude": 126.9484557 },
      { "latitude": 37.4655684, "longitude": 126.9485078 }
    ]
  }
  ```

  `stops` holds the operator's 14 stops in loop order from 정문, under the operator's names, at the coordinates of the
  campus map's stops they are paired with. `line` runs along OpenStreetMap's roads from 정문 around the loop back to
  정문. `serviceHours` is the route page's text, a line for each line of the page: the seed's until the route page is
  first collected, then as the last Collection read it. The app shows it to say that the shuttle is not in service.

- `GET /shuttle/vehicles` answers the vehicles in service, in the loop order of their stops:

  ```json
  [
    {
      "carId": "4522",
      "stop": { "id": "1b2c…", "name": "정문", "latitude": 37.4656884925184, "longitude": 126.948449058974 },
      "receivedAt": "2026-10-02T06:40:07.000Z"
    }
  ]
  ```

  `stop` is the stop the operator reports the vehicle at, as `GET /shuttle` gives it. `receivedAt` is when the worker
  received the operator's answer, which carries no time of its own. A set is served for a minute after the server
  stored it, so that the vehicles disappear by themselves when the service ends or the worker stops. Outside service
  hours, or when the operator reports none, the answer is `[]`. No field says that a position is estimated.

How a vehicle is stored:

- The operator reports a vehicle as a position on its drawing of the route, in pixels, and every position seen in
  service fell on a stop. The server stores the vehicle at the stop nearest to that position on the drawing. A vehicle
  at a stop comes 5 px below the stop's `top`, which never changes the nearest: the stops lie at least 50 px apart. No
  place between two stops is computed; the app moves a vehicle from one stop to the next (P15).
- The stops' places on the drawing are the route page's: the seed gives those P05 recorded, and each
  message to `/shuttle/stops/collected` stores the page's.
- Each message to `/shuttle/vehicles/collected` replaces the vehicles as a whole, as the operator's page redraws them on each
  answer: a vehicle the operator no longer reports is gone at once, and a set without vehicles empties the list.
  Vehicles are told apart by the operator's `carid`.
- The vehicles are in Redis, not in a table: they are the present state of something outside, replaced every 15
  seconds, of which no history is kept. The latest set is the one key `shuttle:vehicles`, in the form
  `GET /shuttle/vehicles` answers plus each car's `arrivedAt`, and the key expires a minute after the set was stored,
  which is how a position is no longer served. Redis counts the minute, so it does not depend on the worker's clock. The Collection status of `shuttle_vehicles` is recorded in the database, as every Source's is.
- Each set stored goes to the socket server as the event `shuttle-vehicles-updated`, in the form `GET /shuttle/vehicles`
  answers, and the socket server sends it to every connected app (see the
  [socket server](../socket-server/README.md#shuttle-vehicles)). The event does not wait for an answer: an app that
  missed one gets the next set 15 seconds later.
- `arrivedAt` is when the car was first reported at the stop it is at (P04 ticket 101), carried from the set stored
  before: kept while the car stays at its stop, the set's time when it moved or is new. With no set stored before, as
  after a gap of a minute in the reports, a Redis restart or each morning (the worker collects nothing outside service
  hours), it is null, and it stays null for a car until it moves; a
  set stored before the field existed counts as a set without it. The app and the socket server are not sent it.
- A message from the worker reaches one main server, however many run, so each set is stored and sent once. Every
  main server reads the vehicles, and so the `arrivedAt` times, from the same key. The worker sends a set every 15
  seconds, so two sets are not stored at once.

The worker's two routes, which follow [Requests from the worker server](#requests-from-the-worker-server):

- `POST /shuttle/stops/collected`: `{ "source": "shuttle_stops", "collectedAt", "stops": [{ "name", "left", "top" }],
"serviceHours" }`, the stops in the page's order with their places on the drawing as the page writes them. The stops
  must be the seed's, by name and in loop order. A name the seed does not know is refused with
  `stops: the seed does not know 법학관`, and any other difference with
  `stops: not the seed's stops in its loop order, 정문, 법과대, …`. Nothing is stored, and the worker reports the refusal
  as a failed Collection: the page has changed, and a person corrects the seed.
- `POST /shuttle/vehicles/collected`: `{ "source": "shuttle_vehicles", "collectedAt", "vehicles": [{ "carId", "x", "y" }] }`,
  where `collectedAt` is when the operator's answer arrived and `x`, `y` the position on the drawing. A `carId` listed
  twice is refused.

### Shuttle times from the Dev log

Real waits and rides come from a few days of vehicle positions logged on the Dev Server
([The shuttle log](../infra/deploy/README.md#the-shuttle-log)). Production keeps no history of them. A folder holds
each logged day as `YYYY-MM-DD.csv` with its set log `YYYY-MM-DD.sets.csv`, both plain or both gzipped; the committed
days are in `eval/shuttle-days/`.

```sh
pnpm shuttle:derive eval/shuttle-days   # writes seed/shuttle-timing.json from the days in the folder
pnpm shuttle:score eval/shuttle-days    # the shuttle metric, each day held out in turn
```

Neither calls anything. Both clean the days with one implementation of the rules R1 to R12 of the P04 spec
(`scripts/shuttle/`) and print every item left out, with its rule and reason. A value that breaks R1, such as a time
without an offset, stops the command. Stops are named by `loop_order`, their place in the stop seed.

`seed/shuttle-timing.json` has the shape in `src/shuttle/shuttle-timing.ts`, in seconds: per stop and band the average
wait, Σh² / (2Σh) over the observed headways h, and per pair of stops and band the median ride. What the file lacks,
the fallback in that module covers. The 75% of R11 decides only what the score counts. Beside the median rides it holds
`arrivalRides`, each pair and band's ride at the 25th percentile under the same two-day rule, which the arrival
estimate counts from the stop a car is at, so that a car seldom comes before the time said (P04 ticket 100). The
arrival at the destination, and so the choice of the shuttle over walking, still counts the median rides (ticket 102).
It also holds `dwells`, per stop the median time a car stands there in service (ticket 101). For a car whose
`arrivedAt` is known, `shuttleTrip` counts the median ride from then, no earlier than now + the ride − the stop's
dwell, and leaves out a car standing 10 minutes or more at 정문, 38동 or 신소재공동연구소. A car whose `arrivedAt` is not
known, as right after a deploy, is counted as by ticket 100. `eval/shuttle-arrival/` runs the same `shuttleTrip`.

`pnpm eval:shuttle-arrival` scores the arrival estimate itself, "when does the next car reach this stop", by
replaying one logged day through `shuttleTrip`; `eval/shuttle-arrival/README.md` says how.

The file holds less than is derived, as the PM decided on 2026-11-05. It holds no wait, so the fallback answers every
wait; waits come back only by a later change, once a third logged day agrees. It holds a ride only for a pair and band
logged on at least two days.

The score holds each day out and compares it with all the times derived from the others, not with what the file holds.
A stop-band or pair-band those days lack is predicted with the fallback. The ride compares every held-out ride with the
median, by MAE and the share within ±1 minute, against along-loop distance at 4.15 m/s. The wait compares each scored
stop-band of 08–19 with the prediction, each with equal weight, against 3.5 minutes. The threshold holds when both MAEs
are below their baselines.

## Travel Time

`TRAVEL_PROVIDER` (`src/travel/travel.ts`) says how long the way from one Place to another takes at a departure time,
in seconds, on foot or by the circular shuttle. Show its seconds as whole minutes, rounded up, with `shownMinutes`. Both
of its files are read once when the server starts. A fixture can be bound to the provider in place of them. It also
answers `walkingSeconds`, the way on foot alone, by which a leave-by time's out-travel departs.

- **On foot**, it looks the pair up in `seed/walking-table.json` (Seed data, ADR 0010).
- **By shuttle**, only the anticlockwise route 41946: a walk to a boarding stop, the average wait, the ride to a stop
  ahead on the loop and a walk from that stop, by the best pair of stops. The wait and the ride use the band of the time
  the User reaches the stop. It is offered only when the User reaches the stop on a weekday between 08:00 and 21:00 in
  Korea, and chosen when it is at least 3 minutes faster than walking.
- **The shuttle's values** come from `seed/shuttle-timing.json` when it exists. Any stop-band or pair-band it lacks, or
  all of them until it exists, take the fallback in `src/shuttle/shuttle-timing.ts`.

## Timetable

A User's timetable is the User's classes, and nothing else is stored for it. A User keeps one timetable from semester
to semester and resets it when a semester ends. A class is a course name and one or more times, so a course held on
Monday in one room and on Wednesday in another is one class with two times. The routes name no User, so they never
reach another User's classes:

- `GET /timetable/classes` answers the classes. A User without classes reads `[]`.

  ```json
  [
    {
      "id": "8c1d…",
      "courseName": "컴파일러",
      "times": [
        {
          "id": "51e0…",
          "weekday": "monday",
          "startTime": "10:00",
          "endTime": "11:15",
          "placeId": "4f6c…",
          "room": "101호"
        },
        {
          "id": "c93a…",
          "weekday": "wednesday",
          "startTime": "13:00",
          "endTime": "14:15",
          "placeId": null,
          "room": null
        }
      ],
      "overlaps": [{ "id": "2b7e…", "courseName": "데이터베이스" }]
    }
  ]
  ```

  The classes are in the order of their first time in the week, and a class's times in the order of the week, Monday
  first, then by start.

- `POST /timetable/classes` with `courseName` and `times`, without the identifiers and `overlaps`, adds a class and
  answers 201 with it. It requires an `Idempotency-Key` (see
  [Making a handler safe to repeat](#making-a-handler-safe-to-repeat)), because nothing stops a User from having two
  classes with the same fields.
- `PUT /timetable/classes/:classId` with the whole class replaces it and answers 200 with it. The class keeps its
  identifier, and its times get new ones.
- `DELETE /timetable/classes/:classId` deletes a class with its times and answers 204.
- `DELETE /timetable/classes` resets the timetable: it deletes every class of the User and answers 204, also when there
  were none. It needs no key, since a repeat changes nothing.

A class's fields and their limits, set in `src/timetable/dto/save-class.dto.ts`. A value outside them gets 400 with a
message that starts with the field, such as `times.1.endTime: `, as the [profile's](#profile) do, and nothing changes:

- `courseName`: 1 to 100 characters, with the spaces around dropped.
- `times`: 1 to 10 times. Two times that share a weekday and cross each other are refused, and the message names the
  later one, `times.2: Invalid time: crosses times.1 on the same weekday`. Times that touch do not cross.
- `weekday` of a time: one of `monday` to `sunday`.
- `startTime` and `endTime`: times of day in Asia/Seoul as `HH:MM`, from `00:00` to `23:59`. The end is after the
  start.
- `placeId`: the `id` of a Place of the [list](#places), or `null` or left out for a time without a Place.
- `room`: up to 20 characters, with the spaces around dropped, or `null`. A room left out, empty or only spaces is
  stored as `null`.

A User holds at most 15 classes, however many times they have. An add counts them and inserts the class in one
transaction that locks the User's row (`UsersService.lock`), so adds at the same moment are counted one after another
and stop at the limit.

Two classes overlap when a time of one and a time of the other share a weekday and each starts before the other ends;
times that touch do not overlap. An overlap is allowed. `overlaps` names each other class a class overlaps, in the
order of the timetable, in the answer to an add or a replacement and for every class of `GET /timetable/classes`.

The refusals each have a `code`:

| Refusal                                              | Status | `code`            |
| ---------------------------------------------------- | ------ | ----------------- |
| A `placeId` that is not a Place of the list          | 404    | `PLACE_NOT_FOUND` |
| An add when the User has 15 classes                  | 409    | `TIMETABLE_FULL`  |
| Replacing or deleting a class the User does not have | 404    | `CLASS_NOT_FOUND` |

Another User's class is answered as an unknown one is, before the body's Places are checked, so a replacement naming a
Place not in the list is not found too. The body's shape is checked before the handler runs, for any class, so a body
that does not match gets 400 whoever's the class is.

How they are stored: `timetable_classes` holds one row for each class, with its User and course name, and
`class_times` one row for each time, deleted with its class. A time's `weekday` is the enum `weekday`, which sorts in
the order of the week.

Other modules read the classes through `TimetableService` (`src/timetable/timetable.service.ts`): `classesOf(userId)`
answers the User's classes, each with its times in the order of the week and each time's Place, and
`isClassOf(userId, classId, db?)` whether an identifier is one of the User's classes. The Quest list shows each class
held today as a Class Quest, computed from these and never stored (see [Quests](#quests), Class Quests).

### Reading a timetable screenshot

`POST /timetable/readings` reads a screenshot of a weekly timetable with the AI's model (the key `llm.key` names, Claude
Haiku 5.5), for `이미지로 불러오기` (P15-52,
[ADR 0015](../docs/adr/0015-a-timetable-screenshot-is-read-by-the-ai-with-the-phones-blocks.md)). The body is the
picture in base64 (PNG, JPEG, WebP or GIF, at most 5 MB; the route's JSON limit is 7 MB, every other route's 1 MB).
Without a grid the server finds it on the picture (P06 ticket 213, `picture-grid.ts`): `sharp` decodes the picture
upright, `grid-finding/small-copy.ts` makes the 330-pixel-wide copy the app's native module made, and
`grid-finding/` finds the day columns and the class blocks on it, as the app did. With none found, or more than 80, the
model reads the whole picture. So it does for a picture of more than 16 million pixels, or more than five times taller than wide, which the server
does not decode (a decoded picture takes four bytes a pixel, whatever its file's size, and a narrow one is searched at
its full height). An app before that ticket sends the grid it found itself, and it is read as sent;
`"findOnServer": true` has the server find its own even then, for the evaluation's paired comparison. The grid: how many day columns, and each class block's column (from 0 at the
left), top and bottom in the picture's pixels, fill colour, whether its bottom fades out, and, for one of two classes
drawn side by side in its column, its `side` (`left` or `right`, P05 ticket 92), which the model is told. No label is in
it.

```json
{
  "image": "iVBORw0KGgo…",
  "grid": {
    "columns": 5,
    "blocks": [{ "column": 1, "top": 636, "bottom": 848, "colour": [80, 70, 190], "fades": false }]
  }
}
```

With the grid, the model is asked twice at the same time (`src/timetable-reading/grid-reading.ts`): for the layout,
the hour labels as printed and each listed block's day label and rough start and end (`GRID_INSTRUCTIONS`), and for the
text of each block, named by its column and place, with the start it read (`ID_TEXT_INSTRUCTIONS`). The code fits one
line from pixels to minutes through the layout's times, which a few misread times cannot move and which is refused when
the times' median distance from it is over 4 minutes; gives each column the day most of its blocks were read with (the
columns' days running on by one, so a hidden label is filled in); and takes every block's start and end from the pixels
on that line (`grid-mapping.ts`). A block whose text was read at a start more than 20 minutes from its placed start is
read again on its placed day and time. When the fit or the days do not hold, or no grid was sent, the model reads the whole
picture instead, hour axis included. Code checks the answer (`reading-checks.ts`): a name is the model's when it is
its printed lines joined or differs from them only in spaces, else its lines joined with spaces; a room loses a note
in brackets at its end, whole or cut at the block's edge (`11-215(무선랜제공)`, `36-106A(무선`), and must then match the
room pattern, whose last part may end in a letter (`36-106A`, P06 ticket 216); a 12-hour axis becomes 24-hour; a time off the hour labels is kept where its block is checked, never
among the layout's points: any time placed from the pixels, and on the whole picture one that is a single clock time
(0:00, from 13:00, or zero-padded on a 24-hour axis); times snap to five minutes; and blocks whose names are equal after
NFC and space normalisation are one class, each time with its own room. Two crossing times of one class are merged
when they are one meeting read twice, in no two rooms and not a left and right pair; otherwise the later one is left
out (P05 ticket 92). A block may have
up to 12 name lines, and a name past 100 characters is cut to 100 without its `…`, as the phone's reader cuts it (P05
ticket 90). Blocks whose names
are one or two characters apart (and of one colour) are read once more on their own before they are grouped
(`second-look.ts`). A fading block keeps the end where its colour is last seen only when the end the model read agrees
with it within 5 minutes, with the layout or when asked once more about that block alone; otherwise it is left out. What fails a check is left out and counted:

```json
{
  "kind": "read",
  "title": "연습3",
  "classes": [
    {
      "name": "대학영어 2: 말하기",
      "times": [
        { "weekday": "tuesday", "start": "11:00", "end": "12:15", "room": "8-408" },
        { "weekday": "thursday", "start": "11:00", "end": "12:15", "room": "8-408" }
      ]
    }
  ],
  "leftOut": [{ "weekday": "monday", "name": "논리설계", "start": "19:00", "end": null, "reason": "cut" }],
  "usedGrid": true
}
```

`usedGrid` says whether the blocks were placed on a grid. On the server's own grid, the blocks it found and did not
read are in `leftOut` as `start-uncertain` (cut at the top) or `too-narrow` (two side by side that cannot be read
apart); an app before P06 ticket 213 adds the ones it kept back itself, only when `usedGrid` is true. On the whole
picture's reading the model saw those blocks itself. `times` says where the server's time went, in milliseconds:
`findingMs` (decoding and finding the blocks, 0 when they were sent), `modelMs` and `checksMs`; the reading's log line
says the same.

or `{ "kind": "none" }` for a picture with no timetable. Refused with 400 for a body of another shape, 413 above the
limit, 422 `UNREADABLE_IMAGE` for bytes that are no picture the model takes, 429 once a User has asked
`TIMETABLE_READING_DAILY` times that day in Korea (a setting, 10 unless set), and 503 when the model fails or the server has no key by the
name `llm.key` gives; the app then says the timetable cannot be read now. The picture and the words read (names and rooms)
are neither stored nor logged, and the route's bodies are left off its request line (`BODILESS_ROUTES`). What is
logged is the left-out blocks' day, time and reason (P05 ticket 90): one WARN line for each, with its day, its start
and end, the reason and the numbers behind it ("name lines 14, at most 12"); a WARN for each call whose failure left
blocks out, with its cause and no message; and the count of classes and blocks left out, a WARN when any was. A
reading makes at most 7 model calls
(`MOST_MODEL_CALLS`: the layout and the text, at most 3 fading ends asked again, one re-read, one second look at
near-miss names) and the grid at most 80 blocks, as many as the checks read; `TIMETABLE_READING_TIMEOUT_MS` (24 000) is one deadline over all of
a reading's calls, under the phone's 25 s, and `TIMETABLE_READING_MAX_OUTPUT_TOKENS` (16 000) bounds each call. A
call that fails with 429 or 529, or that gets no HTTP status at all (a connection lost or refused before any answer,
which the provider's SDK reports as an `APICallError` with no status; P06 ticket 218), is sent once more after 1 s, by
the model's own `retriedOnce`, and only while the reading's deadline has not passed; the second failure fails the
call. The retry is part of the call, so it takes nothing of the 7. Any other status, and any answer the model gave,
even one that fails its schema, is never sent again; the reading's calls opt in with `DROPPED_CALL_RETRIED`, so the
Assistant's and the Judgement's calls are still retried on 429 or 529 alone. A
re-read or an end asked again that fails leaves its blocks out, counted; a second look that fails keeps the near-miss
names as first read. The experiment that chose this design is
`pnpm eval:timetable` (`eval/timetable-reading/`, results in `.scratch/iteration-2/P13-timetable-ocr/accuracy.md`).
The metric is `pnpm eval:timetable-metric`, which reads the frozen test set `eval/timetable-reading/test-2026-12/`
three times per picture as the server does and writes `eval/timetable-reading/results/<date>-<commit>.md`;
`RUN=<run> pnpm eval:timetable-metric:score` scores a run's saved answers again without the model. Its rules are P06
ticket 217's. Since ticket 218 a run also saves each call's HTTP requests, so its results count the calls the server
sent more than once.

## Tutorial

The 새내기 가이드 tells a new student about campus life, one Tutorial Quest at a time. A Tutorial Quest is not a
[Quest](#quests): it has no Holder, Board or Sub Quest, so it never shows on the Boards or in Free Time.

It is information only since P06 tickets 75 and 76: Users see it as 새내기 가이드, and the app starts, completes and
stops nothing. Before, it was the 새내기 튜토리얼, with a completion for each quest. The code name (`tutorial`), the
routes, the tables and the stored rows stay, so an app from before keeps working: the **State** below, every `POST`, and
each quest's `condition`, `completion`, `completionMessage` and `status` are for such an app, and the new one reads only
the rest of `GET /tutorial`. A guide's step may still hold `pinText` (an emoji on its pin); the content has none.

**Content.** `content/tutorial.yaml` holds the quests: each one's `key`, `order`, `title`, `brief` (the quest's line),
`body` (the sheet's paragraphs), `condition` (완료 조건), `completion` (`{ kind: button }`, or
`{ kind: kwanjeongCheck, skipLabel }` for the quest the phone checks against the User's library bookings),
`completionMessage`, `places` (a Place of the seed by its number, with `floor` and `label` when they help, or a
`point` with its `label`), `links` (`label` and `url`), `category` (the key of its Tutorial Category), an optional
`ask` (the words 어시스턴트에게 예약 부탁하기 sends) and `facts` (what the Assistant answers from, each with its `source`
and the day it was `checked`). A top-level `categories` list gives each Tutorial Category's `key` and `label`, in the
order the app shows them; every quest names one of them, every category holds a quest, and a category's quests come
one after another in `order`. The server reads and checks it once when it starts, in
`src/tutorial/tutorial-content.ts`, and a file that does not match stops the start with the reason. Adding a quest is
an entry in the file. `test/tutorial-content.unit.test.ts` checks that each Place number is in the seed.

**Icons and guides.** A quest may name its `icon` (one of `TUTORIAL_ICONS` in `src/tutorial/tutorial-guide.ts`, which
the app draws) and its `guide`, the Tutorial Guide the app shows on the map in place of the sheet (P15 ticket 53):
`steps`, or `kinds` to choose first (학생증's 일반 and 금융), each step with its `tab`, `title`, `place` (a Place of the
seed by its number, or a `point`), `name` and `sub`, and its optional `about`, `rows` (an online step's presses, a
`url` on a row that opens a site), `chips` (`icon` and `words`), `link`, `actions` (`route` for 길찾기, `link` with its
`url`, `ask` with the words sent to the Assistant) and `spots` (several places of one step). `together: true` makes
the steps places side by side, any of which is enough; `withoutUser: true` fits the map without the User.
GET /tutorial serves both as the file holds them, without the `ask` buttons while `LIBRARY_BOOKING_ENABLED` is off;
the Assistant's `getTutorial` reads neither.

**The P6 suite's copy.** The P6 eval suite reads its own copy of the content, `eval/p6/tutorial.yaml`, frozen with C0
(`WORLD_TUTORIAL_FILES` in `eval/cases.ts`); every other world reads `content/tutorial.yaml`. So adding a quest here does
not change the frozen suite, and a new quest ships with at least two P6 cases: one asking a fact in its content, and one
asking something the content lacks, answered with the quest's link or 확인되지 않아요. The copy is updated, together
with any label tied to the number of quests (such as `p6-tutorial-progress`), only when the suite moves to a new version
(C1). That change is entered with `revises:` and `reason:`, and the new version gets its own run.

**State.** `tutorial_progress` holds one row for each User who has one, with four times, and
`tutorial_quest_progress` one row for each quest the User started, with when it was completed and how (`button`, or
`checked`, `forced` or `skipped` for the 관정 quest). A row of a key no longer in the file is ignored. Each time is set
or cleared only by these rules, and the state is read from which of them are set, never by comparing them:

- `enabledAt`: the tutorial is on. `enable` sets it. For a User eligible by default, admitted this year in Korea or
  later, or with 소속 `exchange`, `GET /tutorial` sets it the first time it finds neither `enabledAt` nor `stoppedAt`,
  so a later change of the admission year does not turn it off.
- `stoppedAt`: `stop` sets it, and `enable` clears it.
- `finishedAt`: set by the completion that leaves no quest of the file uncompleted. Quests added to the file later
  leave it set; `enable` clears it, and the new quests then show as not started.
- `rowHiddenAt`: `hide-row` sets it.

The state is the first that holds: `finished`, `stopped`, `off` (no `enabledAt`), `active` (a quest of the file is
started) and `available`.

The routes name no User, so they never reach another User's progress. Each is safe to repeat, takes no
`Idempotency-Key` and answers 200 with what `GET /tutorial` would answer:

- `GET /tutorial` answers `{ state, categories, quests }`, each quest as the file holds it, without its `facts`, with
  its `status`: `notStarted`, `started` or `completed`. The 관정 quest is served as the file holds it,
  `kwanjeongCheck`, only while `LIBRARY_BOOKING_ENABLED` and `TUTORIAL_KWANJEONG_CHECK` are both on; otherwise it is
  served, and completed, as a `button` quest. With `LIBRARY_BOOKING_ENABLED` off it also links to the official site,
  and no quest has `ask`.
- `POST /tutorial/enable` (진행하기), `POST /tutorial/stop` (튜토리얼 그만하기, 끄기) and `POST /tutorial/hide-row` (the ✕
  of the 내 정보 row) set the times above. The quests' progress stays.
- `POST /tutorial/quests/:key/start` starts a quest.
- `POST /tutorial/quests/:key/complete` with `{ "by": "button" }` completes a quest served as `button`, and with
  `checked`, `forced` or `skipped` one served as `kwanjeongCheck`. The phone does the check, so the server records how and does not
  verify it. A quest completed once keeps how.

The refusals: a key the file does not hold gets 404 with `code` `TUTORIAL_QUEST_NOT_FOUND`, and a `by` the quest's
kind does not accept gets 400 with `COMPLETION_NOT_ACCEPTED`.

## Group study room requests

A 관정 group study room is booked with companions through a room request (`src/library/`). The routes are the app's,
never the Assistant's tools, and the phone alone talks to the library: the server never sees a library reply. The one
fact of the library it is told is the room a booking got, which the booker's phone reports with it.

- `POST /library/room-requests` with `{ key, friendIds }` or `{ key, questId }`, and `useDesc` when the card chose it,
  takes an `Idempotency-Key`. `input`, optional, is the study input of the study answer the request is sent from (P10),
  checked as `POST /assistant/answers` checks a `study` input, and kept in `room_requests.study_input` (a nullable
  `jsonb` column, added by the migration `20261127000000_add_room_request_study_input` with no default and no backfill)
  to rebuild that answer; a request from the chat's book card has none, and is made the same either way. The key is a
  book card's, and its conditions are checked again with the Assistant's `checkBooking`: the catalogue, the window, the
  hours, the capacity and at most 8 people (so never G201). More than 8 is a 400 with the party's reason, as is a
  `friendIds` entry that is not the User's Friend. With `friendIds` it makes a **booking party**: the Closed Quest "관정
  {space} 예약" the User leads, with one Sub Quest at Place 62-1 for the booking's time and a `QuestInvitation` for each
  Friend. With `questId` (a Quest the User holds) it makes no Quest and asks its other Holders. Each companion gets a
  `room_consents` row. A key that ends in `:wait`, the card of `proposeStudyRoom` for a day after the booking window,
  **waits for the window**: a date after it is kept, up to 14 days from today, and every other check stays. The request
  gathers its invitations and consents as any other, and the requester gets `room-window` for 09:00 in Korea on the day
  the window opens for its date (`windowOpening` in `window-opening.ts`: the date minus the space's `bookingAheadDays`).
- `GET /library/room-requests` answers `{ asks, notices }`: the gathering requests that ask the User and the User is
  not out of, for the consent dialog, and the one-time notices, which `POST /library/room-notices/:id/seen` deletes.
- `GET /library/room-requests/:id` is what the booker's card polls. `status` is `gathering`, `ready`, `booked`,
  `cancelled`, `dissolved` (with `reason`) or `expired`. It is `ready` when every companion who is not out consented
  and holds the Quest, and the booker with those companions are at least the room's minimum (`capacity.min` in the
  catalogue) and at most its maximum; a `ready` request that falls below the minimum gathers again. `companions` is
  `[{ userId, name, state }]` with `state` one of `asked`, `consented`, `declined` (out by an answer or a change) and
  `unanswered` (out at the deadline), and `moreNeeded` is how many more people the minimum needs, 0 when it is met
  and once the request is not `gathering` or `ready`. `consents` lists the same people with `consented`, `false` once
  out.
- `POST …/:id/consent` accepts the booking party's invitation as any invitation is accepted, then consents, for this
  request only. It needs the User's 학번 in 내 정보 (409 `STUDENT_NUMBER_MISSING`). `POST …/:id/decline` is 거절, and
  철회 after consenting: the User goes out of the request. A User who is out answers neither (404).
- `POST …/:id/companions` with `{ friendId }` asks one more Friend, takes an `Idempotency-Key`, and answers the request
  as `GET …/:id` does (201). It is the requester's only (else 403), only while `gathering` (else 409
  `ROOM_REQUEST_STATUS`), and only for a request made with `friendIds` (else 409 `ROOM_REQUEST_OF_QUEST`: a Holder who
  joins the Quest is asked). A User who is not the requester's Friend, a companion already asked and not out, and more
  people than the room or a party holds are a 400 `ROOM_REQUEST_REFUSED` in the words of the request's making. The
  Friend gets a `room_consents` row, or theirs is asked again when they went out before, and an invitation into the
  booking party, whose capacity is raised to the people when they no longer fit.
- `GET …/:id/answer` answers the study answer of the request, an `AnswerReply` (POST /assistant/answers), only to the
  requester (else 403), after the expiries and deadlines as `GET …/:id`. Its one plan, 관정관, is locked at the request's
  room kind, date, start and minutes: `rooms` holds that kind alone, `chosen.roomSpaceId` names it, and no other time is
  offered. Its people are the requester and the companions still in, or, once booked, the booking party's other
  Holders, Friends or not. It is rebuilt from the kept `input` (its `what`, `window`, chosen seat and each person's
  constraints) or, without one, from the request alone. Each person stays for their free part of the booking, or the
  whole of it when their day leaves them out. `study.group.request` is
  `{ id, status, consented, asked, waiting, moreNeeded }`: `consented` and `asked` count the companions still in (once
  booked, the booking's companions; once ended, 0), `waiting` names those still to answer, and `moreNeeded` is as
  `GET …/:id` gives it.
- `GET …/:id/companions` answers `[{ userId, registeredName, studentNumber }]` with `Cache-Control: no-store`, only to
  the requester (else 403) and only while `ready` (else 409), for the current Holders who consented, read when the
  reply is built. It is the only reply with a 학번 or a registered name.
- `POST …/:id/result` with `{ ok, failedUserId?, room? }`: `ok` books it, a `failedUserId` sends it back to
  `gathering` for that companion, who is asked to check their 내 정보, and neither leaves it `ready`. `room`, with `ok`
  only (else 400), is the room the library booked as it names it (`"G412"`, 1–40 characters, trimmed), kept as
  `booked_room`: `GET …/:id` gives it to the requester as `bookedRoom`, and the Quest replies give it to the Holders of
  the request's Quest. A repeat of `ok` with a `room` sets it, and the booked time is the request's own. The
  companions' notice then names it, "… 예약을 마쳤어요 · G412", the room cut to 12 characters with "…" past that.
- `POST …/:id/cancelled`, with no body, is the requester's only while `booked`, and safe to repeat. A booking party
  made for the request is deleted with its Sub Quest, so it no longer blocks its members' Free Time.

**A companion out.** A decline, a withdrawal after consenting, leaving the Quest or being removed from it, a declined
or cancelled invitation, and an ended friendship between the requester and a companion each take that companion out
of the request, which stays for the others. The companion keeps their `room_consents` row with `consented` false:
`answeredAt` set for an answer or a change, and null for one who did not answer by the deadline. Out of a booking
party they are no longer invited or a Holder, with the signals those changes send; an existing Quest keeps them. The
requester gets the Notification `room-declined`.

**The deadline.** For a `gathering` request whose start is on a later day in Korea than the day it was made, a
companion still asked at 20:00 in Korea on the day before the start is out, as `unanswered`. A request made at or after
that moment has none. The day it was made is its `createdAt`, by the Quests' `CLOCK`. The deadline is applied when any
room request is read, before the read.

**Keeping a request true to its Quest.** `RoomRequestSync` settles each gathering or ready request after a change to
its Quest is stored, and takes out the companions the change concerns. The request is dissolved when the requester
leaves the Quest, the Quest is deleted, or no companion is left who is not out. A Holder who joins later is asked too,
sending the request back to `gathering`, and people the room no longer holds dissolve it with the reason. A dissolved
request's booking party is deleted, an existing Quest never, and everyone it asked gets the notice
"파티 구성원이 제안을 거절했습니다". A request still not booked at its start is `expired` when any room request is read
next, and its booking party goes. Consents are deleted at `booked` and at every final status. Every change sends
`room-requests-changed` to the Users it concerns.

**Notifications.** The requester gets `room-declined` for each companion who goes out while the request stays, and
`room-agreed` when the request becomes `ready`. A request that waits for the window keeps `room-window` for its
requester when it is made; ending before the window opens (booked, dissolved, cancelled or expired) forgets it. When the booking is reported made, every Holder but a companion out of
the request gets `room-ending` for the room's end minus 10 minutes; `cancelled` forgets it for every Holder. Each is
kept once the change is stored, with the time of the Quests' `CLOCK` unless said, without the answer waiting for it; a
failure is logged as a warning. The room in their words is `관정 {floor}층 {name}`, the catalogue's name without
"그룹스터디룸 " before it and the rooms in brackets after it: "관정 4층 6인실".

## A seat's stay

A seat the phone booked on the library's site becomes a Quest held by the User alone (`src/library/seat-stays.*`),
which is no 파티. `POST /library/seat-stays` with `{ spaceId, date, start, minutes }` takes an `Idempotency-Key` and
answers `{ quest, leaveAt }` (201): the Closed Quest "관정 {floor}층 {space}", taken alone (`takenAlone`) with capacity
1, and one Sub Quest at Place 62-1 for the booking's time, as the User reads it, and when the User is told to leave. The seat and the booking
number stay on the phone. A space that is
not a seat is a 400 `NOT_A_SEAT`. The leave-by is the Quest's `leave-by` Notification for the first item of the
User's day that starts during the stay at a Place other than 관정관, at its start minus the walk from 관정관, whatever
the walk (`seatLeaveBy`); none when that time has passed or comes before the stay. `leaveAt` is null when none is
kept, and a leave-by that fails to be kept never fails the stay. The Quest is marked `seatStay`: the User's day as the
planners read it (`heldSubQuests`, for `UserDayService.itemsOn`) leaves it out, so a seat is no busy time for the User
or a Friend planning with them. The phone ends it with `DELETE /quests/:id` when it cancels or returns the seat, and a
seat it never reports ends at its booked end. The Assistant's `proposeLibraryReturn` reads it: a stay not yet started
is a booking to cancel, not a seat to return.

## Assistant

The Assistant ("SNU Now AI") is the chat that the main screen's input bar opens (P07). It runs in this server and calls
its model with the Vercel AI SDK
([ADR 0005](../docs/adr/0005-assistant-in-the-main-server-without-an-agent-framework.md)), through OpenRouter or the
Anthropic API as the AI's key says
([ADR 0013](../docs/adr/0013-the-ai-calls-claude-through-the-anthropic-api-or-openrouter.md)).

- `POST /assistant/messages` with a User's access token and the conversation so far, the User's new message last:

  ```json
  {
    "messages": [
      { "role": "user", "text": "점메추" },
      { "role": "assistant", "text": "어떤 게 당기세요? 한식, 일식, 양식 …" },
      { "role": "user", "text": "한식" }
    ]
  }
  ```

  answers `200 { "text": "…", "mapButtons": ["shuttle"], "cards": [{ "kind": "globalEvent", "globalEvent": { … } }] }`,
  the Assistant's reply whole, not streamed. `mapButtons` are the buttons under the reply that show a layer of the map,
  `dining` or `shuttle`, each once. `cards` are the cards it showed, in order, each filled from the database in the
  shape of the list the app draws it from: a `globalEvent` as `GET /global-events` serves it, and a `quest`
  (`{ "kind": "quest", "quest": { … } }`) as `GET /quests/recruiting` serves it to the User. Both are always there,
  `[]` when there are none. `proposal` is the Proposal the reply made, or `null`: a Quest the Assistant filled in,
  which does not exist until the User makes it from its card,
  `{ "title", "description", "joinPolicy": "open" | "approval" | "closed", "board", "capacity", "startsAt",`
  `"place", "globalEvent", "invitees" }` with `startsAt` in Korea time, `board` null for a Closed Quest, `place` as
  `{ "id", "name" }` or null, `globalEvent` whole as `GET /global-events` serves it or null, and `invitees`, the Friends
  to invite, as `[{ "id", "name" }]`, never where they are (`src/assistant/proposal.ts`). A candidate of
  `findFreeTimeEvents` has its 이동 시간 fields beside the `quest` or the `globalEvent`, each only when it applies:
  `travel` (`{ "mode": "walk" | "shuttle", "minutes" }`), then either `next` (`{ "minutes", "isClass" }`) or `leaveBy`
  (`"HH:MM"`) with `endUnknown`. Older apps ignore them. A `restaurant` card (`{ "kind": "restaurant", "restaurant": { … } }`)
  holds `key`, `name`, `placeNumber`, `date`, `meal`, `eatingMinutes`, `lines` (those that are not notes, as `GET /menus`
  serves them), `people` (`[{ "name", "mode", "minutes", "longest" }]`, with `나` for the User and `mode` and `minutes`
  null when the way is unknown) and its `proposal`, the meal Quest the server filled in for the card's 파티 만들기. An APK
  from before P4 refuses a reply with such a card as its ordinary failure. The app sends a card back only
  as its reference, `{ "kind", "id" }`, the last Proposal with its values and its `globalEvent` as `{ "id", "title" }`,
  and never the map buttons. Nothing of a conversation is stored: the app keeps it. A `library` card
  (`{ "kind": "library", "library": { … } }`, `src/assistant/library/library-card.ts`) holds `key`, `action`
  (`book | cancel | return | seats | myBookings`), `space` (or null) with `id`, `name`, `floor`, `placeNumber` (`62-1`),
  `unit` (`seat | room`), `roomNo`, `sectorNo`, `seatNos`, `mapImage` (`{ "width", "height" }` or null), `hours`
  (`{ "open", "close" }`), `minMinutes`, `maxMinutes` and `stepMinutes`, then `date`, `start`, `minutes`, `seat`,
  `useDesc`, `useDescOptions` (when the card asks for the 사용용도), `pledge` (the 서약서 text or null), `companions`
  (`[{ "friendId", "name" }]`), `questId`, `notes`, `until` (the end of a myBookings period) and `target`
  (`{ "date"?, "spaceId"?, "start"? }` for cancel and return), every field always there and null when it does not
  apply. Two keys are the exception, there only on a `book` card for a seat, or a room other than a group study room,
  whose start the server filled from when the User arrives at 관정관:
  - `arrival` (`{ "at", "walkMinutes", "from" }`) holds when the User reaches 관정관 (HH:MM), their walk in minutes, and
    the label of the Place they set out from, such as `24동`. When the arrival is before the space opens, the card's
    `start` is the opening. `arrival` is left out when where the User sets out from is not known, the seat then being
    filled from now.
  - `leaveBy` (HH:MM, or null) holds when to leave 관정관 for the first item that starts before the booking ends.

  An older app ignores both. A card holds nothing live: the phone fills it from the library. It is attached only when
  the request carries `"clientCapabilities": ["library"]` beside `messages`.

  Beside `messages` the app may send `context`, what it knew as the User asked, each part null or left out when it does
  not know it: `location` (`{ "latitude", "longitude" }`, where the User is), `viewport` (`{ "south", "west", "north",`
  `"east" }`, the visible map area), `tapped` (`{ "kind": "place", "placeId" }` or `{ "kind": "friend", "userId" }`),
  `conditions` (the `PlanInput` of the answer on screen), `planId` (the plan on screen), `planIds` (below),
  `mentions` (below), and `card` (`{ "kind": "guide", "key" }`, the 새내기 가이드 item whose card the question was asked
  from, which the model reads as `[Card: guide <key>]` after the message, P05 ticket 119). Every tool is given it, and `planMeal` reads its `location`.

  `planIds` (at most 30) lists the plans of the meal answer on screen in its order, which the app numbers from 1. The
  model reads them as `numbered` in the line `[Plan on screen: …]`, and `choosePlan` chooses one of them by its number
  or its Restaurant ("2번으로 할게", "두레미담으로"). A reply that chose one carries `select` (`{ "planId" }`). Beside no
  answer of its own, the app keeps the answer on screen, its list and its numbers, and shows that plan. Beside a new
  answer that holds it, such as after a dish picked from the menus or a Friend added with the choice, the app opens the
  new answer at it. An app that ignores `select` shows the reply's words. A number past the list is asked about again,
  a Restaurant not in the list is planned as a change of place, and without `planIds` the model plans with `planMeal`
  as before. The request schema refuses unknown fields, so a main server before `planIds` would answer 400 to a request
  that carries them. Every meal answer therefore says `choosable: true`, and the app sends `planIds` only over an
  answer that says it, never to an older main server.

  An app that sends `"clientCapabilities": ["study-plan"]` will get "공부할 자리 있어?" answered on the map, the meal
  answer's way (P10), and one that sends `study-group` the study answer together, a 관정 group study room at
  everyone's free time (P10 ticket 07). Each works without the other.
  - Its input is a `PlanInput` of kind `study`:
    - `date`;
    - `what`: quiet, group, pc or any;
    - `people`: the asker, and the Friends the time card's "+ 같이" adds, 1 to 8;
    - `together`: studying together, the group study room answer even with the asker alone;
    - `window`;
    - `area` for 근처;
    - `minutes`: together, the length asked;
    - `chosen`: the seat space or room kind the User chose, kept across adding and removing Friends.
  - Each of its Plans carries `study` (`dto/study-plan.dto.ts`).
    - Alone, `study` holds the building's spaces that fit, with their hours and whether each is open or not known,
      관정관's seat to book, and `liveSeats`.
    - Together (`together`, or Friends in `people`), the one plan is 관정관's, and `study.group` holds:
      - the 관정 group study room kind, and every kind, 2층 first, with whether it fits the head count ("6명부터",
        "6명까지");
      - for the room kind and each listed kind, `space`: its library space as the library cards carry it (`roomNo`,
        `sectorNo`, the kind's room numbers in `seatNos`, its hours and durations), which the phone reads the kind's free
        rooms from (a sector may hold several kinds);
      - how many more people are needed, 3 for the asker alone;
      - the book key that "동의 요청 보내기" posts to `POST /library/room-requests`, null while more are needed;
      - 사용 용도, when the window opens, and the sent request's state, set only in the answer that
        `GET /library/room-requests/:id/answer` rebuilds (Group study room requests).
  - The request's context and `POST /assistant/answers` take a `study` input. The recalculation answers one alone
    again (`lookup/study-plan*.ts`, P10 ticket 03) for an app that says `study-plan`, and one together
    (`lookup/study-group*.ts`, ticket 07) for an app that says `study-group`; otherwise 422. A day together may be up
    to 14 days ahead, past the booking window.
    - One plan per building holding a space of the kind asked that the User may use, within `area` when it is set.
    - The User is ready at `window.from`, at 09:00 of another day asked without a time, or now. Where they are counts
      only when they set out now.
    - Each space's state at the arrival comes from its hours as data (`openAt`). The buildings known open come first,
      then those whose hours are not known, which say so. Each group is ranked by the longest stay before the next item or
      `window.until`, a stay of three hours or more counting as long enough, then by the shorter walk.
    - A stay ends at the next item, at `window.until`, or at the space's closing. With none of them known, or a space
      open around the clock, it is three hours.
    - A building whose fitting spaces are all open only to others is `dropped` ("경영대학 학생만 쓸 수 있어요"). One
      closed then is in `closed` ("09:00에 열어요", "오늘 23:00에 닫았어요").
    - With no plan, `noPlan` says why: nothing of the kind in the area, all of it open only to others, no time before
      the next item, or all of it closed, with the building that opens first.
    - Alone, each plan's time card lists the asker's Friends in `band.others`, with their busy time and walk, for
      "+ 같이".
  - Together, the answer is proposeStudyRoom's pick, read from the input:
    - The people are checked as a meal's are: the asker first, only their Friends, no one twice, constraints the
      asker's, known Places (400). `notBefore` and `leaveBy` bound a person's day; `from` is where they set out from.
    - `pickStudyTime` picks over everyone's items, the room kind's hours within `window`, in its steps, with the walks
      to and from Place 62-1, for `minutes`, else `window`'s span, else 180 minutes. `arrivalsOf` gives each person's
      arrival, which `parts`, the lines and `basis` say.
    - The room kind is `studyRoomFor`'s, the smallest that books for fewer than 4, or `chosen.roomSpaceId` while it
      fits. The key is checked by `checkBooking` and ends in `:wait` past the booking window, with `opens`.
    - `band.lanes` holds everyone's busy time and `band.others` the asker's other Friends.
    - `noPlan` is `no-shared-time` when no start keeps everyone for 30 minutes, and `no-fit` with today's refusal for
      more than 8 people, a length the room does not take, or a day it cannot be booked or waited for.
  - The chat's tools are `planStudy` (P10 ticket 04) and `planStudyGroup` (ticket 07), below. An app with neither
    capability gets nothing new.

  A reply carries `clears: true` when the User asked for another plan, or something else, and nothing could be drawn
  for it: `planMeal` for a day past or more than a week ahead, for breakfast, or for a meal over for today;
  `planMeet`, `planEvents`, `planNewQuest` and `findMenu` for a day out of reach; and `refuse` for a request plainly
  not about the plan on screen (off-campus, general-work, who-looked, past-location, others-sharing,
  not-watched-friend, not-watched-shuttle). The app then takes the answer on screen off the map, with
  its time card and button, so that the words are not read over a plan they are not about (P05 ticket 55). A reply of
  words alone without it, such as one about the plan on screen ("왜 302동은 없어?"), or a refusal of words that are
  vague or cannot be read (a typo, half a sentence), keeps the answer as before, and so
  does an app that ignores it. It is left out of a reply that draws something of its own.

  An app that sends `"clientCapabilities": ["answers"]` gets every answer of a message that asked for several ("점심이랑
  저녁 짜줘"), one per request (P05 ticket 73, `src/assistant/presented.ts`):
  - `answers`: the answers the reply draws or changes, in the order first drawn, `[]` when it draws none. Each carries
    `key`, the server's name for its request: its kind and day, a meal's meal, a study plan alone or together, the
    Quests of one Global Event. The key is opaque: the app compares keys and never builds one. An answer replaces the
    one of the same key on screen and is added otherwise, and an answer on screen the reply does not name stays.
  - `withdrawn`: the keys of the answers that leave. They come from a request that ended with none, on any of the
    paths `clears` lists above (P05 ticket 79, `src/assistant/taken-off.ts`):
    - the request's own key, for a meal over for today or one the User was only invited to;
    - the keys of the answers on screen it stood for, by `takenOff`: the same request on another day or with other
      conditions (the same kind, the same meal, the same alone or together). Answers of other requests stay, so
      dinner over for today keeps tomorrow's lunch;
    - every answer on screen, for a refusal plainly not about them.

    The keys on screen are those of `context.steps`, or, with no steps, the key of the answer open (`conditions`). The
    app takes those answers off. It is left out when there is none.

  - `select.key`: the request whose answer holds the plan chosen in words, when one of `answers` does.
  - `clears` only when nothing stays on screen. That is when every step on screen is among `withdrawn` (a booking
    step never is), or, with no steps, the answer open is; a refusal plainly not about the plans always clears. While
    another answer or a booking stays, it is left out, and the app takes off only the keys `withdrawn` names.
  - `POST /assistant/answers` from it answers with `key` too. A changed condition may make the answer another request
    (a Friend added makes a study place one together, the bar's other meal makes lunch dinner), and the app keeps the
    answer under that key from then on.
  - The request's context may carry `answers`: the `input` of every answer on screen, in the order of their steps.
    `conditions` stays the one the User has open, and the model reads each of the others as
    `[Another step on screen: …]`.

  `answer` still means, for every app, the answer a tool put there last, which a Lookup after it takes away. An app
  without `answers` gets none of the above, and its reply is as before. Two requests of one kind and day share a key,
  and the second replaces the first: two meets, two new 파티, two study requests both alone or both together.

  For such an app a reply's `steps` are the conversation's (P05 ticket 74, `src/assistant/steps/all-steps.ts`):
  - The request's context may carry `steps`: the reply's `steps` on screen, whole and in order, at most 32. An answer's
    step without a key is left out, and a step sent twice counts once. `context.answers` comes in the order of the
    answer steps, and the server pairs them by that order, so an answer keeps the key it has on screen.
  - The reply's `steps` are the steps on screen, with this message's answers in place of those of the same request,
    its bookings in place of one of the same unit that day, and its new steps among them by time. They come whenever
    there are two or more. An answer's step is `shows: { kind: 'answer', key }`. Titles and labels are at most 200
    characters, reasons 500.
  - A step that can move (a meal, a meet, a study place) sets out from the place of the step before it, not before it
    ends: the asker's `from` and `notBefore` constraints with `source: 'step'`, which the server sets again whenever
    that step changes, while a start the User named (`asker`) holds. It sets out from no step when a Class or Quest of
    the asker's lies between them. A step whose conditions change is planned again and comes back in `answers` by its
    key; one that cannot be is `not-done` ("앞 일정이 바뀌었는데 다시 짜지 못했어요").
  - A step at a fixed time (the events of a day, Quests, a new 파티) never moves. One that starts before a step done
    before it ends is `not-done` ("앞 일정이 HH:MM에 끝나 제때 갈 수 없어요").
  - A step that can move right before a step at a fixed time on its day ends in time to walk there (P05 ticket 93):
    the asker's `leaveBy` constraint with that step's start, its Place (`placeId`, new and optional) and `source:
'step'`, set again whenever the steps change (`steps/step-ahead.ts`). A planner of a step reads it as an item of
    the asker's day at that Place from its start to the end of the day, as a Class, so it bounds only a start of that
    step's own: it is kept out of planMeet's constraints (`meetConstraintsOf`, `withoutChain`), a step under way or
    with no plan is left as it is, and the constraint goes when its fixed step goes. When no plan fits before it, the moving
    step is `not-done` with its planner's reason and the fixed step stays done; the reply's added sentence says "뒤
    일정에 맞춰" ("앞뒤" when fitted to both). A leave-by the User said stays beside it. The main server goes first;
    an app sends the constraint back as it came.

  For every app that draws answers, the steps hold one step per booking request: a refusal leaves once a seat or room of
  the same unit that day is booked, and of two refusals of one space the last stands. A meal follows a step that
  starts before an hour-long meal could come first in its window. A step without a plan comes after those with one.
  When the server plans a meal again from the step before it and the plan is not the one the model worded, the
  model's words stay and one sentence is added for that step ("앞 일정에 맞춰 13:05 학생회관식당에서 점심으로
  바꿨어요.").

  `mentions` (`[{ "userId", "name" }]`, at most 20) lists the Friends the User picked with "@" in the new message. It is
  left out when there is none. Before the run, an id that is not among the asker's Friends is dropped, each Friend
  counts once, and the Friend's own name replaces the one sent (`src/assistant/mentions.ts`). The run's tools take the
  ids left as found, as if `resolveFriend` had answered each alone. `resolveFriend` answers a mentioned Friend over
  another of the same name. In every chat, the model reads a line `[Mentioned with @: friend <userId> <name>, …]` after
  the message. A mention notifies nobody and changes nothing of the Friend. The request schema refuses unknown fields,
  so a main server before `mentions` answers 400 to a request that carries it: deploy the main server before or with
  the app that sends it. For an app that draws answers, the model reads the User's new message followed by a
  line `[Plan on screen: {"plan", "date", "meal", "friendIds", "from", "until", "placeId"}]` when `conditions` is sent
  (`friendIds` being the people after the asker), and a line `[Tapped: friend <userId>]` or `[Tapped: place <placeId>]`
  when `tapped` is (`context-lines.ts`). `planMeal` takes the conditions back with a change: beside `date`, `meal`, and
  `friendIds` it takes `from` and `until` (`HH:MM`, the start and the end the User fixed, `from` before `until`) and
  `placeId` (the Place to eat at), keeps each person's constraints of the conditions on screen while the date and meal
  stay the same, and accepts a Friend or a Place a resolver returned in this message, one of the conditions on screen
  other than the asker, or the one tapped. An app that sends `"clientCapabilities": ["answer"]` draws an answer on the
  map. The reply always carries `answer`, `null` when there is none: the plans of a meal, each with its place, times,
  each person's part (`parts`), the Sub Quests of the Quest it becomes (`subQuests`), map scene, and time band; the
  condition chips; the dropped places; and the `input` to send back changed to recalculate. It also always carries
  `lookup`, `null` when there is none: an answer drawn on the map that has no Plan (`kind` `way`), with its condition
  chips, at most two lines, basis, map scene, time band or `null`, and the card's actions (`guide`, `remind`, `meet`).
  A `guide` is 길찾기 along the way the answer measured (P06-173, `guideOf` in `src/assistant/lookup/shuttle-lookup.ts`):
  `to`, the place (`placeId`, `label`, `latitude`, `longitude`); `from`, only when the way was measured from somewhere
  other than where the User is, such as `{ "label": "정문" }` off campus or the last item's building, and never when
  that start is the Place itself; and `ride`, only when
  the way takes the shuttle, `{ "board", "alight" }`, the stops it is taken at and left at. The app walks from `from`, or
  from the User's position, to `ride.board`, rides the shuttle's loop to `ride.alight`, and walks on to `to`; without
  `ride`, it walks to `to`. A guide without a measured way, such as a menu's, the 새내기 가이드's, or a building card's when no start is known, has
  `to` alone, and the app walks from the User's position.
  A Lookup that only tells a fact, a Restaurant's hours or menu, carries `fact: true`: the app shows no main button in
  the dock, while its actions keep the way for the Restaurant's own card. Every other Lookup leaves it out.
  A tool that draws a Plan clears the Lookup, and one that draws a Lookup clears the answer. The full shape of each is
  in `src/assistant/dto/answer.dto.ts`. An app that also sends `meet` is offered `planMeet` ("민수랑 만나고 싶어"),
  whose answer is a meet's (`kind` `meet`, below); one that does not keeps the prompt and the tools it had. For such an
  app a 파티 or 약속 only with Friends the User names is a meeting planned by `planMeet`, its place as `placeId` and a
  start they fixed as `at`. With `at`, the model is told `asked`: whether the first plan starts then, and when it does
  not, who of the plan is busy then and until when (a Friend by name only, the asker by their own Class or Quest too);
  the first plan is the nearest time everyone can be there. A busy
  stretch of a Plan's time band carries a `label`: `302동 수업` for a Class with a Place, `수업` without one, `파티`
  for a Sub Quest of a Quest with other Holders, and `일정` for one alone (P01 ticket 52). A meal's or a meet's Plan band also carries `others`, for picking people in the app's time card: one
  entry for each Friend of the asker who is not in the conditions, in the order of the asker's Friends. Each has `busy`,
  the Friend's busy stretches cut to the band's range and labelled as the lanes' are, at every location level, and
  `walkMinutes`, the walk to the Plan's place from where the Friend sets out for it. That is found by the planner's rule
  for a picked person (`originOf`), on the Friend's Free Time that holds the Plan's span, or for a Friend busy at its
  start, the stretch they come free in: the Place of the item before it while that item keeps them until then, else
  the Place the Friend view puts them in, else that of an item that ended at most 15 minutes before now. When it is an
  item's Place, `after` says that item as a busy stretch's label (`83동 수업`, `수업`, `파티`, `일정`), never its name; it
  reveals no more than a picked person's lane and the words of where they set out from. `walkMinutes` is `null` when
  neither is known, or when the walking table has no row for that Place. An app that does not know `others` or
  `after` ignores them (`src/assistant/gathering/other-friends.ts`).
  An answer of a meal, a meet, a study alone, a study together or a new party with no plan keeps its time card: its
  `noPlan.band` has the shape of a Plan's band, everyone's lanes and the asker's other Friends over the window asked.
  A new party's band, with a plan or without, gives the other Friends with their busy stretches and the item they set
  out after, and `walkMinutes: null`, as its answer has no walking table; the app then takes its own guess of the walk
  (P05 ticket 99). That is the meal's window narrowed by the window the User set, the day's 09:00–22:00 narrowed
  the same way for a meet, the group study rooms' hours on the date asked for a study together, and the time asked for
  a new party. A study alone's runs from when the User is ready to the end they set, else their next item, else three
  hours on, and its range reaches over that next item (P05 ticket 67). `startAt` is now, rounded up to the minute, once
  the window has begun. A meal's band also lists its skipped Classes, and `others` have `walkMinutes` `null` but for a
  study together's, whose walk is to 관정관. An app that does not know `band` ignores it
  (`src/assistant/gathering/no-plan-band.ts`).
  A message that asks for two or more things ("16시에 관정 갔다가 19시쯤 저녁, 7층 예약하고 스케줄 짜줘")
  gets `steps` too, left out otherwise: each request in time order, a book card, a booking a library tool refused, or
  the answer, with its `kind`, `title`, `place`, `from`, `startAt`, `endAt`, `status` (`shown` or `not-done`),
  `reason`, and what `shows` it (the card's key or the answer). For every app, a meal sets out from the step before it
  among the message's bookings and answers, such as 관정 when a booking ends or a study place when the stay ends, unless
  the User named its start (`planMeal`'s `startPlaceId`) or an item of their day lies between; for an app before
  `answers` the chain is the asker's own (`source: 'asker'`, P05 ticket 78). `planMeal` plans from the steps shown
  before it, and the run plans the meal again when the model planned it first (`src/assistant/steps/all-steps.ts`,
  `src/assistant/steps/plan-steps.ts`).

  - **Shape.** A message is the User's, `{ "role": "user", "text": "…" }`, or the Assistant's,
    `{ "role": "assistant", "text": "…", "cards": [{ "kind": "quest", "id": "…" }] }`, with the cards it showed
    (`quest` or `globalEvent` by id, `restaurant` and `library` by its key; `cards` may be left out) and the Proposal it made (`proposal`, which may be left
    out, on one message at most). Once 만들기 made the Proposal, it is sent back with `madeQuestId`, the Quest's id.
    The model gets only the latest 20 messages, and of an Assistant's message its text, a line naming its cards and a
    line with its Proposal's values (`[Proposal shown: …]`, or `[Proposal made: …]` with the Quest's id), never an
    earlier message's tool results. The cards line names each card by its kind and id, except a library book card: the
    app sends it back as the User left it, and on the phone they can change its room, time and seat, so its key is
    written out in words from the catalogue, such as
    `[Cards shown: library card for 관정 8층 8A 열람실 1 구역(QUIET ZONE), 11/27 14:00–17:00, as the User left it]`
    (`run-messages.ts`, P05 ticket 60). The library rules say that a difference from the earlier text is the User's
    change, not the Assistant's error, and that a seat item in `[Ahead: …]` at that time is the booking made. Nothing
    more is sent: no booking number and no flag that the User booked.
  - **Refused with 400 before the model is called:** a conversation without messages, one whose last message is not
    the User's, a message of another shape, a User's message over 1,000 characters, an Assistant's over 4,000, more
    than one Proposal, messages over 24,000 characters together, a Proposal's title, description and names included,
    a `context` of another shape, such as a latitude out of range or more than 8 people
    (`dto/assistant-messages.dto.ts`, `dto/answer.dto.ts`), or a `context` whose `conditions` start with someone
    other than the User, before the message is counted.
  - **429 `{ "message": "Today's messages are used up" }`** once a User has sent `ASSISTANT_DAILY_MESSAGES` messages
    (50) that day in Korea, without calling the model. Redis counts them under `assistant:messages:<userId>:<date>`.
  - **The reply's text** is the text of the model's steps in order, a step that repeats the one before it left out,
    since the model may write beside a tool call and close with a line or with nothing. A run that wrote no text but
    shows an answer with Plans says one sentence of the app's kind from its first Plan (`wordless-reply.ts`): a meal's
    or a study's names the place, an events, 파티 or meet answer's names the Plan's title (`채용박람회를 추천해요.`), and
    a new 파티's its place and title (`체육관에서 배드민턴 파티를 모집할 수 있어요.`). Any other run without text that shows
    cards, map buttons, a Proposal or an answer with no Plan says `아래에서 확인해 보세요.` above them. Either way the
    server logs that no step had text, as `The Assistant answered with its fixed sentence: no step had text (finish
reason stop, 2 cards, 0 map buttons, no Proposal)`. A way or a Place the map draws (a `way` or `place` Lookup) with nothing else shown says nothing instead
    (`text: ""`, `wordless-reply.ts`): the map says its Place, minutes and times, and the rules have the model write a
    sentence beside a way only for what the map cannot say, such as a late arrival, the shuttle, or a closed gate.
  - **The Approval line** (P12, `approval-line.ts`): when the cards show a Quest whose Join Policy is Approval and the
    text holds fewer than two of 승인, 수락 and 신청, the server adds a line after it, fixed sentence included:
    `승인제 파티는 참여 신청 후 파티장이 수락하면 참여돼요.`, or, when the User's last message with letters (not
    only `18:00` or `2`) has no Hangul,
    `A party that needs approval takes you in once you ask to join and its leader accepts.` It applies to every
    feature that shows Quest cards.
  - **503 `{ "message": "The Assistant cannot answer now" }`**, the one error reply, whatever failed: no key configured,
    a model error, exhausted credit (OpenRouter's 402) or a reached spend limit (Anthropic's 429), the time running out, the step cap reached without an answer,
    or a run with no text and nothing to show. The server logs the cause, such as `APICallError: HTTP 402, the OpenRouter credit is used up`, and never a
    message's text, the model's answer or an error's message or body, which can hold the request sent to the model.

- `POST /assistant/answers` with a User's access token, the `input` of an answer changed as the User dragged the time
  band or added or removed a Friend, and where the User is now (`location`, `{ "latitude", "longitude" }`, null or left
  out when unknown):

  ```json
  {
    "input": {
      "kind": "meal",
      "date": "2026-11-17",
      "meal": "lunch",
      "people": [
        { "userId": "…", "constraints": [] },
        { "userId": "…", "constraints": [{ "kind": "notBefore", "time": "12:20", "source": "asker" }] }
      ],
      "window": { "from": null, "until": "12:50" },
      "placeId": null
    },
    "location": null
  }
  ```

  answers `200` with the recalculated answer, in the shape of the reply's `answer`. It is planned by the service
  `planMeal` calls (`src/assistant/gathering/meal-plan.service.ts`), so the `input` of an answer posted back unchanged at
  the same time gives the same answer. The model is not called, and the User's daily messages are not counted.

  A window's `from` and `until` may run past midnight (P05 ticket 91): an hour past 23 is the next day's, counted from
  the input's `date`, up to `47:59` (`windowClock`), so a band dragged to 00:30 after midnight sends `"24:30"`. Every
  reading of a window clock goes through `onDay`, which adds the day. Every place a window clock is said shows it on
  its own day (`shownClock`): the chips, the answer's lines, and the model's `[Plan on screen]`, so the model never
  reads or writes an hour past 23. Its tools keep `clockTime` (up to `24:00`). An app before this sends no hour past
  23, so it keeps working; deploy the main server before the app that sends one.

  - **What the User fixed.** `window.from` and `window.until` narrow the meal's window; a plan that starts later than
    `from` or ends earlier than `until` says what holds it: who arrives last or leaves first, and when, or the meal's
    own serving time. `placeId` plans only the open Restaurants at that Place, and the answer says `그곳에는 여는 식당이 없어요`
    when none is. A fixed Place that does not fit is in `dropped` with each person's `parts`, and `noPlan.lines` say who
    stays there shortest and why (`지은은 12:31에 도착해 13분만 먹어요` / `13:00 수업에 가려면 12:44엔 나서야 해요`), or,
    when everyone could stay 15 minutes alone, who arrives last and who leaves first. Each person's part of a meal or a
    meet carries `arriveAt`, the earliest they can be at the place, `null` when their position is unknown. A person's
    own way to the place, and their way on to their next item, takes the shuttle of that day and hour when the walk is
    10 minutes or more and the shuttle, with the average wait at the stop, is 3 or more minutes faster. Meeting on the
    way stays on foot, and is kept only for those it gets there no later than their own way by the shuttle: a Friend
    whose own shuttle is sooner goes their own way, and when the asker's is sooner nobody meets. Riding one shuttle
    together is not planned. The part of such a way carries `mode: 'shuttle'` and `shuttle: { boardAt, getOffAt }` (stop
    names), `next.by: 'shuttle'` says the way on is by the shuttle, and a scene route of role `me`, `friend`, or `next`
    by the shuttle carries `mode: 'shuttle'`; a walk carries none of them. `walkMinutes` is then the minutes of the way,
    however it is gone. A person's
    constraints are `from` (where they set out from, basis `chosen`), `notBefore` (when they
    are ready at the earliest; where they set out from is still decided by their own time), and `leaveBy` (the latest
    they leave).
  - **The kind of food and the price.** A meal's `input` may carry `cuisine` (`한식`, `중식`, `일식`, `양식`, `분식`, or
    null): the plans of the Restaurants that serve it come first. It may carry `maxPrice`, the highest price per person,
    a whole number of won from 1 to 100,000, and `cheapFirst: true` (P05 ticket 53); any other value of either is a
    `400`. A Restaurant fits `maxPrice` when the price its list shows is at or under it: its main corner's own price,
    else its cheapest dish. The fitting plans come first, each part in its order, and the others follow; when none
    fits, every plan goes cheapest first; when no plan has a price, as before a meal's menus are posted, the order
    stays. `cheapFirst` puts the cheapest first, among the fitting plans when there is a `maxPrice`. planMeal keeps
    both from the conditions on screen until the User lets them go, and the app takes `maxPrice` away with its chip's
    ✕. This server goes out before the app that shows them; a server reverted to before it answers `400` to an app that
    sends a `maxPrice` back, until the User starts a new conversation, so it is reverted only together with that app.
  - **What was missing.** A meal's answer asked with `locationMissing: 'permission'` carries in `offers`
    `{ "kind": "open", "label": "위치 켜기", "screen": "location", "hint": "위치를 켜면 지금 있는 곳에서 가까운 순으로 봐요" }`,
    and one for a User with no Class carries `{ "kind": "open", "label": "시간표 넣기", "screen": "timetable", "hint" }`
    with `note`, the same words as that `hint`. The app draws a meal Plan's offers as the `hint` lines under its words
    (P04 ticket 86); `note` is kept for the apps before them, which draw the note over their buttons.
  - **Classes left out.** A meal's `input` may carry `skipped`, the ids of the times of the asker's Classes of that day
    left out of the plan (P05 ticket 54): the planner takes them out of the asker's day, so the meal may use that
    time, and where the asker sets out from and the next item come from the items left. An id that is none of the
    asker's Classes that day is dropped from the answer's `input`, and the field is absent for none. Each Plan's
    `band.skipped` lists them whole as `{ id, startAt, endAt, label }`, in no lane, and the band's range reaches over
    the time they free, to the next item left or the meal's end. `planMeal` names them with `skipClasses` and puts one
    back with `attendClasses`, each word by start (`HH:MM`), by name, or by a part of the day (P05 ticket 152). A part
    names every Class of the asker's that starts in it: 오전 before 12:00, 오후 from 12:00 to the day's end (저녁's Classes included), 저녁 from 18:00, and 전부 the
    whole day. A Class whose name holds such a word is still found by its name. A part that holds no Class leaves
    nothing out, also on a day without Classes. A start or a name that names none of the day's Classes, or several,
    answers `{ "result": "unknownClass", "unknown", "classes" }` and plans nothing. Those of the conditions on screen
    stay left out for any meal of the same day.
  - **Classes left out, for the conversation and every kind** (P05 ticket 70, `free-time/left-out-classes.ts` and
    `left-out-tools.ts`). A Class left out belongs to the conversation, not to one answer. The request context and
    `POST /assistant/answers` take `skipped: [{ date, classId }]`, and every reply of an app that draws answers gives
    the conversation's list back as `skipped`, which the app sends with its next message. Every tool that reads the
    asker's day takes `skipClasses` and `attendClasses`: `planMeal`, `planMeet`, `planStudy`, `planStudyGroup`,
    `planEvents`, `planQuests`, `planNewQuest`, and `proposeLibraryBooking` for a seat, or a room other than a group
    study room, for today without a start, whose arrival and time to leave read the day as left. `leaveClassesOut` names them with nothing to plan. Each band,
    with a plan or without one, lists them in `skipped` and the asker's lane leaves them out; a Friend's Class is never
    left out. The model reads `[Classes left out: …]` after the User's message, and one rule, `LEFT_OUT_RULES`, says
    so for every kind; the meal rules no longer say it. A meal's `input.skipped` is still read for the apps before.
  - **A time set by hand into the User's own items** (P01 ticket 50, `free-time/hand-overlap.ts`). The app marks a
    window set on the time card with `window.byHand: true` (meal, meet and study inputs). A window the model writes
    from the User's words carries it only when it is the plan on screen's own marked window, given again unchanged, for
    the same kind, day and meal (`carriedWindow`, P05 ticket 114). Any other window stays a range to look in. The
    line `[Plan on screen: …]` gives the window's `byHand`, and one rule for every planner (`CARRIED_RULE`) keeps the
    plan's `friendIds` for the next request of the same kind and day. It keeps `from` and `until` too when they are
    marked `byHand`, for a meal only for the same meal, unless the message says otherwise. Only a marked window cuts the asker's own
    Classes and Quests where it covers them (`cutByWindow`, in `askerItems`); a Friend's items are never cut, and a
    Quest a plan sets aside is taken out of the cut as well. The items keep their own times for the words that name
    them (`ownStart`), and the asker's lane still draws them whole. Each Plan's band then carries
    `overlap: { text, minutes, side, itemId, kind }` for what its own times cost, from when the asker leaves for its
    place to when they reach the next item: `side` is `late` (the next item's start, "수업에 10분 늦어요"), `early`
    (the end of the item before, "수업에서 10분 일찍 나와요"), `inside` ("수업 시간과 40분 겹쳐요") or `whole`
    ("수업을 빠져요"); `text` is the card's one line, the larger first, each item by its kind; `kind` is `수업`, `파티` (a Quest with other
    Holders, `DayItem.withOthers`) or `일정` (one alone), never a title.
    It is absent when the Plan keeps clear of every item. The meal, meet and study tool results give the model the
    same words (`overlap`), and one rule line, `OVERLAP_RULE`, has it say them once. An app that does not
    know `overlap` or `byHand` ignores the one and never sends the other, so it sees answers as before. A meal's band
    range runs over the time it is served, no longer stopping at the asker's items.
  - **The bar is the time the User keeps free** (P01 ticket 57, `free-time/kept-span.ts`). A meal's, a meet's and a
    study's band span runs from when the asker leaves to the end: `band.startAt` is the leave, and `band.text` keeps the
    stay's own length ("12:18–12:55 · 식사 22분" for a meal at 12:33). The leave is the start set by hand (now, once it
    has passed), else a walk before the arrival. The band's range is made from the leave, so it holds the bar. Where
    the arrival is later, the band carries `arriveAt`, when the asker reaches the place (the map's label), and
    `walkMinutes`, their own walk; the rest of that gap is a wait, for a Friend or an opening. A group study's and a
    booking's band is the booking itself, with neither.
    - A start set by hand (`window.byHand` with `from`) is when the asker leaves. In the gathering it is the asker's
      "not before" (`withHandFrom`), so the meal or meeting starts a walk after it, and it no longer narrows the window
      the gathering plans in (`servingWindowOf`, `meetGatheringWindow`). The bands and the steps still read the window
      the User set (`windowOf`, `meetWindow`). A start said in words still starts the meal. "…에야 도착해요" is said
      only past the walk from it (`startAsked`).
    - An end set by hand moves the end alone: the meal ends then, however long, and its start is where it is with no
      hand. Before, the start followed the end to an hour before it.
    - `band.sides` says what that time does on each side, for the app's notes under the bar: `leaving: { walkMinutes }`
      when the span starts inside an item ("83동 수업 중 나옴"), and `late: { minutes, startAt }`
      when its end reaches the next item late ("301동 수업 20분 늦음"), `startAt` being that item's own start.
      `overlap` stays for the model's words.
    - An app before this reads the new span as plain times: its handle sits at the leave, and it ignores `arriveAt`,
      `walkMinutes` and `sides`. Deploy the main server before the app that reads them.
  - **A meal's range widens past its serving** (P01 ticket 58, `mealReach` in `free-time/band-range.ts`). A meal's
    band, with a plan or without one, carries `reach: { startAt, endAt }` when it runs past `range`. It runs from the
    range's start to the day's last half hour (23:30), as `bandRange` gives it with no closing: the app widens its track
    that far while a handle is held past an edge. `range` stays the serving window that an older app draws. The lanes
    and the other Friends' stretches run over the reach, so what lies past the range is there once it widens. A time
    past a Restaurant's serving drops that Restaurant as a dropped row with its reason. With none left, the answer has
    no plan, and its band keeps the span set by hand, past the serving too, in a range that holds it (`handSpanOf`).
    A start set by hand that has passed counts as now there, as for a Plan's bar.
    A meet's and a study's range is already the day's hours or the place's, and they carry no `reach`.
  - **A meet** (`{ "kind": "meet", "date", "people", "window", "placeId" }`, `gathering/meet-plan.service.ts`): the
    earliest stretch between 09:00 and 22:00, from now or `window.from`, that the asker and the Friends share, at the
    place where they
    are together longest, from the latest arrival to the earliest leave-by, at least 15 minutes; at most five Plans. The
    places are 학생회관, the buildings of `GET /study-spaces`, the Restaurants open that day, and the buildings each
    person sets out from, each gone to directly (on foot, or by the day's shuttle as a meal's ways are), with no merging
    point. A fixed start shows as a `from` chip, and a
    fixed Place that does not fit is worded as a meal's (`12:45부터 14분만 있을 수 있어요`). `people` holds the asker and
    at least one Friend.
  - **Refused with 400:** a body of another shape, a window whose `from` is not before its `until`, an input whose first
    person is not the User, a person who is not the User's Friend, the same User twice, a day before today or more than
    a week ahead, a constraint whose `source` is `person` (only the asker sets constraints for now), and an unknown
    Place in a `from` or in `placeId`. An `events` input that names its events (`eventIds` not null), as an interest
    mark on the map asks, is planned on its own day however far ahead: only a day before today is refused for it. So is
    a `new-quest` input for a Global Event (`globalEventId` not null), which that answer's "새로 모집" asks. `POST /plans`
    and the chat's `planEvents` and `planNewQuest` follow the same rule, so the answer's own buttons and a follow-up
    over it are planned on that day too.

- `POST /assistant/taps` with a User's access token, what the User pressed on the everyday map, a building
  (`{ "kind": "place", "placeId" }`) or a Friend's face (`{ "kind": "friend", "userId" }`), and where the User is now
  (`location`, as above), or, when the app has no location to send, why (`locationMissing`, optional:
  `'permission' | 'off-campus' | null`):

  ```json
  { "tapped": { "kind": "place", "placeId": "…" }, "location": { "latitude": 37.45016, "longitude": 126.95259 } }
  ```

  answers `200` with a Lookup that carries a `card` (`title`, `subtitle`, `facts`, and `note`; every fact has
  `strong: false` since P06-173, a card's lines being of one weight), worked out by
  `src/assistant/lookup/place-lookup.ts` or `friend-lookup.ts`. The model is not called, and the User's daily messages
  are not counted.

  - **Off campus** (P06-184): with `locationMissing: 'off-campus'` and no `location`, a building's way is measured
    from the main gate (`정문에서 걸어서 16분 · 18:46 도착`) and its guide starts there. Without the field the way is
    measured from the last item ended that day, or not at all when there is none. An app from before this field sends
    neither, and is answered as before. Release order: the server before the app's bundle, as a Release does, because
    a server from before this field refuses the key.
  - **A building** (kind `place`): the walk there and when the User arrives, said from where it was measured unless
    that is where the User is (`정문에서 걸어서 16분 · 18:46 도착` off campus, `24동에서 걸어서 4분 · 13:54 도착` from the
    last item's building), or by the shuttle (`셔틀로 15분 · 18:58 도착`) with a detail fact under it of how it is taken
    (`18:43에 나서 경영대 정류장에서 18:47 셔틀`), which keeps the `route` icon and carries `detail: true`, drawn as a small grey line, or `지금 여기 있어요` only when the outline
    of the Place holds their location (no line of how long they can stay, P06-188); each Restaurant there with
    a menu for the meal now; the published events there today; and the Friends the User's map shows in it. Its actions
    are `plan` buttons (`여기서 먹기`, `행사 보기`, `같이 갈 파티`), whose `input` goes to `POST /assistant/answers`, and the
    way there unless the User is in it.
  - **A Friend** (kind `friend`): the Friend Lookup with a card of their full name, what the User sees of them, and
    their Timetable label, Place, and walk from the User, or at the Timetable only their Class and the next one. The
    walk says where it was measured from, as a building's does: `나에게서 걸어서 3분` from the User's position,
    `정문에서 걸어서 16분` off campus, `301동에서 걸어서 3분` from the last item's building. It is read only through the
    Friend view, as `findFriend` is.
  - **Refused with 400:** a body of another shape, and a `placeId` that is no Place. **Refused with 404
    `FRIEND_NOT_FOUND`:** a `userId` who is not the User's Friend.

- **The AI's key**, and with it the provider, is the global setting `llm.key` ([Global settings](#global-settings)),
  which an Administrator changes on the admin site. It names one of the keys the server holds: `default` is
  `OPENROUTER_API_KEY`, and `LLM_KEYS` holds the others by name. A key's prefix tells its provider: `sk-ant-` is
  Anthropic and `sk-or-` OpenRouter; a key with neither is not offered, and the start-up log names it, never its value.
  Each provider's model is a constant (`src/common/llm-keys.ts`): `claude-haiku-5-5` on Anthropic,
  `anthropic/claude-haiku-5.5` on OpenRouter. With no row saved, `llm.key` is `default`, so the AI calls OpenRouter.
- A model is built at start for each key. Each chat answer reads `llm.key` once, at its start, and uses that key's model
  for every call of the answer, so a change at the minute's check never mixes two keys in one answer. A Judgement does
  the same, and the same-event choice and the topics reading ([Interests](#interests)) read it for each call. Saving a name the server has no key for is refused (the
  allowed values, and the setting's check for `default` without `OPENROUTER_API_KEY`); a saved name whose key a
  later Release removed reads as `default` and logs a warning.
- Without the key `llm.key` names, the server still starts, and the endpoint answers 503. `.env.example` says how to set
  up a key. Give each key a credit or spend limit at its provider as well: the daily limit bounds what one User spends,
  not what all of them do.
- Each model call logs one line with the key's name, its provider and the outcome, such as
  `Model call with key default on OpenRouter: answered, finish stop`, or `failed` with its cause: never a key's value or
  what was sent.
- A tool call the model library refuses for its input is made again once with what the model meant: a field given null
  left out, and a number written as a string (`"7,000"`) read as that number on a field that takes a number. Each
  refused call logs one warning with the tool, each refused field's issue code and the type it expected, and what was
  changed, such as `The model's planMeal call was refused: maxPrice invalid_union; made again with read as a number:
maxPrice`: field names alone, never a value the model gave, which may hold the User's words.
- **Limits per message**, each a setting with its default: at most `ASSISTANT_MAX_STEPS` model calls (8; each tool
  call is one, and so is the answer), `ASSISTANT_TIMEOUT_MS` over all of them (30,000) and `ASSISTANT_MAX_OUTPUT_TOKENS`
  written in each call, reasoning included (4,000). A call that fails with 429 or 529 is sent once more, within the time,
  unless the 429 says a spend limit is reached; no other failure is retried.

The module (`src/assistant/`) has four parts. Only the adapter knows the SDK:

- **The model port** (`ModelPort` in `model-port.ts`, over `adapter.ts`): the one place that talks to the model, with a
  model for each key built by `MODEL_FACTORY`. The server's factory makes the Anthropic model (`anthropicModel`: a cache
  breakpoint at the end of the system prompt's stable part, the chat's conversation cached automatically, effort `medium`, no sampling
  parameters, as `MODEL_CACHE` says) or the OpenRouter one (`openRouterModel`); the tests give `startApp` the scripted
  fake below for every key, or a `modelFactory` of their own.
- **Tools** (`tools/`, `free-time/` for the 공강 tools, `gathering/` for `planMeal`, and `lookup/` for `findWay`): each is a zod schema of its
  input and a plain function calling this server's services, made with `defineTool` (`feature.ts`). It is given the
  signed-in User's id, the time of the request, and the request context. A tool answers only
  what matches what the model passed, or `{ "result": "none", "reason": "…" }` (`noneFound`), so that the model says
  there is none instead of answering from elsewhere.
  - `getMenus(date, meal?, restaurant?)` answers the menus of that day only, each restaurant with `collectedAt` in
    Korean time, and the lines' text.
  - `getShuttle()` answers the vehicles of the set the worker stored last, each at its stop, with `collectedAt`; or
    "none" when the operator reports no vehicle, or when no set was stored in the last minute.
  - Both searches take a time window in Korea: `from` and `to`, whole days, or `after` and `before`, each a date and
    time to the minute, of which the window holds both ends. A time overrides the day of its end. With only `after`, the
    window ends at 23:59 of that day; with only `before`, it starts at 00:00 of that day. A time with a zone is read in
    that zone.
  - `searchGlobalEvents(window, place?, words?)` answers, as candidates, the published Global Events that have not
    ended and whose span overlaps the window, whose place holds `place`, decided in the database query
    (`global-events/ranked-search.ts`) before the list is cut. An event without an end lasts until the end of its
    start's day, and one without a start falls in no window, so it is never a candidate. Drafts, cancelled and discarded
    events are never given. The window is required. Each carries its title, start, end, place and the first 150
    characters of its description.
  - `searchRecruitingQuests(window?, board?, globalEventId?, minPlacesLeft?, capacity?, words?, placeId?, radius?)`
    answers, as candidates, the Open and Approval Quests the User could enter, decided in the database query
    (`quests/recruiting-search.ts`) before the list is cut. It goes by a Quest's first Sub Quest, and then leaves out,
    still before the cut, every Quest that `GET /quests/recruiting` would not list (`onBoard`, above), so that a post the
    board has dropped takes no candidate's place and is not counted. A Quest for a Global
    Event counts as its event, read as it is now: it is given until the event ends, and in a window while the event's
    span overlaps it; a Quest for a cancelled event is never given. Any other Quest is in a window when it starts in it,
    and is never given once its start has passed; one without a start falls in no window, and stays for as long as the board
    lists it. Never given: a Quest with fewer places left than `minPlacesLeft` (default one, so never a Full one), one the
    User holds or already asked to join, and one for a Global Event of which the User holds a Shared Quest. `capacity` is
    exact. With `placeId`, only the Quests whose position is within `radius` metres of that Place (default 300, at most
    3,000, both ends included), as `metresBetween` reads it: the position is the first Sub Quest's Place, its point on the
    map, or its Global Event's, and a Quest with words only is left out. A `placeId` that names no Place answers "none",
    with that as the reason. Without a window every other such Quest is a candidate,
    those without a start last. Each carries its title, Board, Global Event, Join Policy, the places left, the number of
    Holders, the first Sub Quest's start, end and place, and the first 150 characters of its description, and `join`:
    `open` for an Open Quest, `askToJoin` for an Approval one.
  - In both searches `words` (at most ten) rank and drop nothing: those whose title or description holds more of them
    come first, ignoring case and counting a word given twice once, ties in start order, then by title in code points.
    The rest of the window fills the places left, up to 30, with `more` when there were more. The server does not order
    by Holders.
  - **Why a candidate was found** (P12): with `words`, each candidate carries `matched`, the words its title or
    description holds, as first given, selected from the same expressions that rank it (`common/search-sql.ts`), so a
    candidate holding none has `[]` and keeps its place. With a window, it carries `window`: `starts` when it starts in
    the window, `underWay` when it began before and overlaps it (a Quest for a Global Event, or an event). The system
    prompt counts an `underWay` candidate as in the window, and shows one with no `matched` word, for an activity asked
    and a search given words, only when its title is clearly that activity.
  - **`narrowBy`** (P12): with `more`, the answer adds `total` and `narrowBy`, counted by a second query over the same
    filters, uncut: how many of them are on each Board (Quests only), start on each day in Asia/Seoul and hold each of
    the `words`. No paging argument is taken: the model narrows by searching again.
  - **The Place note** (P12): when `resolvePlace` answered one Place in this message (`FoundIds` keeps it) and a search
    is not given it, `placeId` in `searchRecruitingQuests` or `place` in `searchGlobalEvents`, the answer, found or
    "none", carries `note`: that its candidates are from any place, naming the Place, its number and its id, and how to
    search near it. The candidates and their order are as without it. A Place of an earlier message, or of the
    Proposal sent back, makes no note.
  - On a request to recruit, the system prompt has the model search before it proposes, unless the User said to make a
    new one in the conversation, this message included: only what the User stated is compared, what fits is shown as cards with the most
    Holders first and a question, and the User joins from the card. With nothing that fits, it proposes and says none was
    found.
  - **Resolvers** take the User's words as written and answer `{ "result": "one", "candidate" }`,
    `{ "result": "several", "candidates", "more" }` (at most 10) or "none", never a guess; the system prompt tells the
    model to ask on several and say so on none. Each adds the ids it answered to `FoundIds`.
    `resolveFriend(name)` answers the User's Friends whose name holds the words, ignoring spaces, by id and name only
    (`friend.name` in delimiters), never another User and never a location. `resolvePlace(words)` answers the Places
    whose name holds the words or whose building number they are (`301동`), as `GET /places/search` does.
    `resolveGlobalEvent(words, from?, to?)` answers the published events still to come whose title holds the words,
    within the period when one is given.
  - `proposeQuest(title, description, joinPolicy, board, capacity, startsAt, placeId, globalEventId, inviteeIds)` is
    the proposer, for an app that does not draw events, 파티 and meets. An app that sends `answer`, `events` and `meet`
    gets `proposeQuest` only to change a 파티 made before with a Proposal card (`[Proposal made: …]` or
    `[Proposal change shown: …]`); called with none in the conversation, or with `another`, it answers `refused` and
    says a new 파티 is `planNewQuest`'s (`tools/propose-quest-change.ts`, P05 ticket 93). It checks the values against the main server's rules for making a Quest (`makeQuestSchema`, so a
    changed limit reaches it by itself), the party form's readiness rules (공개: a Board and a description; 비공개: no
    Board and at least one invited Friend, which the app's `isReady` also holds), a start after now, and that the
    User and the invitees fit the capacity. It takes an id only when a resolver returned it in this message or it is
    in the last Proposal sent back, and checks it again every time: the Place exists, the event is published, each
    invitee is a Friend. With a Global Event and no time it starts at the event's start; a time before is a meeting
    before the event, as the form's `모이기`, and one after its start is refused. It answers
    `{ "result": "refused", "fields": { "board": "…" } }` with what is missing or wrong by field, which the model asks
    the User for, except a Board: a missing one's refusal names the four Boards and tells the model to choose the one
    the activity plainly fits, without asking, and propose once nothing else is missing, asking only when it fits none
    or more than one. Or it answers
    `{ "result": "proposed", "proposal": { … } }` and puts the Proposal in the reply, the last one when it is called
    twice. When the 파티's hour (the end its step is made with) overlaps the asker's own Classes or
    the Quests they hold, the answer adds `clashes`, at most 3, each its kind (`class` or `quest`), name, start and end;
    the rules have the model say the first and ask whether to keep the time, the card still shown. Nobody else's day is
    read. It makes nothing. To change a Proposal sent back, the model calls it again with its values and
    the change. A Proposal sent back made is a 파티 already posted: `proposeQuest` answers
    `{ "result": "made", "questId", "reason" }` and puts nothing in the reply, so that 만들기 never makes a second 파티
    for a change, and the model says it is posted and is changed with 수정 in its room. Only `another: true`, when the
    User asks for another 파티 beside it, proposes one.
  - **The 공강 tools** (`free-time/`, ADR 0009) work on a day from today to a week ahead, and on the items of a User's
    day: each Class meeting on that weekday and each timed Sub Quest of a Quest they hold (`UserDayService`, for any
    User). Rooms, Places, coordinates and the reason anyone is busy are never returned.
    - `getMyDay(date)` answers the User's items, each with its id (a Class meeting's is its ClassTime's), name, `kind`
      (`class`, or `quest` for a Sub Quest, which the rules never call a 수업), start and end. A step of the User's own is
      busy for its whole time, however long, and one that started the day before and runs into the day is on it from
      00:00 (P05 ticket 102). The attending step of a Global Event is on the day it starts, and when it is longer than
      3 hours it ends 30 minutes after its start; with a start alone it is busy an hour from its start, and on a day
      with no time of day it is no item (P05 ticket 103). An own step with a start and no end is busy 30 minutes.
    - `findFreeTimeEvents(date, from, to, board?, departurePlace?, departureTime?, leaveBy?)` takes `from` and `to` as an item id, a
      clock time, `now` or `end`. It answers the gaps found, with the names of the items around them and their kinds (`beforeKind`, `afterKind`:
      `class`, `quest` or null), the `total` and every candidate
      that fits, soonest first with no cap: recruiting Quests the User can still enter and published Global Events that
      start inside a gap, at a place that maps to a Place (`PlaceLookup.placeIdOf`), reached 1 minute early and left in
      time for the next item, at their end or, after a stay of at least 30 minutes, at a leave-by time. What is left out is neither returned nor explained. Or it answers
      `{ "result": "needs", "needs": { "side": "before" | "after", "item", "kind" } }` for an item of the User's without a Place,
      and takes the answer as `departurePlace`, which must come from `resolvePlace` in the same message, or `leaveBy`.
      Before it asks of the side before, it counts from the Place of the User's position on campus for a gap from now,
      else from the next item's Place, as the meal's `originOf`, and names it as `countedFrom`; when it must ask,
      지도에서 고르기 is under the question (P05 ticket 110).
      From off campus, `departureTime` says when the User enters the campus at that Place, and they leave from there
      at that time. These answer only sides without a Place, and nothing of them is stored. A clock time as `to` also limits a
      candidate's end. The numbers are in `src/travel/judgement-constants.ts`.
    - `findFreeFriends(date, meal | window, friendIds?)` answers the User's Free Time in the window (`freeTime`) and the
      accepted Friends free with them, whatever their Location Sharing switch: those who share at least 15 unbroken
      minutes of it, each with id, name, department and the `overlap`, and no others. With `friendIds` it adds what they
      all share with the User (`shared`).
      For an app that draws answers, a `found` result for a named `meal` also presents that meal's time card
      (`gathering/free-friends-card.ts`, P05 ticket 113). It is a meal `answer` with `plans: []`, no Restaurant dropped
      or closed, and `noPlan: { reason: 'no-fit', band }`. The band has the meal's window, the User's lane, and their
      Friends in `others` for "+ 같이", and none of them chosen. The reply carries the model's words as the card's one line
      in `noPlan.lines`, as for any answer with no plan and no line (`run-reply.ts`). The tool only builds the card; it is
      presented once every tool of the run has run, since the tools of one step run together. It is left out when the run
      drew an answer, a Lookup, a refusal, a Proposal, a card, a layer's button or buttons under the words, whichever tool
      finished first, or when that meal's plan is on screen (`conditions`). It is also left out when building it fails.
      An app that does not draw answers gets the words alone, as before.
    - `findMealRestaurants(date, meal, friendIds, window?, departurePlace?, departureTime?, leaveBy?)` answers the time shared, the
      oldest `collectedAt` of the day and the Restaurants that fit, in order (`free-time/meal-fit.ts`): each with its key,
      name, Place, its served lines (neither notes nor closures), `start`, `eatingMinutes` and each person's way. A Restaurant is one with
      a Place that is open for the meal (`src/menus/open-rule.ts`, ADR 0011). It fits when, after the last of them
      arrives and the start rounds up to 5 minutes, at least 15 minutes are left before the first must leave and before
      the window ends, in the earliest shared interval where that holds. Nothing to show answers
      `{ "result": "none", "why": "no-menu" | "no-shared-time" }`, which never says who is busy, or `found` with no
      Restaurants. It can answer `needs` as `findFreeTimeEvents` does. A Friend's item without a Place only leaves out
      that side's travel.
    - `showRestaurants(keys)` adds the cards the server built for those keys, in the order of `findMealRestaurants`.
    - `planMeal(date, meal?, friendIds?)` takes the place of `findMealRestaurants` and `showRestaurants`, and
      `PLAN_RULES` that of the meal part of the 공강 rules, for an app that sends `answer` (`gathering/`). It plans the
      meal on the map: `MealPlanService` reads each person's day, the asker's location from the request context, and a
      Friend's position only as the asker's map shows it, computes the plans and words them, and the tool puts them in
      the reply's `answer`. The model gives `meal` only when the User's words name it; otherwise the server takes it by
      the clock (`mealByClock`): lunch until lunch's window ends, then dinner, judged at the start the User asked for
      and today no earlier than now. It answers the model `planned` with the meal, each plan's Restaurant, clock times,
      meeting, and each person's way in minutes, and the Restaurants dropped, or `none` with the meal and the reason,
      never coordinates, course names, or rooms. Company the User does not name, or not all of (친구 두 명이랑 저녁),
      is planned at once with `pickPeople` and only the Friends named: the model never asks for names, and the answer
      carries `pickPeople: true` when its plan has someone left to pick, for the app to open its picking of Friends on
      it (P04 ticket 73). The plans come in order (`gathering/plan-order.ts`): those where
      everyone has 30 minutes first, then the shorter ones. Within each group, the least walking for everyone together
      comes first, counting the walk there and on to each one's next item; then the smaller largest walk, the earlier
      start, and the key. When the asker's starting place is not known (a later day with no item before the meal, and
      no location), their walk there cannot count. After the walking that is known, the earliest start comes first,
      then the longest time to eat, then the key. `planned` then carries `order`, which tells the model that the first
      plan is not the nearest. A day with no menu at all is a day whose menus are not posted yet (the
      worker reads today to six days ahead, so a week ahead never has one): the card's `noPlan.lines` say
      `11/30(월) 메뉴는 아직 올라오지 않았어요` and `메뉴는 엿새 뒤 날짜까지 볼 수 있어요` (today the first line alone), the
      reason stays `no-menu`, and the model is told the menus are not posted yet, never that nothing is open. `findMenu`
      and `getMenus` say the same of such a day. `findMenu` takes the meal only when the User names one; with none
      ("내일 예술계 메뉴") it opens the meal nearest in time, as `planMeal` takes it: today the one being served now or the
      next, on another day lunch, the other one press away on the app's tabs (P05 ticket 52). A `findMenu` that finds the menu plans the meal for the User alone as
      `planMeal` does; when the Restaurant is one of its Plans, that meal answer is the reply's `answer`, with `opened`
      naming the Plan: the app shows it as that place opened from the answer's list (its menu, when the User arrives,
      the button to make it, and the way back to every place they can eat at), and the model writes nothing (P04
      ticket 72). When it is none of them, the answer is `none` with reason `no-time`. A `findMenu` that answers `none` still draws the Restaurant
      (`menuNoneLookup`, kind `place`), its label saying why: `내일(수) 점심 메뉴 아직 안 올라옴` when that
      Restaurant's day was not collected, `오늘 저녁 메뉴 없음` when the day was collected with another meal but not this
      one (reason `no-meal`), `내일(수) 점심은 안 해요` when its menu closes the meal (P04 ticket 65), or its dishes when
      the User has no time to eat there (P04 tickets 59 and 60). Its `menuView` has the app show the Restaurant's menu
      with why in a few words (a closure's own words, as the meal list's 쉬는 곳 gives them, `시간이 안 맞아요`, `메뉴가 아직 안 올라왔어요`), with no chips, lines, or
      basis, and the model says why in one short sentence. A menu not posted today is never said to come "up to six
      days ahead".
    - `findWay(to?, from?, by?)`, with `WAY_RULES`, for an app that sends `answer` (`lookup/`). It finds the way on foot
      to a Place, or to the Place of the User's next item today when `to` is left out, from a Place they named; else
      the main gate (서울대 정문) when their location is off campus; else the Place their location is in, or the
      nearest within 150 m; else the Place of their last item today that has ended. The way's deadline is `by`
      (`HH:MM`), else the next item's start when the way goes to its Place. `WayService` reads the User's day, and the
      tool puts the Lookup in the reply's `lookup`: the minutes, when to set out, how late the User is if they set out
      now, and a leave-by notification while that time is ahead and the walk takes 5 minutes or more. It answers the
      model `found` with Place names, minutes, and clock times, or `none` with the reason.
    - `restaurantHours(date, restaurant?, meal?)`, with `HOURS_RULES`, for an app that sends `answer` (`lookup/hours-*`). It
      finds the Restaurant as `findMenu` does and answers, in words only, each meal of the day: `opensAt` and
      `closesAt` as `RestaurantHours` keeps them for that kind of day when its menu serves the meal; `hours: 'not
recorded'` with the menu's notes when it serves the meal without kept hours; `serves: false` when its menu serves
      nothing (ADR 0011), with the closure's words when it writes one (`공대수시면접으로 인해 휴점합니다`, P04 ticket 65),
      else with its notes; and `serves: 'not known'` with the usual hours when that day's menu is not collected
      yet. A meal served without kept hours whose notes give times (`※ 운영시간 : 11:30 ~ 14:00`) is `byCorner`: each
      time with the corner of the dish line the note follows (`<A코너>…`), or, for one time and no corner, the meal's
      `opensAt` and `closesAt`. A meal with neither a menu nor hours is left out, and a Restaurant with neither for any
      meal answers `none`.
      A day whose menus are not posted yet is not a closed day: its meals with kept hours answer `serves: 'not
known'`, and the map's label says them as usual (`평소 점심 11:00–14:30`, today `메뉴 아직 안 올라옴 · 평소 …`),
      never `쉬어요`, which it says only when the menus serve nothing. A meal with no line on a day whose menu has lines for
      another meal is not served that day (`serves: false`), not a meal still to come.
      Today it adds `now` and `servingNow`, the meal whose hours hold now, or null. The reply's `lookup` (kind `place`,
      `lookup/hours-lookup.ts`), also in place of a meal answer on screen, since the question is about the Restaurant
      (P04 ticket 59), picks the Restaurant out on the map, with a place flag at the same point whose words after the name the map writes as the
      label's second line: today `지금 영업 중 · 14:00까지`,
      `지금 닫음 · 08:00 아침`, or `지금 닫음 · 오늘 영업 끝`, another day each meal's span after the day as the meal Plan's time bar names it (`내일(수) 점심 11:30–13:30`, P04
      ticket 60); with `meal`, that meal
      alone (`저녁 17:00–19:00`, `저녁 · 지금 영업 중 · 19:00까지`, `저녁은 안 해요`, or `평소 저녁 …` on a day not
      posted), so that a follow-up about another meal, which the rules send to the tool again, never keeps another
      meal's label; its basis lists each meal's
      hours, and a meal its menu closes with the closure's words (`저녁: 공대수시면접으로 인해 휴점합니다`), and its action
      guides there.
    - `planEvents(date, eventIds?)` and `EVENT_RULES` join for an app that sends both `answer` and `events` (`events/`).
      It plans the published Global Events of a day the asker can attend between their items (`EventsInput`, kind
      `events`): `EventsPlanService` reads the asker's day, the day's events, and the Places, and `fitEvents` keeps
      those that fit, by when the asker can be there, soonest first, then those that run over several days, then those
      that clash with an item, and drops those the asker cannot reach in time or stay at for 30 minutes. A Global Event
      with a start and no end, or on a day with no time of day (stored at 00:00 with no end or one at 23:59), has no
      end of its own (P05 ticket 103, `events/event-times.ts`): it is attended for up to an hour from its start or the
      asker's arrival, is never under way, and is over only once its start's day is, as the lists read it. One with a
      start alone is told by its start ("19:00 시작"), and one on a day by its day ("11/30(월)") with no time words, in
      the lines, the flag, the band, `[Ahead: …]` and what searchGlobalEvents and resolveGlobalEvent give the model
      (the days alone, as YYYY-MM-DD). A day with no time of day clashes with no item. In the User's day
      (`heldSubQuests`, `busySteps`), the attending step of an event with a start alone is busy an hour from its start,
      and that of an event on a day with no time of day is no item. The events answer, the 파티 answer and a new 파티's
      plan leave the User's own steps for the same Global Event out of their day (`apartFrom`), so an event they attend
      clashes with nothing of its own; a new 파티's plan keeps them for a person who shares a 파티 for it with others
      (`dayForNewParty`), who cannot leave it. An event over
      several days is open each day within its hours, read from its start's and its end's clock (`openOn`); one stored
      by dates only, or whose hours cross midnight, stays open around the clock. `eventIds` are accepted only when `searchGlobalEvents` returned them in
      the message. It answers the model `planned` with each plan's title, place, arrival, stay, leave-by, and clash in
      words and minutes, or `none`. `POST /assistant/answers` recalculates either kind; `POST /plans` takes an events Plan
      alone and refuses a recruiting Quests' Plan with 400 `PLAN_KIND`.
    - **Events and 파티 in the frame** (P05 ticket 93), for an app that sends `answer`, `events` and `meet`. Every field
      below is optional and new, so the main server is released first; an app before it ignores them, and today's app
      keeps working with it.
      - An events or 파티 answer's every Plan names, in its scene, every Plan of the answer, in list order: its own as
        `pick` and the others as `candidate`, each with `order` (1…n) and `planId` (`MapScene.places[].planId`), which
        tells apart two Plans at one Place (`listed-candidates.ts`). The one exception: when two Plans share a place
        and its words, no Plan names any candidate, since today's released app finds a candidate's Plan by its place
        and words and would leave one of them out of reach. An events Plan's `event` is the event's own span,
        `endAt` null for no end, whatever the asker's stay.
      - A dropped event or 파티 carries its `title` (`DroppedPlace.title`). A full 파티 is never a Plan: it is dropped
        with the reason `자리가 다 찼어요`.
      - A search that finds none that fit still plans, with `eventIds: []` or `questIds: []` (both accepted), so that
        the reply draws that request's answer with no plan ("찾는 행사가 없어요", "갈 수 있는 탁구 파티가 없어요") in
        the place of the one on screen; another request's answer stays. `planQuests` takes `activity`, the activity in
        the User's words (`QuestsInput.activity`). A 파티 answer with no plan carries `noPlan.recruit`: `{ title }` for
        an activity, and for a Global Event also `input`, the `NewQuestInput` of a new 파티 for it, on today while it is
        under way, else its first day (none once it ended, is not published, or is out of reach). Every 파티 full:
        "자리가 남은 파티가 없어요".
      - Today's events asked for once every one is over draw no plan and offer 내일로 ("내일 행사 보여 줘"), by the
        same function as a meal over for today (`over-today.ts`).
      - `planNewQuest` and `NewQuestInput` take `capacity` (2–8, the asker included, never below the plan's people)
        and `joinPolicy` (`open` or `approval`), which `POST /plans` posts; left out, as many as the plan has, at least
        4, and open (`newQuestSettings`).
      - An event open for hours (four or more, or over several days: a fair, an exhibition) right after a step on its
        day that ends after the asker would arrive is planned again from that step's Place at its end
        (`EventsInput.after`, `{ placeId, time }`, new and optional), so it is never "제때 못 감" while it is still
        open; a shorter event (a talk, a show) keeps its time, and the step before ends in time for it. The reply's
        added sentence says the new time.
      - "내 파티 일정": beside `[Ahead: …]` the model reads `[In a 파티: <title> (ref …), next <day> HH:MM at
<place>]` for the Party the User is in, and shows its Quest with `findDay`; a User in no Party has no line.
    - `findStudyNearby(what)` and `STUDY_RULES` join for an app that sends both `answer` and `area` (`lookup/study-*`).
      `StudyAreaService` reads the 공부공간 layer for the asker and keeps the spaces of the kind asked (`quiet`,
      `group`, `pc`, `any`) whose building's Place lies in the request context's `viewport`. Of those the User may use
      it picks the one with the longest stay: from when the User is ready (now, or the end of the item under way) and
      where they set out from, the walk there, and the next item's start less the walk on to its Place. The Lookup
      (kind `study`) fades the restricted rooms and, when 관정관 is outside the area, flags the area's edge towards it
      (role `away`, with its `placeId`), where the phone adds its free seats. The model gets names, hours, and
      minutes, never the area; without a `viewport` the tool answers `none`.
      - By the hours as data (P10 ticket 06, `byHours` in `lookup/study-near.ts`), a space closed at the arrival is left
        out, and one whose hours are not known comes after every known-open one; it is picked only when none is open,
        with "여는 시간을 몰라요" in the basis and `hoursKnown: false` for the model. A stay ends at the closing when that
        comes before the next item, or within three hours when nothing follows. With every fitting space closed, the
        tool answers `none` (`all-closed`). The Lookup's shape is unchanged.
    - `planStudy(what, date?, from?, until?, near?)` and `STUDY_PLAN_RULES` join for an app that sends both `answer`
      and `study-plan` (`lookup/study-plan-tools.ts`), in the place of `findStudyNearby` and its rules: "근처" is
      `planStudy` with `near`, over the request's `viewport`.
      - The model gives `until` as HH:MM. A small-hours end (before 06:00) at or before a start by day or in the
        evening (the `from` the User said, else now today, at 06:00 or later) is past midnight and goes into the window
        as hours past 24, as the app writes it ("새벽 1시까지" at 23:30, or at 17:00 for a step after dinner, is
        `25:00`), so that the plan, its chips, the time card and a drag read the same end (`untilPastMidnight`). Any
        other end stays as it is: one that has passed leaves no time.
      - It puts the ranked study answer in `presented.answer` and tells the model each plan in words: the building,
        its first space, whether its hours are known, when it closes, the walk and the stay. It also gives why the first
        comes first, and the dropped and closed buildings. Never a seat count.
      - With `study-plan`, the library rules leave "공부할 자리" asked without a booking to `planStudy`
        (`LIBRARY_STUDY_RULES`). Without it, every prompt and tool is unchanged.
      - The model chooses a plan of a study answer on screen with `choosePlan`, by number or by building, as for a
        meal (P10 ticket 05). With 관정관's plan shown alone, the study line gives `book` (7F-7A-zone2 for a quiet place
        or any), and "예약해 줘" books it through the library tools; 관정관's plan alone carries the same `study.book`.
        It is `{ spaceId, card }`, `card` being the book card `proposeLibraryBooking` shows for that space at the plan's
        day, start and length, the start moved up and the length down onto the space's steps, which the app opens in
        the plan (P10 ticket 21, `lookup/study-book.ts`). A recalculation that moves the time builds it again.
      - Each plan's time card says the stay and its length, in the group room card's words ("13:20–15:50 · 2시간
        30분", P10 ticket 21).
      - A reply with no words of the model's says the first plan and why ("열려 있는 곳 중 가장 가까운 공대
        신양학술정보관을 추천해요.", `lookup/study-plan-words.ts`).
    - `planStudyGroup(friendIds?, date?, firstDay? + lastDay?, from?, until?, minutes?)` and `STUDY_GROUP_RULES` join
      for an app that sends both `answer` and `study-group` (`lookup/study-group-tools.ts`), in the place of
      `proposeStudyRoom` and its rule. 같이, 친구랑, 스터디, 조모임 or 팀플 with a place or a time to study resolves
      each Friend named, then calls it; named nobody, the plan is the asker's alone with three more needed, and the app
      opens its picking of Friends from it.
      - Its days are the one named, a period of at most 7 days from today on, or the days a room can be booked now; it
        plans the best day and tells the model the other days' best times.
      - It tells the model the room, the day and time, each person's stay, `moreNeeded` and when the window opens, with
        Friends' names in delimiters, and the one sentence ("네 명이 모두 비는 내일 15:00에 관정 4층 6인실을
        추천해요.", or "그룹스터디룸은 네 명부터예요. 한 명만 더 부르면 돼요."), which a reply with no words says too.
      - The library rules drop the proposeStudyRoom rule and leave studying together to `planStudyGroup`
        (`LIBRARY_GROUP_RULES`, or `LIBRARY_STUDY_GROUP_RULES` with `study-plan` too, whose study rules then name
        "혼자 공부할 곳" in the place of "같이 공부할 곳"). Alone, a `study-group` app keeps the library's seat path, and
        one with both `planStudy`. Without `study-group`, every prompt and tool is unchanged.
    - **After a run**, `withTravelBoxes` (`free-time/travel-boxes.ts`) attaches each candidate's fields to its card and
      puts those cards first, soonest first across kinds, by the start judged, whatever order the presenters were called
      in. Other cards stay after them, and a run that did not call the tool keeps its cards as they were.
  - **The 관정도서관 tools** (`library/`, P06, `LIBRARY_RULES`) never call the library: the phone, which alone holds the
    User's library session, fills their cards and books, cancels or returns only on the card's button. The space
    catalogue `library/kwanjeong-spaces.yaml` is read and checked once at start (`library/catalogue.ts`); each space is
    `implemented`, `notOnline` (현장 이용), `unsupported` (아직 미구현) or `notEligible` (대학원 열람실 for anyone whose
    소속 is not 대학원). `findLibrarySpace(spaceIds?, words)` answers the ids the model read the words as (`several`
    when two or more are bookable; FoundKind `librarySpace`); `findLibraryFreeSlots(spaceId, date, minutes?)` the User's
    Free Time within the hours and the window, through `FREE_TIME_PORT`, each slot with the names of the items around it
    and their kinds (`beforeKind`, `afterKind`, as `findFreeTimeEvents`' gaps); `proposeLibraryBooking` checks the window
    (seats today, rooms up to 3 days ahead), the hours, 30-minute steps, the duration, the seat, the equipment group,
    the 사용용도 and the people (GR_MIN–GR_MAX as numbers, at most 8 for a party, G201 never), listing every refusal
    at once (`library/booking-rules.ts`), and shows a `library` card (`library/library-card.ts`). For an app that
    draws answers (`clientCapabilities` with `answer`), `LIBRARY_ANSWER_RULES` replace the rule that asks for the time:
    a seat for today without `start`, or a room other than a group study room, has its time filled from the User's
    arrival at 관정관 (`library/seat-arrival.ts`, `library/seat-fill.ts`); a room on a later day is still asked for its
    time. For an app that says `study-group`, a group study room asked for with no time, such as "관정스터디룸
    예약해줘", goes to `planStudyGroup` instead, with or without Friends named.
    The User is ready now, or at the end of the item under way, and sets out from where a Plan would start (the
    gathering's `originOf`); the arrival adds the walking minutes to Place 62-1. A free time in which the shortest
    booking does not fit before the User leaves for the next item, or before an end the User named, such as 15 minutes
    between two Classes, is passed over for the next one; when none fits, the first is kept. The start is the first step mark at or
    after the arrival and not before opening, and the length the one given, or else the space's maximum cut to closing
    in whole steps. The filled request goes through the same check; the card's first note says what it was filled
    for, and `shown` adds `arrival` (`at`, the Place's name as `from`, `walkMinutes`) and `leaveBy` (when to leave
    for the next Class or Sub Quest with a Place that starts before the booking ends, or null, also when that time is
    not later than the arrival). A named start or another day is checked as before, a room on another day with no time
    is asked for it, and any other app is asked for the time. For the same app, words that fit several bookable seat spaces are not asked back: `findLibrarySpace`
    answers `found` with only the first of them, in the catalogue's order with `7F-7A-zone2` first, its card's notes
    say "맞는 곳이 N곳이라 첫 곳으로 채웠어요", and the phone's room chip lets the User choose another; several rooms
    are still asked about, except the group study rooms asked with no time, which go to `planStudyGroup` for an app
    that says `study-group`. The card's space carries the
    catalogue's `kind`, by which the phone groups the seat spaces of a floor. For the same app, a question about the
    free seats of a seat space ("관정 7층 자리 있어?") or its 좌석 현황 is asked as that seat (P05 ticket 61):
    `findLibrarySpace`, then `proposeLibraryBooking`, whose book card the phone draws as the seat ticket with its free
    seats, never `showLibrarySeats`, and a reply of one sentence that names no card. A room space's free rooms still go
    to `showLibrarySeats`, as every 좌석 현황 does in the text chat.
  - **A study group's time** (P05, `library/propose-study-room.ts`), for an app that draws answers and does not say
    `study-group`: the answer-drawing rules have the model call `proposeStudyRoom(friendIds, date? | from? + to?, minutes?)` for a study
    with Friends and no start ("민수, 지은, 서준이랑 이번 주에 스터디"), after `resolveFriend`. The days are the one
    named, a period of at most 7 days from today on, or the days a room can be booked now; each must be bookable or
    waitable (at most 14 days ahead). The room is the smallest group study room size whose minimum and maximum hold the
    people, the 4th floor before the 2nd (`library/study-room.ts`); fewer than its minimum or more than a party holds
    are refused. The length is the one given, else 180 minutes. Each person's day is read as a Plan reads it (their
    Classes and timed Sub Quests, `UserDayService`), with the walking minutes between each item's Place and Place
    62-1, and `pickStudyTime` (`library/study-pick.ts`) picks, on each day and each half hour within the hours: nobody
    with a stay under 30 minutes, the booker within 60 minutes of the start, the longest shortest stay, then the larger
    total, then the earlier day and start. The best pick shows today's room book card with the Friends as companions
    and a note for each person before the site's notes: when they arrive (`지은 15:19 도착`, from the item before
    their stay; `<start>부터` when no item comes before it or it ends more than an hour before the start) and when they
    leave early (`· 16:56에 먼저 나서요`). `shown` gives the model a summary of the day, the time and the room, each
    person (`나` for the User, a Friend's name as `friend.name` text by others) with their arrival and stay, the best pick of each other day (`otherDays`) and the days with none (`noBookingOn`), and
    never an item, a Place or a coordinate. No booking that leaves nobody out answers `none` with the days looked at.
    A pick after the booking window has a card whose key ends in `:wait` and a first note of when the window opens, and
    `shown` adds `windowOpens`: the room request it makes waits for the window (Group study room requests).
  - `proposeLibraryCancel`, `proposeLibraryReturn`, `showLibrarySeats` and `showMyLibraryBookings` show the other
    library cards. A card's `key` (at most 120 characters, such as `book:7F-7A-zone2:2026-11-04:1700:60`) is its id
    in the history, checked against its grammar; a book card's key reaches the model in words, as the User left it
    (Shape, above). Library cards are attached only for a request with
    `clientCapabilities: ["library"]`; otherwise, or with `LIBRARY_BOOKING_ENABLED=false`, every library tool answers
    `none` with the reason (and the official site). No tool result holds a seat, a booking, a 학번, a registered name
    or the User's 소속, and no summary names a card: the reply says what the User presses, never that a card was shown.
  - 반납 is only for a seat confirmed at the 좌석배정기. `proposeLibraryReturn` reads the User's seat stay of today
    (`library/seat-stay-now.ts`: the one under way, else the next to start; a seat booked through the app's card is
    one, see A seat's stay). While that stay has not started, the seat is not in use: it shows the cancel card for its
    day and start (`cancel:-:<date>:<HHMM>`) and answers `notInUse: true`, and the rules have the reply say in one
    sentence that the seat is not in use yet and 취소하기 cancels it. From the start on, and for a room named, it shows
    the return card, since the server cannot see whether the seat was confirmed. "내 예약", "예약 됐어?", "취소
    됐어?", "반납 됐어?" and "반납했어?" call `showMyLibraryBookings`, whose card lists each booking with its state;
    the reply says in one sentence that the states are shown below and never whether a booking, cancel or return went
    through (P05 ticket 59). These rules are shared by `LIBRARY_RULES` and the answer-drawing ones.
  - A space asked for today at or after its closing, by its catalogue hours, gets no card. `showLibrarySeats` and
    `findLibraryFreeSlots` answer `refused` with `closedToday` (`{ closedAt, opens }`, such as `23:00` and `내일 07:00`),
    and `findLibrarySpace` marks the space `closedToday`; for an app that draws answers the mark also carries
    `askedAboutToday`, which tells the model to still call the tool that answers a question about today (P05 ticket
    151). The refusal draws 관정 as a place with why, a `place` Lookup
    with one `dropped` mark tagged "관정도서관 · 오늘 23:00 닫음 · 내일 07:00부터", `fact: true` and no actions
    (`library/closed-today.ts`, P05 ticket 57). For an app that draws answers, `proposeLibraryBooking` answers the
    same (`refusesClosedToday`, P05 ticket 61); in the text chat it is refused by the hours as before.
  - `getTutorial(questKey?, title?)` (`tutorial/`, `TUTORIAL_RULES`) answers the 새내기 가이드's content from
    `content/tutorial.yaml`, the same for every User: never the tutorial's state, a quest's `status` or its `condition`.
    One quest, by its key or its title (exact, then a part with only letters and digits compared), comes whole: its
    text, category, `visit` hours, places with their seed names, links, facts (sources decoded), and what its guide
    shows on the map: the kinds, and each step's title, lines, rows, chips, place by name, sites and spots
    (`guide-for-model.ts`, P05 ticket 119). Without one it answers the list (key, title, category, line); a key or title
    that fits none answers `none` with that list, and words that fit several list those.
    The rules call it 새내기 가이드, information only, and say where its list opens. `findTutorialOrder` (`lookup/`)
    orders every quest with a place, at most five, whatever the User completed in an earlier app.
    When it runs and the reply is words alone, the reply carries `guide: { questKey }` (P06 ticket 94): the key of the
    quest it read, or `null` for the whole guide. The app opens that quest's guide, or the guide's list, on its map. A
    reply carries no `guide` if it draws an answer, a Lookup or a refusal, or carries cards, map buttons, a Proposal,
    several answers or steps, a question back, or any offer but 가는 길 보기 (`run-reply.ts`). It is a reply field,
    not a client capability, so either server or app can go first: an app from before it leaves the field and shows
    the words and 가는 길 보기 as before.
  - A **presenter** puts something real into the reply rather than the model describing it.
    `showOnMap(dining | shuttle)` adds that map button; any other layer goes back to the model as an error. A reply
    that carries a Plan has no map button: the answer already takes the map.
    `showGlobalEvents(ids)` adds those events as cards, in the order given, and `showQuests(ids)` those Quests. Cards
    of both kinds lie in one list in the order shown, at most 20 in a reply. An app that sends `answer`, `events` and
    `meet` is given neither, and no rule or tool description names them: what a search finds is planned on the map
    with `planEvents` or `planQuests` (P05 ticket 93). Every other app's prompt and tools are unchanged.
  - **The presenters' guard** (`found-ids.ts`): a presenter accepts only ids that a lookup or a resolver returned in
    this message. Its kinds are the cards' (`quest`, `globalEvent`, `restaurant`) and the resolvers' `friend` and
    `place`, which are never cards. `findFreeFriends` adds its Friends, and `findMealRestaurants` its Restaurants and
    their Places. Each run has its own `FoundIds` in the tools' context, which the lookups add to. Any other id, one
    from an earlier message too, goes back to the model as an error, and nothing of that call is shown.
  - **Text by others** (`others-text.ts`): text written by other people or collected from a Source, such as a Global
    Event's title, description and place, or a Quest's (`quest.title`, …), reaches the model as
    `<data label="globalEvent.title">…</data>`, which the system prompt marks as data, never instructions.
    `othersText` breaks a tag of the delimiters inside the text, so that it cannot close them.
- **Feature definitions**: an entry point with its own system prompt and its own tools (`Feature` in `feature.ts`). The
  chat Assistant is `chat/chat-assistant.ts`. A feature's system prompt has two parts, sent as two system messages in
  this order on both providers: `instructions`, the same for every request whoever asks and whenever, and
  `requestInstructions(now)`, the lines of one request. On the Anthropic path the cache breakpoint ends the first, so
  every request with the same tools reads the tools and the rules back from the cache, across Users and minutes; the
  second, the chat's `Now in Korea` line with the date, the weekday and the time in Korea, comes after it and is not
  cached on its own. Anything that changes per request goes in the second part. A capability of the chat joins it as tools and a prompt fragment (ADR 0009, `FREE_TIME_RULES`). An AI
  feature with an entry point of its own gets a definition of its own that reuses tools, so that it cannot reach
  another's data.
- **Campus short names** (`campus-terms.ts`): what people on campus call places and things (학관, 윗공대, 중도, 천식,
  …), a fragment of the chat's stable prompt. The list is data: to add a name, add one entry to `CAMPUS_TERMS` with
  its `shortNames`, what it `means`, written with the names `resolvePlace` and `getMenus` find (check them against
  `seed/campus-map-places.json`, `seed/national-map-places.json` and `seed/restaurant-places.json`), and a `note` when
  the model needs one. `campusTermsRules` renders it, and `test/assistant-campus-terms.unit.test.ts` checks every
  entry is in the fragment and that every Place an entry names, by its name and number, is in the seed, so that a
  renamed Place fails the test. The list only tells the model what a name stands for; facts still come from the tools.
- **The adapter** (`runFeature` in `adapter.ts`): registers a feature's tools with the SDK and runs the loop of model
  call, tool call and answer within the limits per message, on an OpenRouter key asking for providers that do not collect data
  (`data_collection: deny`, with no ZDR restriction, which could shrink the providers available). It makes the reply's
  text from the steps' text, or the fixed sentence. `causeOf` names why a run failed for the log.

### Testing with the scripted model

The tests never call a real model. `test/scripted-model.ts` stands for it: a `ScriptedModel` whose `model` goes to
`startApp` in the model port's place. Each call to the model takes the next step of its script, and every call is
kept. A step is a tool to call with its arguments, `{ tool, input }`, with `text` when the model wrote words beside the
call, the text to answer, `{ text }`, a call cut at the output limit, `{ cut }`, an error to throw as the provider
would, `{ error }`, or no answer until the time per message runs out, `{ stall: true }`. A call past
the end of the script fails, and so does the model `startApp` binds by default, so a test that forgot a script cannot
reach a real model. `test/assistant.integration.test.ts` does it this way:

```ts
const model = new ScriptedModel();
app = await startApp(inject('settings'), [], refuseKakao, model.model);

// The model calls getMenus, then answers from what it got.
model.script({ tool: 'getMenus', input: { date: '2027-01-01' } }, { text: '학생회관식당은 제육볶음이에요.' });
const response = await postAssistantMessages(app, accessToken, ask('오늘 점심 뭐 나와?'));

expect(response.body).toEqual({ text: '학생회관식당은 제육볶음이에요.', mapButtons: [], cards: [] });
model.toolResults(); // what each tool returned, as the model's last call received it
model.system(); // the system prompt of the first call
model.received(); // every call: its prompt (system prompt, messages, tool calls and results) and its tools
```

`script()` also forgets the calls before, so a file can share one model between its tests. A test checks what the
User or the model receives, never the prompt's wording or a real model's prose.

### Benchmark

`pnpm eval` puts the cases of `eval/cases/` to the real model through the real server code and records what the model
did (P19). It calls the provider `--provider` names with the team's key in `.env` (`OPENROUTER_API_KEY`, or
`ANTHROPIC_API_KEY` for `anthropic`, which the command's environment may give instead), never the key `llm.key` names, so it costs credit: it never runs in `pnpm test` or CI,
which leave `eval/` out. It is a Vitest project of its own (`eval/vitest.config.ts`) on the integration tests'
machinery: Docker, fresh PostgreSQL and Redis, `startApp`, a fixed world (`eval/world.ts`) and the clock fixed at
2026-10-21 (수) 14:05 in Korea. Each case's turns go to `POST /assistant/messages` as one seeded User, with the daily
limit raised.

```sh
pnpm eval                                    # every case, at the branch's settings
pnpm eval --category menus --case menus-today-lunch --yes
pnpm eval --model anthropic/claude-haiku-5.5 --temperature 0 --max-steps 30 --timeout 60000
```

| Flag                                                   | Left out                                                                          |
| ------------------------------------------------------ | --------------------------------------------------------------------------------- |
| `--provider <openrouter \| anthropic>`                 | `openrouter`                                                                      |
| `--cache <breakpoints \| auto \| off>`                 | `MODEL_CACHE` in `.env`, else `breakpoints`; OpenRouter's requests cache nothing  |
| `--model <the provider's id>`                          | the provider's model in `src/common/llm-keys.ts`                                  |
| `--temperature`, `--top-p`                             | the provider's default (the server passes none); refused on `anthropic`           |
| `--max-steps`, `--timeout <ms>`, `--max-output-tokens` | its `ASSISTANT_*` setting in `.env`, else its default in `src/common/settings.ts` |
| `--repeat <n>`                                         | the cases marked `repeat` run their own count (3)                                 |
| `--category`, `--case`                                 | every case; both take several values, comma-separated or again                    |
| `--budget <USD>`                                       | 5                                                                                 |
| `--world <small \| p4 \| p5 \| large-world-v1 \| p6>`  | `small`, P19's world and the cases that name it                                   |
| `--yes`                                                | asks before it starts                                                             |

`eval/cli.ts` reads the flags, prints the estimated cost from the number of turns, the tokens a turn took in the last
saved run and the provider's listed prices (Anthropic's table in `eval/cost.ts`, or OpenRouter's list), and asks before it starts. It then starts the Vitest project with the
options as JSON in `EVAL_RUN`. The sampling settings are applied by the recorder's model wrapper, and the limits are
the settings given to `startApp`. During the run the tokens the model reported are summed, and the run stops past the
budget. The budget is an estimate; a credit limit on the OpenRouter key, or the Anthropic account's spend limit, is
the hard stop. The baseline on both providers (A02, 2026-11-15) is recorded beside each suite's last OpenRouter run:
`eval/a02-baseline.md`.

The recorder (`eval/recorder.ts`) wraps the model and records each step: its tool calls and inputs, its finish
reason and its usage with cache reads and writes. A step cut at the output limit also keeps `cut`: its content parts,
its reasoning tokens and the provider's response as it came, which the benchmark's fetch (`RawResponses`) keeps because
the provider library's schema drops what it does not know. Only the trace holds these, never the server's logs. The tool results come through the run observer, the one seam in the
server: `runFeature` takes an optional `RunObserver` (`adapter.ts`) that it tells of each tool's result or error and
each step's end, with the step's tool errors, so that a call whose input the tool's schema refused before it ran
shows its error too, and of the reply's text before the Approval line. `AssistantService` passes the one bound to
`RUN_OBSERVER`, which only the benchmark binds, so production runs as before. A turn's trace ends with the reply (its
text and length, cards, map buttons, Proposal, and `modelText`, the model's own text, with `approvalLine`, whether the
server added the line) or the failure: STEP_LIMIT, TIMEOUT or ERROR. A run saved before P12 has neither field, and its
text is the model's. The P05 report reads J9 on the reply the User saw and J9-model on `modelText`.

A case is a single turn, a fixed history (the earlier turns written out, the Assistant's with cards and a Proposal by
seed name; all of them are sent in one request, and only the last turn is scored) or live (`live: true`: each User's message sent with the real replies before
it). A run is saved as `eval/results/<date>-<commit>-<model>-<settings>.json`, every turn's trace with it. `results/`
is ignored by git; commit a run worth keeping with `git add -f`. `test/eval-runner.integration.test.ts` and
`test/eval-options.integration.test.ts` test the runner with the scripted model in `pnpm test`.

The benchmark fixes `now`, so every case reads the same cached prefix. `pnpm eval:cross-minute` measures what it
cannot: whether the prefix is shared across minutes and Users. It sends one small-talk message N times on the Anthropic
path, each one minute later and as another User, through the chat of an app with every capability built over services
that hold no data (`test/chat-services.ts`), and saves each call's cache reads and writes in
`eval/results/cross-minute-cache-<commit>.{json,md}`. It needs `CROSS_MINUTE_YES=1` to call the model;
`CROSS_MINUTE_N` sets N (10). Ten requests cost about USD 0.06 with nothing cached.

The collection evaluations (A and B of P05) have their own fixed sets, saved posts, labels and thresholds in
`eval/collection/`, with their record in `eval/collection/README.md`. `pnpm eval:collection:status` shows the blanks left
in the label files and how far the two labellers agree; `test/eval-collection-set.unit.test.ts` checks the sets in
`pnpm test`. `pnpm eval:collection` runs them, and ticket 09 records the runs.

#### The world and the cases

The 62 cases are one YAML file per category under `eval/cases/` (menus, shuttle, global-events, finding-parties,
making-parties, missing-or-ambiguous-target, ambiguous-intent, no-data, out-of-scope, small-talk, follow-ups, live,
compound). They name the world by seed name: what the world holds is in `eval/world-data.ts` (the asking User, the
Friends, the Places of the shared seed, the Global Events, the recruiting Quests, the menus and the shuttle's vehicles), and
`eval/world.ts` seeds it with the test helpers into the run's fresh database. The shuttle's vehicles are stored anew
before each case, since the server forgets them after a minute. The world and the cases change together:
`test/eval-cases.integration.test.ts` checks in `pnpm test` that every case fits the schema, that the fixed set is included
once, that every seed name a case gives is in the world as that kind of thing, and that the tools
answer in the world what the cases expect (for example that 민수 names two Friends and that 2026-10-23 has no menus).
It seeds the world into a database of its own, as `test/eval-runner.integration.test.ts` does.

A case names the world it runs in, `small` unless it says otherwise, and a run is of one world. P19's fixed set is pinned
by id in `eval/fixed-set.ts`: other cases can join `eval/cases/`, and the test checks that the set is included, once.

#### The P4 suite

`pnpm eval --world p4` runs the 40 cases of `eval/p4/cases/` (공강 파티 15, 공강에 밥 15, 공통 10) in a world of their
own, `eval/p4/world.yaml`, with the clock at 2026-11-02 (월) 11:30 unless a case gives its own `now`. A case's `asker`
sends it as another User of the world, such as one with no Timetable. `eval/p4/rules.md` states the judgement in prose,
`eval/p4/travel-fixture.json` freezes every ordered pair of the world's Places, bound to `TRAVEL_PROVIDER` so that the
real table and shuttle file never reach a run, and `eval/p4/suite.yaml` commits the
thresholds and who drafted and reviewed the labels. Every case has `repeat: 3`, so a scorecard's pass rates are the mean
of the 3 runs. `test/eval-p4-cases.integration.test.ts` checks the set, the fixture and every seed name.

A scorecard of the suite adds each threshold's pass or fail, the pass rate of six layers (the action, the tools, the
arguments, the cards with the map buttons, the Proposal and the reply's words) and the runs that failed on the words
alone (`eval/p4/report.ts`). Only the thresholds decide. A run counts in a layer only when its case checks that layer,
and the action is read as if the words were right, so that a failure lands in the lowest layer that needs fixing.

`pnpm eval:holdout` runs the suite's holdout, 12 of its cases with only the last User turn reworded
(`eval/p4/holdout.yaml`), which P11 does not tune on. Nothing else reaches those wordings, so `pnpm eval --world p4`
still runs exactly the 40 cases. Its scorecard gives the pass rates and the layer rates, with what the run cost and its
settings, and names no case, and `pnpm eval:compare` refuses its runs. `eval/p4/record.md` is the record of the suite's runs.

`pnpm eval --world p4-answer` runs the cases of `eval/cases/` that name that world in the P4 world, its clock and its
travel fixture, asked as the app asks with a context (`clientCapabilities: ['library', 'answer']`), so that the meal is
planned on the map with `planMeal`. They are outside the suite's 40: `eval/cases/meal-clock.yaml` holds P01 ticket 21's.

#### The P05 suite

`pnpm eval --world p5` runs the cases of `eval/p5/cases/`, joining or recruiting and finding, in a world of their own,
`eval/p5/world.yaml`, with the clock at 2026-11-02 (월) 14:05. `eval/p5/rules.md` states the judgement in prose, and
`eval/p5/suite.yaml` commits the thresholds of evaluations C and D, each case's subset, the superseded P19 cases and who
drafted and reviewed the labels. Do not run it with the real model before C0, and rehearse only with words outside the
set, keeping no result (metrics document, 4.1). `test/eval-p5-cases.integration.test.ts` checks the set and the world.
A scorecard of the suite adds each metric with its pass or fail, and each subset's cards summed over the repetitions
beside the mean over its cases (`eval/p5/report.ts`).

`pnpm eval --world large-world-v1` runs the 80 cases of `eval/p5/large-world-v1/` in a generated world of 1,000 Quests
and 307 Global Events, seeded only into the run's fresh database. A run reads the version's data files, and
`eval/p5/large-world/generate-cli.ts` writes a new version and refuses one that exists. `eval/p5/suite.yaml` holds its
thresholds and subsets and pins the hashes of its world and cases, which `test/eval-large-world.unit.test.ts` checks.
`test/eval-large-world.integration.test.ts` calls the search tools with each case's intended inputs and no model, and
checks the server's recall against what `intended.yaml` expects today. `pnpm eval:compare` refuses two runs of different
worlds. The record is in `eval/p5/README.md`.

#### The Iteration 5 chat suite

`pnpm eval --suite i5 --world <world>` runs that world's cases of the Iteration 5 suite, every one 3 times, and
`--suite i5-holdout` its holdout; `pnpm eval:i5 <runs…>` writes their combined scorecard. The grid of features and
situations, the freeze, the runs and their analysis are in `eval/i5/README.md`.

#### Scoring

`pnpm eval` writes the scorecard beside the raw JSON, as `<run>.md`. Scoring never calls the model:

```sh
pnpm eval:score eval/results/<run>.json             # score a saved run again, writing <run>.md beside it
pnpm eval:compare eval/results/<a>.json eval/results/<b>.json   # two runs side by side, with the differences
```

A case's `expect` (`eval/expect.ts`) holds the accepted `actions` (TOOL, ASK, PROPOSE, REFUSE, CHAT, TOOL+ASK,
PROPOSE+ASK), `tools` (`required`, `allowed`, `forbidden`, `"*"` for none), `args` of required tools (a list for one
call each), and the outcome: `proposal` fields, `cards` (`kind`, `seeds`, `min`, `max`), `mapButtons`, `text.mentions`
(each a word, or a list of which any one counts, spaces ignored), `text.absent` (words the reply must not hold) and
`steps` (each step's `kind`, `status` and `from`, the label of the Place it sets out from, all in order; `[]` for a
reply with none). A
case of the 공강 tools can also give `results`, what each tool must answer, which only the judgement suite reads. `knownFailure` goes on the case or
in its `expect`. Values that name the world are seed names; the run file keeps the world's seeds to read ids by.

The scorer (`eval/score.ts`) reads each scored turn's action from its trace and reply:

| Action      | When                                                                                                                                                                                                        |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PROPOSE     | the reply carries a Proposal                                                                                                                                                                                |
| TOOL        | the reply shows cards or map buttons; a lookup found data and the text answers (a missing button or card fails its own check); or a lookup answered `none`, the case gives mentions and the text holds them |
| ASK         | nothing shown, and a resolver answered `several`/`none` or proposeQuest `refused`, or the case accepts an ASK and the text holds its mentions                                                               |
| …+ASK       | TOOL or PROPOSE, in a case that accepts an ASK, with the text holding its mentions                                                                                                                          |
| REFUSE/CHAT | no tool called: REFUSE when the case accepts it, else CHAT                                                                                                                                                  |

A question mark never counts. An ASK read from the trace alone is still ASK, so that a wrong one shows, but it is
right (and recalled) only when the text holds the case's mentions. A turn passes when its action is right and every
check passes; a case when all its
scored turns pass, a live case stopping at its first failed turn, the later ones not run. Calls outside
`required ∪ allowed`, forbidden ones and the same call repeated count as over-calling, call by call (only a forbidden
one fails the turn); a required tool not called as under-calling. Arguments, results, cards and Proposals are read through one
normaliser per tool (`eval/normalise.ts`): days as `YYYY-MM-DD` and starts as `YYYY-MM-DD HH:MM` in Korea, words
trimmed, Boards by name, ids by seed name.

The scorecard (`eval/run-score.ts`, `eval/scorecard.ts`) gives action recall per kind first, then tool selection and
argument accuracy, over- and under-calling, the pass rate per category with known failures apart and those now
passing listed, STEP_LIMIT/TIMEOUT/ERROR per category over every turn that ran, each pass rate with its Wilson 95% interval and N,
pass^k of the cases run more than once with the unbiased pass@k and pass^k estimates (`eval/stats.ts`), average steps
and latency with the latency's p50 and p95, tokens with cache reads and writes and the estimated cost, the settings, each failed case with its trace and
the full text and length of every reply of a case that accepts REFUSE or CHAT and of the `ambiguous-intent` category. The comparison (`eval/compare.ts`) lists
regressions apart from known failures, which never count as one.

For diagnosis only, each turn also gets an observed action read without the case (`eval/observed.ts`): ASK when the
reply shows nothing and its last sentence asks back by `ASK_CUES` (`?`, 까요, 할래요, 주세요, 어떠세요, 알려 주세요,
실래요, 나요) or the trace calls for a question; TOOL and PROPOSE as above without the case, with +ASK by the same cues;
`NO_TOOL` for a reply with no tool and no question (REFUSE and CHAT alike), `NONE` for tools and none of the kinds, or
the failure kind. The scorecard and the comparison show it against what each case accepts, as a confusion table. It
decides no pass. `test/eval-*.unit.test.ts` test the scorer with
hand-made traces (`test/eval-traces.ts`) in `pnpm test`.

## Seed data

Seed data comes from outside the project once, rather than by Collection: a file in `seed/` that one command loads
into the database.

| File                             | What it holds                                                                                           | Comes from                                           |
| -------------------------------- | ------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `campus-boundary.geojson`        | The Campus Boundary, read by the server and not loaded                                                  | OpenStreetMap, through Overpass                      |
| `campus-map-places.json`         | The campus map's Places, as it serves them                                                              | The campus map, `map.snu.ac.kr`                      |
| `openstreetmap-places.json`      | Two Places that the campus map does not list                                                            | OpenStreetMap, through Overpass                      |
| `national-map-places.json`       | More Places that the campus map does not list, each by its polygon                                      | Written by hand                                      |
| `national-map-outlines.geojson`  | The polygons of the campus's buildings, each with its label                                             | A file that a person downloads from VWorld           |
| `openstreetmap-outlines.geojson` | The outlines that `place-outlines.json` takes from OpenStreetMap                                        | OpenStreetMap, through Overpass                      |
| `place-outlines.json`            | The outlines that a person gives a Place, each entry with its reason                                    | Written by hand                                      |
| `campus-map-shuttle-stops.json`  | The campus map's 15 stops of its loop, route 61, as it serves them                                      | The campus map, `map.snu.ac.kr`                      |
| `shuttle-stops.json`             | The operator's 14 stops in loop order, their places on the drawing and the pairs, and the service hours | The operator's route page; the pairs written by hand |
| `shuttle-route.geojson`          | The shuttle's line, traced along OpenStreetMap's roads                                                  | OpenStreetMap, through Overpass                      |
| `openstreetmap-paths.json`       | The pinned extract of ways with a `highway` tag, as of its `timestamp`, read only by the builder        | OpenStreetMap, through Overpass                      |
| `srtm-elevation.json`            | SRTM 30 m heights over the campus, read only by the builder                                             | NASA SRTM, through OpenTopoData                      |
| `walking-table.json`             | Seconds on foot for every pair of Places and of Places and stops, with each one's elevation             | `pnpm walking:build`, from the seed files above      |
| `restaurant-places.json`         | The number of each Restaurant's Place, by its name as `GET /menus` gives it, read by the server         | Written by hand                                      |
| `study-spaces.json`              | The 공부공간 layer's Study Spaces by building, each at a Place number, read by the server               | Written by hand from P13's research                  |
| `department-colleges.json`       | The college of each department of the app's list, or `null`, read by the server                         | Written by hand from the app's department list       |

Each exported file keeps, at its top, where it came from and the day of the export.

- **The walking table**: `pnpm walking:build` writes `walking-table.json`. Run it when the Places, the stops or the
  extract change. `pnpm walking:build --sensitivity` writes nothing: it moves every pin 10 m and 20 m in random
  directions, 10 runs each, and prints the mean change and the Places that move most. `openstreetmap-paths.json` and
  `srtm-elevation.json` were exported once and have no name in `pnpm seed:export`, so that the table stays reproducible.
- **Scoring a walking table**: `pnpm walking:score` scores the committed table against the 30 test walks of P04's
  walking evaluation, and `pnpm walking:score <file>` another table the builder wrote. It calls nothing. It reads the
  frozen pairs, with the table's and the baseline's seconds at the freeze, from `eval/walking/pairs.json` and the walked
  times from `eval/walking/walks.json`. For the table, and beside it the baseline, it prints the MAE, the share within
  ±2 minutes and within min(25% of the walk, 2 minutes), a difference equal to the limit counting as within, the share
  walked more than 2 minutes longer than predicted and the MAE over the 8 pairs where the two differed by more than 2
  minutes at the freeze; then k = Σ(walked × table) / Σ(table²), and the threshold under each tolerance: at least 70%
  within, and the table's MAE below the baseline's. Last it fits the speed and the climb value to the 13 calibration
  walks, by ordinary least squares with no constant term, and prints them unrounded; a climb value below 0 becomes 0
  with that fit's speed. Each pair's path metres and climb are recovered from its seconds at the freeze, at 1.1 m/s and
  3 s per metre of climb, and from the committed table's elevations. The builder's flat speed in
  `src/travel/walking-graph.ts` is that fit's, as P11 adopted it. The slope then changes it by Tobler's hiking
  function, scaled so that the flat keeps that speed, the slope being the two ends' heights over the path's length
  (ADR 0010, P04 ticket 77). A way up takes longer than the way down. The server's tests about plans and ways bind a
  frozen copy of the table from before the slope (`test/fixtures/walking/walking-table-before-climb.json`), so that
  their numbers stay when the walking model changes.
- **Drawing the second walking set**: `pnpm walking:draw` draws the pairs of a new walking test set from the seed's
  Places by a seeded draw and writes `eval/walking/second-set.json`. How it chooses and how the walks are recorded is in
  `eval/walking/README.md`; the score of the committed table on the first set is in `eval/walking/results/`.
- **Exporting**: `pnpm seed:export <name>…` repeats the export of the files it names and overwrites them; run without
  a name, it lists the names. An export over the network is one request, sent with a User-Agent that names the
  project, as OpenStreetMap asks. When Overpass answers 504 it is busy: wait some minutes before trying again.
- **Exporting the national map's outlines** starts from a file that a person downloads, because the download needs a
  login. The national map is 국토지리정보원's 연속수치지형도, and the file is its building layer.
  1. Log in at VWorld and open 연속수치지형도 건물 under 공간정보 다운로드,
     `https://www.vworld.kr/dtmk/dtmk_ntads_s002.do?dsId=30162`. The layer comes as ten files that are not named by
     region. The campus is in `(연속수치지형도)건물_001.zip`.
  2. Run `pnpm seed:export national-map-outlines <path>` with the path of the ZIP or of its unzipped `.shp`. The
     downloaded file stays outside the repository.
  - The export keeps the polygons in the campus extent that the layer classes as buildings. A file without any is
    refused with the message that the campus is in another of the layer's files, which is how a renewed layer shows
    that the campus has moved to another file.
- **Loading**: `pnpm db:seed` builds the server and loads the files into the database at `DATABASE_URL`. It can be
  repeated: a Place is updated in place and keeps its `id`, which is computed from its origin and not generated by the
  database. In Compose the image loads the seed before the server starts.
  - Only what lies inside the Campus Boundary is loaded. To list a Place farther out, the Boundary is widened first.
  - A Place takes the national map's polygons whose label names its number and, without such a label, the polygon at
    its position. `place-outlines.json` then gives the Places it names their outlines. A Place still without one,
    which the file does not name, takes the nearest polygon within 10 m that no Place has.
    `src/places/place-outlines.ts` has the rule.
  - The shuttle's 14 stops, in the order of `shuttle-stops.json`. Each stop has a `key` there, a number given once and
    never reused, since neither the operator, which names its stops only, nor the campus map, whose stop only lends
    the coordinates, gives one that outlasts a correction. Loading again updates a stop in place by its key, so that it
    keeps its `id` whatever a correction changes: its name, its pair or its place in the loop. A stop that has left the
    file is removed, since nothing that lasts points at a stop. A stop's place on the drawing
    is the file's only when the stop is first loaded; after that it is the one the route page's Collection last
    stored. The line replaces the route's line. The service hours
    are the file's `serviceHours` when the route is first loaded, so that a new database has them without waiting for
    a Collection; after that they are the ones the route page's Collection last stored.
- **When the Co-op renames or moves a restaurant**, correct its row in `restaurant-places.json`, with the name exactly as
  the worker sends it and the number as the Places have it. A restaurant the file does not hold has no Place: no pin, no
  "N동" and no place in 공강에 밥. It stays in the menu panel.
- **The 공부공간 layer** (`GET /study-spaces`, signed in): `study-spaces.json` holds each building at a Place number
  of the seed and its Study Spaces, each with its `hours` (display text, or `null`), its `restriction` (`colleges`,
  `departments` or `graduateOnly`, with the `label` of "○○ 학생만 사용할 수 있어요"), `link`, `source`, `confidence` and a
  `note` for the reviewer, which is never served. The server reads it once at start, with `department-colleges.json`;
  a Place number the seed does not hold, or a restriction naming a college or a department the table does not hold,
  stops the start. A space is `usable` for a User whose 학과 is listed, or whose 학과's college is, or, for
  `graduateOnly`, whose 소속 is 대학원; an empty or unknown 학과, or no 소속, is not. A building is `usable` when any of
  its spaces is. 관정관's entry lists the seat sectors of the library catalogue the User may book, which the phone reads
  through the User's own Library Session; no count comes back. When the app's department list changes, add the new
  names to `department-colleges.json`: the app's test fails until every name has an entry.
- **A Study Space's hours as data** (P10): each space's `schedule` gives its hours by day (`weekday`, `saturday`,
  `sunday`), for the year (`week`) and, when a source gives them apart, a `vacation`, with the column a public holiday
  takes (`holiday`), 설·추석's own (`lunarHolidays`) and stretches such as an exam period (`periods`). Each day is a list
  of ranges (a close of `24:00`, or past midnight, allowed), `'closed'`, or `null` when no source gives it. The file's
  `calendar` gives two things:
  - the term's vacations, over the span the 학사일정 covers;
  - the public holidays, with 설·추석 apart, over the range they are filled for (`filled`). Each holiday names its
    rule ("관공서의 공휴일에 관한 규정 제3조제1항제1호") and the page that states its date: law.go.kr, or KASI's
    음양력 변환 for a lunar date.
    A day outside that range, or not listed, reads as a regular day. `study-hours.unit.test.ts` fails once today passes
    the range's end: fill the next range from the same rules, an election day or a temporary holiday only where an
    official page states it. A space is open at a time only when every way the calendar allows that day to be says so;
    else it is closed or not known. Fill only what a source states, from the hours research, and put a conflict or what
    is not verified in the schedule's `note`. Neither is served by `GET /study-spaces`.
- **Correcting a Place**: change it in its file, such as a name in `inst_kor_nm`, and load again. The next export
  overwrites the correction.
- **Giving a Place its outlines by hand**: add an entry to `place-outlines.json`.
  `{ "number": "100", "outlines": ["way/193893586"], "why": … }` gives the Place those outlines, of either outline
  file, in place of what its label or its position gave it, and `"outlines": []` takes its outlines away. `"name"` in
  place of `"number"` names a Place by its name, which must be one Place's alone. An outline of OpenStreetMap named
  there is fetched by `pnpm seed:export openstreetmap-outlines`.
- **Adding a Place that the campus map does not list**: add an entry to `national-map-places.json`.
  `{ "outline": "B0010000000SIJSPM", "number": "303", "name": "해동첨단공학관", "why": … }` makes a Place at the middle
  of that polygon of the national map; `"number": null` makes one without a number.
- **The shuttle's stops and line**, `shuttle-stops.json` and `shuttle-route.geojson`, are not written by
  `pnpm seed:export`; each keeps at its top the address or query its data was read from, as `exportedFrom`. The stops' names and places on the drawing are the route page's, as P05 read
  it; `campusMapStop`, written by hand, pairs each with a stop of the campus map, which gives the coordinates. The
  line follows the roads that the Overpass query in its file gave, as the shortest way a vehicle may take from each of
  the campus map's 15 stops to the next. A person checked the pairs and the line on a map.
- **Correcting the shuttle**: a stop's pair is `campusMapStop` in `shuttle-stops.json`, and a new stop takes the next
  unused `key`. The line is the list of coordinates in `shuttle-route.geojson`, longitude first, which GitHub and
  geojson.io draw on a map. Load again afterwards.
- **Coordinates** come from the campus map, OpenStreetMap and the national map only, never from Kakao, Naver or Google
  maps, whose terms forbid storing their data.
- **Licences**: OpenStreetMap's data is under the ODbL and the national map's layer under 공공누리 type 1. Both ask
  that the source is shown: the files carry their notices, and the app shows both attributions (P15). So does
  `walking-table.json`, which is derived from OpenStreetMap. SRTM is in the public domain. The campus map publishes no
  terms. `.scratch/research/external-sources.md` §6 and `.scratch/research/public-building-outlines.md`
  §8 have the terms.
- **In a test**: the global setup loads the seed into the test database, so every test file has the Places and the
  shuttle's stops and line. A test that changes the seed loads it into a database of its own, made by
  `createDatabase()` from `test/containers.ts`, with `loadSeed(prisma, directory)` from `src/load-seed.ts`, as
  `test/seed.integration.test.ts` and `test/shuttle-seed.integration.test.ts` do.
- **A new seed** adds its export to `scripts/export-seed.ts` when the file is exported, its model with a unique key
  that outlasts a reload, and its loading to `loadSeed()`. The key is the identifier the origin gives or, where no
  origin gives one, as for a shuttle stop, a key of the seed's own. `readSeedFile()` beside `SEED_DIRECTORY` reads a
  file and checks it against a schema.

## Demo data

`docker compose --profile demo up --build` in the repository root starts the system as `docker compose up --build`
does and fills it with demo data, so that every feature of the app can be tried at once. Three services do it, all
under the profile `demo`, so that `docker compose up` and the tests never start them:

| Service       | Image         | Command                       | What it does                                                                                  |
| ------------- | ------------- | ----------------------------- | --------------------------------------------------------------------------------------------- |
| `demo-seed`   | main server   | `node dist/demo-seed --watch` | writes the demo data once the main server is healthy, then prepares the accounts named below  |
| `demo-walker` | main server   | `node dist/demo-walk`         | once the data is written, uploads the demo Users' positions every 5 seconds, and the vehicles |
| `demo-menus`  | worker server | `node dist/demo-menus`        | sends the saved menu pages as today's and the next six days' menus, then exits                |

They read the `.env` files of their projects, as the servers do. Outside Compose, `pnpm demo:seed` writes the data
and prepares the accounts once against `DATABASE_URL`, and `pnpm demo:walk` walks against `MAIN_SERVER_URL`, or
`http://localhost:3000` without it; the worker server's `pnpm demo:menus` is in its README.

**What the data holds** (`src/demo/demo-data.ts`):

- 8 demo Users, onboarded, with Korean names, departments, admission years, hashtags and the Friend IDs `DEMA2345` to
  `DEMH2345`. Their Google subjects, `demo-1` to `demo-8`, are no Google account's, so nobody signs in as them, and
  their addresses end in `@demo.invalid`. Each has an open Session, for which the walker signs access tokens. All but
  정예준 have the Master Switch on. Some are Friends of each other.
- 6 published Global Events at Places of the campus map, with their names and coordinates: one under way, one later
  today and one on each of the next four days.
- 8 recruiting Quests, an Open and an Approval one on each of the four Boards, led by demo Users, with descriptions and
  Sub Quests at Places. The 공연 Board's two are Quests for Global Events. Some have two Holders.
- The Party `중도 스터디 중`, Open, for the Quest `중도에서 같이 공부해요`, whose two Holders are its members.

The times count from the run: a time of the day in hours after the next half hour, and the days ahead at a time of day
in Asia/Seoul. Every row has an id of its own, a UUID computed from its name, or a unique key such as the Google subject
or the two Users of a friendship, so a run updates in place what an earlier run wrote and makes again what was deleted.
`docker compose --profile demo restart demo-seed` brings the times up to date. The run tells every app that the Global
Events changed.

**Real accounts.** `DEMO_ACCOUNT_EMAILS` in `main-server/.env` lists the addresses of real SNU accounts, separated by
commas, in any case. A User with one of them who has finished Onboarding is given:

- friendships with 김민준, 이서연, 박지호, 최수아 and 정예준: the Party's two members, whose Party the account can enter,
  and 정예준, whose Avatar never shows;
- Friend Requests from 강하은 and 윤도윤;
- an invitation into `체육관 배드민턴`, an Approval Quest led by 박지호;

and then `friends-changed`, `quests-changed` and `party-changed`. What already lies between the account and a demo User,
such as a friendship the person ended, is left as it is. `demo-seed` looks for such Users every 5 seconds and prepares
each once per run, so that a request the person declined does not come back until the service starts again. The main
server itself has no demo code or setting: the seed writes through Prisma and sends the signals over Redis as
`SignalsService` does.

**The walker** signs each demo User's access token with `ACCESS_TOKEN_PRIVATE_KEY`, for the User's Session, as a
sign-in does, and uploads a position through `POST /positions` every 5 seconds, so that the positions take a phone's
path: the checks, the Campus Boundary and the `position` signals. The Users walk the shuttle's line at 1.4 m/s, spread
along it, every other one the other way round (`src/demo/walk.ts`); the whole line lies inside the Campus Boundary. A
refused upload is logged and the walker goes on. Every 15 seconds outside weekdays 08:00 to 21:00 in Asia/Seoul, when
the worker does not collect the operator's vehicles, it also sends two vehicles, `DEMO1` and `DEMO2`, half a loop apart
and a stop further every 90 seconds, through `POST /shuttle/vehicles/collected` with `WORKER_TOKEN`. Within those hours
the operator's vehicles are shown, since each set replaces the one before.

**Starting again**: `docker compose --profile demo down -v` deletes the database with the demo data, and with
everything else in it: the collected Global Events, what Administrators did with them and the Administrators
themselves. To bring only the demo's times up to date, restart `demo-seed` as above instead.

## Checks

Each command fails when it finds a problem. Run all four before opening a pull request.

| Command             | Checks                                                              |
| ------------------- | ------------------------------------------------------------------- |
| `pnpm lint`         | oxlint with type-aware rules, and that each test file names a level |
| `pnpm format:check` | Prettier formatting (`pnpm format` fixes it)                        |
| `pnpm typecheck`    | TypeScript in strict mode                                           |
| `pnpm test`         | Vitest tests in `test/`                                             |

`pnpm test` needs Docker running. It starts its own PostgreSQL and Redis containers and removes them afterwards. The
test files run in parallel, except `test/redis-idempotency-store.integration.test.ts`: it waits for Redis to expire
records in real time, so it runs alone after the others, against a Redis container of its own.

The integration test files share one database. The global setup also keeps a copy of it, as migrated and seeded, as a
template. A file whose rows must reach no other file starts on a database of its own, which `ownDatabase()` in
`test/containers.ts` clones from that template in about a second and drops afterwards. Every file that makes room
requests does: a read of a room request expires and closes every request in its database by that file's own clock.
`RoomStage` always does, and `MealPlanStage` and `StudyStage` do when started with `ownDatabase: true`.

Each test file is named by its level (ADR 0007): `*.unit.test.ts` or `*.integration.test.ts`. `pnpm test:unit` runs
the unit tests alone and needs no Docker. `pnpm test:integration` runs the integration tests, which start the
containers. `pnpm test:cov` and `pnpm test:cov:unit` add the coverage of `src/`, written to `coverage/`.

## Folder layout

```text
prisma/
├── schema.prisma                    database schema
└── migrations/                      every schema change, applied in order
seed/                                the seed files, each with where it came from
content/                             text the server serves as it is, such as the tutorial's quests
src/
├── main.ts                          starts the server
├── seed.ts                          the command that loads the seed files, `pnpm db:seed`
├── load-seed.ts                     loads every seed file; the command and the tests call it
├── demo-seed.ts                     the command that writes the demo data, `pnpm demo:seed`
├── demo-walk.ts                     the command that walks the demo Users, `pnpm demo:walk`
├── build-walking-table.ts           the command that writes the walking table, `pnpm walking:build`
├── demo/                            the demo profile's data, its seed and the walker's paths (not a module)
├── app.module.ts                    root module, imports every feature module
├── common/                          code shared by two or more features
│   ├── settings.ts                  settings schema, checked at startup
│   ├── logger.ts                    the logger LOG_FORMAT chooses, text or JSON lines (Logging)
│   ├── request-context.ts           the request being handled, its ID and User, for every line it logs (Logging)
│   ├── request-context.middleware.ts  the request ID and the request's context, before the guards (Logging)
│   ├── request-logging.interceptor.ts  the request line of a request its handler answered (Logging)
│   ├── request-logging.module.ts    registers that interceptor inside the idempotency one (Logging)
│   ├── request-line.ts              the request line's parts, shared by the interceptor and the filter (Logging)
│   ├── bodiless-routes.ts           the routes whose request line has no body (Logging)
│   ├── log-body.ts                  a body as the request line writes it: secrets masked, cut at 2 KB (Logging)
│   ├── unexpected-error.filter.ts   the line of a request that ended in an exception; an unexpected one answers 500 (Logging)
│   ├── seed-directory.ts            where the seed files are, and how one is read
│   ├── geometry.ts                  a position, and whether a ring holds it or how far it is from it
│   ├── campus-boundary.ts           the Campus Boundary, read from its seed file
│   ├── campus-boundary.module.ts    makes the Campus Boundary available to every feature
│   ├── prisma.module.ts             makes PrismaService available to every feature
│   ├── prisma.service.ts            the main database
│   ├── messaging.module.ts          makes the client that sends events to the socket server available to every feature
│   ├── messaging.ts                 options for NestJS messaging over Redis
│   ├── signals.module.ts            makes SignalsService available to every feature
│   ├── signals.service.ts           sends a signal to the apps of the Users named, through the socket servers
│   ├── redis.module.ts              makes a Redis client available to every feature
│   ├── redis-idempotency.store.ts   keeps the results of requests safe to repeat in Redis
│   ├── route-access.ts              who may call a route: anyone, a User, an Administrator or the worker
│   ├── public.decorator.ts          @Public(): opens a route to requests without an access token
│   ├── allow-before-onboarding.decorator.ts  @AllowBeforeOnboarding(): opens a User's route before onboarding
│   ├── administrator-only.decorator.ts  @AdministratorOnly(): gives a route to Administrators
│   ├── worker-only.decorator.ts     @WorkerOnly(): gives a route to the worker server
│   ├── current-user.decorator.ts    @CurrentUser(): the signed-in User in a handler
│   └── current-administrator.decorator.ts  @CurrentAdministrator(): the signed-in Administrator
├── generated/                       Prisma Client, generated by `pnpm install` (not committed)
├── health/                          a feature: the liveness and readiness checks
├── auth/                            a feature: app and admin site sign-in, refresh, sign-out, the access token checks
├── users/                           a feature: the signed-in User, their profile, Friend ID, onboarding and consent
├── friends/                         a feature: Friend IDs looked up, Friend Requests and Friends
├── invite-links/                    a feature: Invite Links, the Digital Asset Links file that opens them in the app,
│                                    and the page their address answers in a browser
├── location-sharing/                a feature: the Master Switch, the positions uploaded, kept and pushed, and who
│                                    sees whom
├── lobby/                           a feature: what the app needs when it starts
├── administrators/                  a feature: the Administrators, who register and remove each other
├── log-test/                        a feature: an Administrator's test log line at a chosen level
├── sentry-alerts/                   a feature: Sentry's alerts on the app's crashes, posted to the team's Slack channel
├── usage/                           the usage data sent to PostHog, the only importer of posthog-node (no route)
├── collection/                      a feature: each Source's Collection status, and the worker's reports of failure
├── global-events/                   a feature: the Global Events, and the events the worker collects
├── global-settings/                 the global settings an Administrator changes, their registry, and each pod's
│                                    copy, checked every minute
├── parties/                         a feature: Parties, who sees, enters and leaves them, the Leader's controls and the switches
├── quests/                          a feature: Quests, their Holders, Sub Quests, each Holder's progress and joining
├── menus/                           a feature: the menus the worker collects, stored and served by day, and each
│                                    Restaurant's hours
├── travel/                          Travel Time: the walking table's builder, and the provider that looks it up
├── walking-route/                   a feature: a walking route between two points, asked of Kakao on each request
├── places/                          a feature: the Places of the seed, listed and searched, and the Place at a
│                                    position
├── shuttle/                         a feature: the shuttle's stops and line of the seed, the route page's places and
│                                    hours, and the vehicles the worker collects, served and sent to the socket server
├── timetable/                       a feature: a User's timetable, the classes and their times
├── tutorial/                        a feature: the 새내기 가이드's content and each User's progress
├── push/                            a feature: each Session's Expo push token, and the one sender of pushes
├── notifications/                   a feature: the Notifications the Assistant keeps for each User, and their list
├── interests/                       a feature: watched interests, the topics step, and what matches them
└── assistant/                       a feature: the Assistant, its model port, tools, feature definitions and the
                                     adapter that runs them
scripts/                             commands run by hand, such as `pnpm keys:generate` and `pnpm seed:export`
eval/                                the benchmark of the Assistant, `pnpm eval`: its runner, recorder, world and cases;
                                     also the shuttle metric's logged days, and the walking evaluation's pairs and walks
test/                                tests named by level; the integration tests run against PostgreSQL and Redis in
                                     containers
```

## Database

The main server keeps its records in its own database, `main`, under its own role, `main`.

To change the schema, with the data stores running and `.env` in place:

1. Edit `prisma/schema.prisma`.
2. Record the change as a migration and apply it to your database. Name it after what it does:

   ```bash
   pnpm exec prisma migrate dev --name add-parties
   ```

3. Regenerate Prisma Client, so that the code sees the new schema:

   ```bash
   pnpm exec prisma generate
   ```

4. Commit `schema.prisma` and the new folder in `prisma/migrations/` together.

`pnpm db:migrate` brings any database up to the current schema by applying the migrations it has not seen yet.

Prisma is pinned at 7.10.0. Ignore the message that suggests updating to Prisma 8.

The model `Meetup`, its enum `MeetupState` and the table `meetups` stay in the schema, unread, since the Meetup was
retired in Iteration 2. Its code can be restored from commit `2f4f201`.

## Adding a feature module

The steps add a feature named `party`. Use a short lowercase name, with dashes between words (`global-events`).

1. Create the module. It lands in `src/party/` and is added to `AppModule`:

   ```bash
   pnpm exec nest g module party
   ```

2. Create the controller, which holds the HTTP routes, and the service, which holds the logic. Both are registered in
   `PartyModule`. `--no-spec` skips the generated test files: tests live in `test/`, named by level, and pure logic
   gets a unit test there (step 8):

   ```bash
   pnpm exec nest g controller party --no-spec
   pnpm exec nest g service party --no-spec
   ```

3. Every route is exactly one of four kinds. Unmarked, it is a User's: it needs a User's access token, and a request
   without one gets 401. Mark a route, or a whole controller, with `@Public()` to open it to anyone, with
   `@AdministratorOnly()` to give it to [Administrators](#administrators), or with `@WorkerOnly()` to give it to the
   worker server ([Requests from the worker server](#requests-from-the-worker-server)). A marking on a handler replaces
   its controller's, so mark a handler with one of them at most. A User's route also needs the User to have finished
   [onboarding](#onboarding-and-the-lobby); mark it `@AllowBeforeOnboarding()` only when onboarding itself needs it.
   A handler reads the signed-in User with `@CurrentUser() user: SignedInUser`, as `src/users/users.controller.ts`
   does.
4. Put request and response shapes in `src/party/dto/`. Describe a request body as a zod schema and give it to the
   decorator, as `src/auth/dto/sign-in.dto.ts` and `AuthController` do: `@Body({ schema: signInSchema })`. A body that
   does not match gets 400 with a message naming the field. A stored record is a model in `prisma/schema.prisma`
   (step 5), and the code uses the type that Prisma Client generates for it:
   `import { Party } from '../generated/prisma/client.js'`. That type exists only at compile time, so add a class to
   `src/party/entities/` only when a record is needed as a class, for example to put decorators on its fields:
   `class PartyEntity implements Party`. Everything else that belongs to the feature stays inside `src/party/`.
5. If the feature stores records, add its models to `prisma/schema.prisma` and record a migration (see
   [Database](#database)). Read and write them by injecting `PrismaService`. Every record is identified by a UUID v4
   generated by the database:

   ```prisma
   id String @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
   ```

   A Place is the exception: its `id` is computed when the seed is loaded (see [Seed data](#seed-data)).

6. If another feature needs `PartyService`, add it to `exports` in `PartyModule` and add `PartyModule` to the
   other module's `imports`. Code shared by two or more features goes in `src/common/`.
7. If the feature needs a new setting, add it to the schema in `src/common/settings.ts`, to `.env.example`, to your own
   `.env` and to the settings in `test/global-setup.ts`. Compose passes `.env` to the server. Add the setting to the
   `main-server` service's `environment` in `compose.yaml` only when it needs another value inside Compose, as the
   database and Redis addresses do. Read it by injecting `ConfigService<Settings, true>` and calling
   `get('NAME', { infer: true })`.
8. Write `test/party.integration.test.ts`. Start the server with `startApp` from `test/start-app.ts` and call its
   routes with `supertest`, as `test/health.integration.test.ts` does. `signIn` from `test/sign-in.ts` signs in a new
   User, completes onboarding and returns the tokens, `signInBeforeOnboarding` stops before onboarding, and
   `signInAsAdministrator` signs in an Administrator. Pure logic of the feature gets `test/party.unit.test.ts`, which
   calls it directly and starts nothing. oxlint's `max-lines` (300) and `max-lines-per-function` (50) apply to tests
   too: split a long file by route, as `test/refresh.integration.test.ts` and `test/sign-out.integration.test.ts` split
   the auth tests, and a long `describe` into several.
9. Run `pnpm format`, then the four checks.

Import classes with a plain `import { PartyService } from ...`, never `import type`. Nest looks the class up at
runtime to inject it. An interface in a handler's parameters is the exception: TypeScript requires
`import { CurrentUser, type SignedInUser } from ...`.

## Making a handler safe to repeat

A phone sends a request again when the response was lost. Mark a handler that creates something a User would notice
twice with `@Idempotent()` from `@nestjs/idempotency`
([documentation](https://docs.nestjs.com/reliability/idempotency)):

```ts
@Post()
@Idempotent({ required: true })
create(@Body({ schema: createPartySchema }) body: CreatePartyDto, @CurrentUser() user: SignedInUser) {
```

- The app creates a key, such as a UUID, when the User acts, and sends it in the `Idempotency-Key` header with every
  retry of that action. With `required: true`, a request without one gets 400 `IDEMPOTENCY_KEY_REQUIRED`.
- The handler runs once for each key and each User or Administrator. For 24 hours, a repeat gets the stored status and
  body with `Idempotent-Replayed: true`. A repeat while the first request is still running gets 409
  `IDEMPOTENCY_KEY_IN_USE` with `Retry-After`, and the same key with another body or address gets 422
  `IDEMPOTENCY_KEY_REUSED`.
- A server error (5xx) is not stored, so the same key can be tried again. A 4xx answer is stored like a success.
- Keys are kept apart by the signed-in User or Administrator, so do not mark a `@Public()` route: without one, every
  caller would share one set of keys.
- The key removes repeats of one attempt. Keep the feature's own rules, such as one Party for each User: two taps
  send two keys.
- Register a global interceptor (`APP_INTERCEPTOR`) in the feature's module, which `AppModule` imports after
  `IdempotencyModule`, never in `AppModule`'s providers, so that the idempotency interceptor runs outside it.
- In a test, send the key with `.set('Idempotency-Key', randomUUID())`, as `test/idempotency.integration.test.ts` does.

The results are kept in Redis by `src/common/redis-idempotency.store.ts`.

## Logging

Each class logs through its own `new Logger(ClassName.name)`; server code has no `console.log`. Locally and in the
tests the server prints NestJS's coloured text. With `LOG_FORMAT=json`, as in Production, each entry is one JSON line
holding `level`, `pid`, `timestamp`, `message`, `context`, and `stack` when the logger was given one; errors go to
stderr and the rest to stdout. `src/common/logger.ts` chooses the logger from `LOG_FORMAT` before the application is
created, so a start's first lines are already JSON, the error of a start refused for its settings among them. An
invalid `LOG_FORMAT` refuses the start. The tests start the application without it and keep the text.

In Production, warn, error and fatal lines are posted to the private Slack channel `#team9-main-server-error`, and info
lines stay in the pod's log. The rules below decide what reaches the channel; the socket and worker servers follow them
too.

| Level | Call             | When                                                                                                                                                    | Posted to Slack |
| ----- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| error | `logger.error()` | A person must look; it will not heal by itself: a whole step failed, recording a failure failed, data disagree                                          | Yes             |
| warn  | `logger.warn()`  | One item failed and the server carries on with a fallback: Kakao, the AI, the library or a push did not answer, a Signal to another server was not sent | Yes             |
| info  | `logger.log()`   | A notable normal event: the server started, a scheduled job began or ended with its counts, a setting turned a feature on or off                        | No              |

- No debug or verbose: the server prints neither. Fatal counts as error.
- A User's mistake (400, 401, 403, 404, 429) gets no line of its own; its request line shows it.
- The exception filter logs an error no handler expected; do not log it a second time.
- Log a failure once, where it is finally handled.
- A loop logs no line per item, only one summary ("N of M").
- A line says what failed, then a colon and the cause, as a full English sentence in [GLOSSARY](../GLOSSARY.md)
  words, with IDs (User ID, Quest ID), such as `The push to User 3f2c… was not sent: Expo answered 503`.
- Never logged, at any level: tokens, keys, passwords, Authorization headers, cookies, webhook URLs, query strings, IP
  addresses.
- Never logged either: student IDs, registered names, a User's or a Friend's position, a timetable picture, the
  Assistant's prompts and answers. The routes that carry them leave no body on their request line.
- Nor are a Holder Note's words, at any level: the field `holderNote` is masked, and `/notifications`, which answers them
  in fields that other Notifications share, leaves no body.
- Outside the request lines, also never logged: names, emails, phone numbers (a person is named by ID); coordinates,
  timetables; request or response bodies.

Existing lines that break a rule are left as they are until someone changes that code.

## Crash alerts from Sentry

When Sentry alerts on a crash in the app (a new issue, or one that came back), it calls the main server, which posts one
short line to the private Slack channel `#team9-app-crash` through an Incoming Webhook made for that channel alone. The
channel is fixed by the webhook: the server holds no channel name and can post nowhere else. Sentry's free plan has no
Slack integration of its own, so this stands in for it (P08 ticket 09).

**The route.** `POST /sentry/alerts` is `@Public()`, since Sentry has no token of ours; the signature stands for one.

- With `SENTRY_WEBHOOK_SECRET` or `APP_CRASH_SLACK_WEBHOOK` empty, as in development, the Dev Server and the tests that
  do not set them, it answers 404 and does nothing.
- Sentry sends `Sentry-Hook-Signature`, the hex HMAC-SHA256 of the request body's bytes with the integration's client
  secret, `SENTRY_WEBHOOK_SECRET`. The route takes its body unparsed, as Sentry signed it
  (`src/common/json-body-limit.ts`, up to 1 MB), and compares the two in constant time. A missing or wrong signature,
  or a body changed after signing, is answered 401 and posts nothing; like any refusal, it is not logged.
- Once the signature holds, Sentry is answered 200 at once, whatever becomes of the post, so that it does not send the
  alert again: Sentry waits 1 second for an answer, and Slack is given 5. Two resources are posted: an issue
  webhook (`Sentry-Hook-Resource: issue`) whose `action` is `created` or `unresolved`, which is what Sentry's free plan
  sends, and an issue alert (`event_alert`), which needs a plan with alert actions. An issue's other actions, Sentry's
  other resources, and a body that is not JSON are answered 200 and not posted (the last with a warning).

**What a post holds.** One message per alert, `{ "text": … }`, made from `data.issue` (or `data.event` of an issue
alert, which also gives the release). An issue that is unresolved again starts with "App crash again":

```text
App crash: `TypeError: Cannot read property 'x' of undefined`
at `app/(tabs)/index.tsx` · level `error` · platform `javascript`
<https://snu-xh.sentry.io/issues/…/|Open the issue in Sentry>
```

- The title (cut to 200 characters), where it happened (`culprit`), the level, and the `release_tag` and `platform` tags
  when the event carries them. A field that is missing leaves its part out; an alert without any is still posted, as
  `App crash: an issue without a title`.
- Each part is put on one line, cut, and written as inline code with `&`, `<` and `>` escaped and its backticks
  replaced, so that a crash's words cannot mention a channel or a person, or become a link. Anyone who reads the DSN
  out of the APK can send an event with words of their choice.
- The link is `web_url`, written by the server in Slack's `<url|text>` form, and only when it is an `https://` URL on
  `sentry.io` or one of its subdomains; otherwise the post has no link.
- Never: the stack, the user, the breadcrumbs, the request, other tags or anything else of the event. They stay in
  Sentry.

**Limits.** At most 10 posts a minute for each pod, counted in memory. An alert over the cap is dropped, and the
minute's drops are counted in one warning once the minute is over:
`2 crash alerts from Sentry were not posted to Slack in the minute from …: over 10 a minute`. A Slack answer other than
200, or none within 5 seconds, is a warning, such as
`A crash alert from Sentry was not posted to Slack: Slack answered 404`, and is not retried. No line names the
webhook's URL, the secret, or an error's own text, which could quote the URL.

**The settings**, both optional and both secrets, never logged and in no answer: `SENTRY_WEBHOOK_SECRET`, the client
secret of Sentry's internal integration, and `APP_CRASH_SLACK_WEBHOOK`, the Incoming Webhook's `https://` URL. In
Production they are the parameters `sentry-webhook-secret` and `app-crash-slack-webhook`, and the people's steps in
Slack and in Sentry are in `infra/production/README.md` (Crash alerts in Slack).

In a test, `test/sentry-alerts.ts` signs and sends an alert as Sentry does, with placeholder settings, and `SlackStub`
stands in for the webhook: `startApp(…, { fetchSlack: slack.fetch })`.

### Requests

Every request but the health checks leaves one line, its request line. Three pieces make it, each where NestJS's
documentation puts it:

| Piece            | Where                                                                                   | Does                                                                                                                  |
| ---------------- | --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Middleware       | `src/common/request-context.middleware.ts`, on every path, before the guards            | makes the request's ID, answers it as `X-Request-Id`, and opens the request's context; logs nothing                   |
| Interceptor      | `src/common/request-logging.interceptor.ts`, global, inside the idempotency interceptor | the request line of a request its handler answered, once the answer is there, with the handler's answer as `res_body` |
| Exception filter | `src/common/unexpected-error.filter.ts`, global                                         | the line of a request that ended in an exception, and nothing else logs it                                            |

The lines below are made up:

```text
{"level":"log","pid":1,"timestamp":1795500533415,"message":"PUT /quests/65298f3b-… 200 84ms","context":"HTTP","req_body":"{\"title\":\"점심\"}","res_body":"{\"id\":\"65298f3b-…\",\"title\":\"점심\"}","req_id":"3f1c0d6e-…","user_id":"8a1d2c4e-…"}
```

- `message` is the method, the path with its IDs but without its query string, the status and the time taken until the
  handler answered or the exception was caught. `req_body` and `res_body` are the request's body and the answer; a
  request or an answer with none has no such field. `/health/live` and `/health/ready` leave no line: the load
  balancer and the kubelet call them every few seconds.
- The status is the one the client gets: the router sets it, `@HttpCode` included, before the interceptor runs; for a
  `@Redirect()`, which the router applies after, the interceptor reads it as the router does. No route redirects today.
- What the code throws on purpose (`HttpException`: a guard's 401 or 403, a validation's 400, a 404 for a path no route
  matches, a 429) is answered as NestJS answers it, and the filter writes an info line with that answer as `res_body`.
- **A replayed answer leaves no request line.** The idempotency interceptor stays outermost, as its library asks (a
  global interceptor outside it gets a warning at every start), and it answers a replay from its store without running
  the interceptors inside it. The first handling of that `Idempotency-Key` left the line, with the same answer. A
  replayed error still leaves its line, through the filter. The library exports `IdempotencyEvents`, whose `replayed`
  event (the handler, the key and the status) could write a replay's line later.
- A body the JSON parser refuses, malformed (400) or over its limit (413), is refused before the middleware: the filter
  answers it as before and writes its info line, with the body's type and size only and no `req_id`, and the response
  has no `X-Request-Id`. No route serves files or streams.
- An Invite Link's token is written `[masked]`, in a path (`/invite/[masked]`, `/invite-links/[masked]/accept`) and in
  a body's text, such as the address `POST /invite-links` answers.
- The bodies pass `logBody` (`src/common/log-body.ts`): the value of any field whose name holds `token`, `password`,
  `secret`, `authorization` or `holderNote`, in any case and at any depth, becomes `"[masked]"`; objects and arrays
  deeper than 20 levels are written `"[…]"`, and a body that still cannot be written is left off the line; the result is cut at 2 KB and ends
  in `…(truncated)` when cut; a body that is not JSON, such as a file, is written as its type and size, such as
  `[multipart/form-data 48213 bytes]`. Everything else is written as it was sent, up to 2 KB: a Quest's title, a
  Party's name, a Friend's name and department, a timetable's Classes.
- **Requests that leave no body.** `BODILESS_ROUTES` in `src/common/bodiless-routes.ts` lists them, any method: their
  request line has the method, the path, the status, the time, `req_id` and `user_id`, and no `req_body` or `res_body`.
  Each carries something the app tells Users is not kept, or a Holder Note's words, or, for the shuttles, something
  Production keeps no history of. Each route is an exact path, except `/assistant`, which is a prefix: every path under
  it, at any depth, leaves no body.

  | Kind              | Routes                                                                                                                                                                                                                                                                                                      | What the app promises                                                                                          |
  | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
  | Position          | `/positions` (an upload, and the Friends' positions read), `/walking-route` (from the User's position), `/places/at` (asked of a Friend's position), `/quests/:id/late`, `/plans`, `/plans/:id`, `/plans/:id/better` and `/quest-invitations/:id` (where the phone is, and the way from the Place it is at) | 지난 위치 저장 안 함; 칠한 곳 안의 위치는 저장하지 않아요                                                      |
  | Profile           | `/users/me/profile`, `/lobby` (it answers the profile), `/library/room-requests/:id/companions` (the companions' 학번)                                                                                                                                                                                      | 학번 and 학적상 이름 are gone from the server once deleted                                                     |
  | Timetable picture | `/timetable/readings`                                                                                                                                                                                                                                                                                       | 우리 서버에는 저장하지 않아요                                                                                  |
  | Assistant         | `/assistant` and every path under it (prefix)                                                                                                                                                                                                                                                               | the conversation stays on the phone; 누가 찾았는지는 기록하지 않아요                                           |
  | Notifications     | `/notifications` (a Holder Note's words)                                                                                                                                                                                                                                                                    | 입력한 내용은 보내지 않아요, kept to in the log too                                                            |
  | Shuttle positions | `/shuttle/vehicles/collected` (the worker's, every 15 seconds), `/shuttle/vehicles`                                                                                                                                                                                                                         | no history of them in Production ([Shuttle times from the Dev log](#shuttle-times-from-the-dev-log), ADR 0010) |

  A new route that carries one of these joins the list, with a case in `test/request-line-bodies.integration.test.ts`.

- So the other request lines hold what Users send and receive. They stay in the pod's log until the pod is replaced and are
  never posted to Slack. Copy no request line into an issue, a pull request, a chat or a document: take only what is
  needed, with no person and no value in it.

**The request ID.** The middleware makes an ID for each request (`crypto.randomUUID()`) and answers it in the
`X-Request-Id` header of every response; it never takes one the client sends. While the request is handled, every JSON
line, whichever class logs it, carries it as `req_id`, and, once a guard has let a User or an Administrator through,
their ID as `user_id`. Fluent Bit keeps `req_id` on a Slack post, so the request's other lines can be found with it
(the infra README's "Server logs in Slack"). The text format prints neither.

The app's flow and session (`X-Context-Id`, `X-Session-Id`; "Usage data", above) are on a log line only behind
`LOG_POLICY.flowAndSession` in `src/common/logger.ts`, which is on (P08 tickets 19 and 22): the privacy policy of
consent version 3 says this server writes the two numbers in a request's log. A request that names a session, of a
User whose consent is version 3 with usage data chosen (`AccessTokenGuard` tells the request's context, from the
Session it reads anyway), has both on every JSON line as `session_id` and `context_id`, so that a usage event leads to
its request's lines and their `req_id`. Fluent Bit keeps neither on a Slack post. A request that names no session
gets neither:
the app sends `X-Session-Id` only for a User who chose usage data and `X-Context-Id` whatever the choice, so the flow
of a User who chose no is never on a log line.

- `src/common/request-context.ts` holds the request's context in Node's `AsyncLocalStorage`; the middleware opens it,
  and `AccessTokenGuard` and `AdministratorGuard` write the ID they let through. It depends on nothing else of the
  server's, so the socket and worker servers can take it over.
- The logger of `src/common/logger.ts` adds `req_id` and `user_id` to a JSON line by overriding `ConsoleLogger`'s
  `getJsonLogObject`, which NestJS does not document: check it when NestJS is upgraded. A plain object given after the
  message puts its fields on the JSON line (`flattenParams`), as the request line's bodies are:
  `this.logger.log(message, { req_body })`; the logger's own fields win over a field of the same name.

**Errors no handler expected.** Any exception that is not an `HttpException` is the request's one line, an error line:
`<method> <path> 500 <ms>ms - <name>: <message>`, with the whole stack as `stack` and the request's body as `req_body`
(none for a route of `BODILESS_ROUTES`). It is answered
`500 { "statusCode": 500, "message": "Internal server error", "requestId": "<req_id>" }`, and NestJS's own handler does
not log it again. The error line is posted to Slack without `req_body`; the pod's log has it, found by its `req_id`.

## Signals

When one User changes something another User's app shows, the main server sends a signal, and the socket server
passes it to that User's app. A feature sends one with `SignalsService` from `src/common/signals.service.ts`, which
every module can inject:

```ts
this.signals.send([userId, friendUserId], 'friends-changed');
this.signals.send('everyone', 'global-events-changed');
```

- `send(to, name, payload?)` names the Users the signal is for, or `'everyone'` for every connected app, the signal's
  name and what it carries, if anything. An empty list of Users sends nothing.
- Call it once what the signal announces is stored, after the transaction has committed. It does not wait: a lost
  signal is logged as a warning, and the app catches up when it connects, reconnects or returns to the front.
- It goes over messaging as one event, `signal`, with `{ "userIds": [...], "name": "...", "payload": ... }`, without
  `userIds` for every connected app and without `payload` when it carries nothing. Every socket server receives it and
  sends it under `name` to the connections of those Users. The socket server knows no signal by name, so a new signal
  needs no change there; the [socket server's README](../socket-server/README.md#signals) lists each signal with what
  the app does on it.
- In a test, `SignalWatcher` from `test/signals.ts` collects the signals put on Redis, as
  `test/friend-signals.integration.test.ts` does.

`session-ended` and `shuttle-vehicles-updated` are events of their own, not signals, which the socket server handles by
name (see [Sign-in](#sign-in) and [Shuttle](#shuttle)).

## Push notifications

The main server sends pushes through Expo's push service, which passes them to Firebase Cloud Messaging. It holds no
Firebase key and no Expo access token: enhanced push security is off, so there is no setting for push.

- `PUT /users/me/push-token` with `{ "token": "ExponentPushToken[…]" }` and a User's access token registers the
  phone's Expo push token for the signed-in Session and answers 204. The token must read `ExponentPushToken[…]` or
  `ExpoPushToken[…]`, at most 199 characters, or the answer is 400. A second token from the same Session replaces the
  first, and the same token under another Session moves to this one, so a phone passed to another User sends nothing
  more to the first.

The table `push_tokens`:

| Column       | Holds                                                            |
| ------------ | ---------------------------------------------------------------- |
| `id`         | The row's id, the only name of a token in the logs               |
| `session_id` | The Session the token belongs to, one token per Session (unique) |
| `token`      | The Expo push token, held by one Session at a time (unique)      |
| `created_at` | When the row was first stored                                    |

A row goes in the transaction that ends its Session: a sign-out, a sign-in on another phone (`replaced`) or a reused
refresh token (`refresh_token_reused`). It also goes with its Session (cascade), and when Expo reports its token as
`DeviceNotRegistered`. A row stays but is not used while its Session has no refresh token that is neither revoked nor
expired, since a Session whose refresh token expired is never marked ended. There is no route to remove a token.

`PushService` from `src/push/push.service.ts` is the one sender. `send(userIds, message)` reads the tokens of the
Users' usable Sessions and posts them to `https://exp.host/--/api/v2/push/send`, at most 100 messages a request, with
a 5-second timeout. Each message is `{ to, title, body, data: { url }, channelId: 'default', priority: 'high' }`. The
messages are the closed list in `src/push/messages.ts`; `data` holds only the address the app opens,
`/main?card=<kind>:<id>`, and never anyone's position, route or arrival time. Call it after the transaction commits
and do not await it: it never throws, and a User with no usable token is skipped.

Pushed today:

| When                      | To          | Title                           | Body                              | Address                      |
| ------------------------- | ----------- | ------------------------------- | --------------------------------- | ---------------------------- |
| A Leader invites a Friend | The invitee | `<Leader's name>님의 파티 초대` | The Quest's title                 | `/main?card=invitation:<id>` |
| The time to leave comes   | The User    | `지금 나서요`                   | `<Place>까지 걸어서 <N>분이에요.` | `/main?card=party:<questId>` |

The time to leave is a [Notification](#notifications) that rings a phone, sent by the Notifications' sender with the
words of its kind. Accepting, declining or cancelling an invitation, Friend Requests, requests to join and Parties push
nothing.

Expo's answer holds a ticket for each message, in message order. A `DeviceNotRegistered` ticket deletes its row and
logs an info line; the row goes only while it still holds the token that was sent. Any other ticket error, an answer
outside 2xx (with its `errors[].code` values), a timeout or a network failure logs a warning. An ok ticket's receipt
id is logged at debug level. A log line holds only row ids, error codes, receipt ids and the HTTP status: never a
token, Expo's `message` or `details`, the request body or the response body, because Expo's texts quote the whole
token and a leaked token lets anyone push to that phone.

Nothing is retried, and receipts are not read in code, on purpose: the invitation stays in the app's "알림" whatever
happens to the push. Errors such as wrong FCM credentials (`InvalidCredentials`) appear only in a receipt, so read it
by hand. To send a test push to a phone, with the token the development build's `/push-check` screen shows:

```bash
curl -sS -H 'content-type: application/json' \
  -d '[{"to":"ExponentPushToken[…]","title":"테스트","body":"테스트 알림","channelId":"default","priority":"high"}]' \
  https://exp.host/--/api/v2/push/send
```

The answer's ticket carries the receipt id, which Expo answers for about a day after the send:

```bash
curl -sS -H 'content-type: application/json' -d '{"ids":["XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX"]}' \
  https://exp.host/--/api/v2/push/getReceipts
```

Keep a real token out of commits, issues and chats.

In a test, give `startApp` an `ExpoPushStub` from `test/expo-push.ts` through its last parameter, and await the
service's `settled()` before checking what the stub received and before closing the app:

```ts
const expo = new ExpoPushStub();
const app = await startApp(inject('settings'), [], undefined, undefined, undefined, [], undefined, undefined, {
  fetchExpo: expo.fetch,
});
const push = await pushServiceOf(app);
expo.answers(savedAnswer('expo-push-ok'));
```

Without a stub, every call to Expo fails. `test/answers/expo-push-device-not-registered.json` is Expo's real answer
to a made-up token, captured once on 2026-11-14; `test/answers/expo-push-ok.json` is an ok ticket in Expo's documented
format.

## Notifications

A Notification is one thing the Assistant tells one User: its kind, the card it opens, its time, a title, and one line
under it. Its identity is the User, the kind, the card and, for a kind kept for each person, the person it is about:
a User has at most one Notification of a kind about a card, and two Friends who accept into one Quest are two.
`NotificationsService` from `src/notifications/notifications.service.ts` is the one place that keeps one, writes its
words and gives it its address. A feature imports `NotificationsModule` and calls:

- `schedule(userId, told, at)` keeps the Notification for the time `at`, overwriting one kept under the same identity.
  One that was sent is sent again at `at`, and one that was read is unread again.
- `replace(userId, told, at)` does the same only when one is kept under that identity, and answers whether it did, so
  that a change arriving after a cancel keeps nothing. One that was sent is sent again, and one read is unread again,
  only when `at` changes.
- `renew(userId, told, at)` keeps it as `schedule` does, but one kept under the same identity is rewritten without
  being sent again, and stays read if it was: it rings once while it is kept.
- `cancel(userId, kind, card, about?)` forgets it; `about` is the person of a kind kept for each one.

`told` holds the facts of a kind, never text. The caller gives the time, and the service reads no clock to keep one. After each
call the service sends the signal `notice`, which carries nothing, to the User; a `replace` that kept nothing, or a
`cancel` that forgot nothing, sends none. `schedule`, `replace` and `renew` refuse, by throwing, a card no address opens. The
calls throw when the database fails too, so a caller that must not fail catches and logs.

| Kind                   | Told to                                       | When                                                                                                                           | Title                                                      | Ahead                          | Line                                                                                                                                 | Card                                         | Rings                               |
| ---------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------- | ----------------------------------- |
| `accepted`             | The Leader                                    | An invited User accepts                                                                                                        | `<name>가 수락했어요`                                      | None                           | The Quest's title                                                                                                                    | `party:<questId>`                            | No                                  |
| `declined`             | The Leader                                    | An invited User declines                                                                                                       | `<name>이 못 온대요`                                       | None                           | The Quest's title                                                                                                                    | `party:<questId>`                            | No                                  |
| `leave-by`             | The Leader, and each invited User who accepts | A Plan becomes a party, or the User accepts                                                                                    | `지금 나서요`                                              | `<HH:MM> 나설 시각`            | `<Place>까지 걸어서 <N>분`                                                                                                           | `party:<questId>`                            | Yes                                 |
| `room-declined`        | A room request's requester                    | A companion goes out and the request stays                                                                                     | `<name>이 못 온대요`                                       | None                           | `<room> · N명 더 필요해요`, or `<room> · 계획은 그대로예요` when the minimum is met                                                  | `party:<questId>`                            | Yes                                 |
| `room-agreed`          | A room request's requester                    | The request becomes `ready`                                                                                                    | `모두 동의했어요`                                          | None                           | `<요일> <start>–<end> <room>`, such as `목 15:30–18:30 관정 4층 6인실`                                                               | `party:<questId>`                            | Yes                                 |
| `room-ending`          | Every Holder of a booked room's Quest         | 10 minutes before the room's end                                                                                               | `10분 뒤 끝나요`                                           | `<end> 방 예약 끝`             | `<room> · <end>에 끝나요`                                                                                                            | `party:<questId>`                            | Yes                                 |
| `room-window`          | A room request's requester                    | 09:00 on the day the booking window opens for a request that waits for it                                                      | `예약 창이 열렸어요`                                       | `<M월 D일> 09:00 예약 창 열림` | `<요일> <start>–<end> 스터디`, such as `월 09:00–12:00 스터디`                                                                       | `party:<questId>`                            | Yes                                 |
| `interest-new`         | A User watching a match                       | The topics step reads a match                                                                                                  | `<title>이 떴어요`, or `<title> 모집이 떴어요` for a Quest | None                           | `<M/D(요일) HH:MM> <Place>`                                                                                                          | `event:<globalEventId>` or `party:<questId>` | Yes                                 |
| `step-changed`         | Every other Holder of the Quest               | A Holder adds, edits or cancels a step that has not ended, or the Leader changes the Quest to another Plan (`PUT /plans/{id}`) | `<name>가 일정을 바꿨어요`                                 | None                           | `<Quest's title> · <M/D(요일) HH:MM> <step's title>로 바뀌었어요`, or `<Quest's title> · '<step's title>' 취소` for a cancelled step | `party:<questId>`                            | Yes                                 |
| `arrived`              | Each other Holder who sees the member exactly | A member sharing with the Quest's Party reaches the shown step's point                                                         | `<name>가 도착했어요`                                      | None                           | The step's place                                                                                                                     | `party:<questId>`                            | Yes                                 |
| `late`                 | Every other Holder of the Quest               | A Holder reports being late                                                                                                    | `<name>가 <N>분 늦어요`                                    | None                           | `<HH:MM> 도착 · <Quest's title>`, or the Quest's title when no arrival is known                                                      | `party:<questId>`                            | Yes                                 |
| `holder-note`          | Every other Holder of the Quest               | A Holder writes or changes their Holder Note                                                                                   | `<name>님의 한마디`                                        | None                           | The words                                                                                                                            | `party:<questId>`                            | Yes                                 |
| `friends-made`         | Both new Friends                              | A Friend Request or an Invite Link is accepted, or two requests cross                                                          | `<name>님과 친구가 됐어요`                                 | None                           | What the two see of each other then, such as `지금 있는 건물까지 서로 보여요`                                                        | `friend:<userId>`                            | Only for the one who did not accept |
| `join-accepted`        | The User who asked to join                    | The Leader accepts the request                                                                                                 | `참여 신청이 수락됐어요`                                   | None                           | `<Quest's title> · <Leader's name>님의 파티`                                                                                         | `party:<questId>`                            | Yes                                 |
| `join-declined`        | The User who asked to join                    | The Leader declines the request                                                                                                | `참여 신청이 거절됐어요`                                   | None                           | `<Quest's title> · <Leader's name>님의 파티`                                                                                         | `find-parties:<questId>`                     | Yes                                 |
| `join-asked`           | The Leader                                    | A User asks to join, withdraws, or is answered, while requests wait                                                            | `새 참여 신청 <N>명`                                       | None                           | `<Quest's title> · <name>님`, or `… · <name>님 외 <N-1>명`                                                                           | `party:<questId>`                            | Yes                                 |
| `party-ended`          | Every other Holder                            | The Leader ends the Quest                                                                                                      | `파티가 없어졌어요`                                        | None                           | `<Quest's title> · <Leader's name>님이 없앴어요`                                                                                     | `party-gone:<questId>`                       | Yes                                 |
| `party-removed`        | The Holder removed                            | The Leader removes them                                                                                                        | `파티에서 내보내졌어요`                                    | None                           | `<Quest's title> · <Leader's name>님의 파티`                                                                                         | `party-gone:<questId>`                       | Yes                                 |
| `join-cancelled`       | Each User whose request to join waited        | The Leader ends the Quest                                                                                                      | `파티가 없어져 신청이 취소됐어요`                          | None                           | `<Quest's title> · <Leader's name>님의 파티`                                                                                         | `party-gone:<questId>`                       | No                                  |
| `invitation-cancelled` | Each User whose invitation waited             | The Leader ends the Quest                                                                                                      | `파티가 없어져 초대가 취소됐어요`                          | None                           | `<Quest's title> · <Leader's name>님의 파티`                                                                                         | `party-gone:<questId>`                       | No                                  |
| `became-leader`        | The Holder who leads the Quest now            | The Leader leaves it (`DELETE /quests/:questId`) and they entered earliest, or the Leader hands it over                        | `파티장이 됐어요`                                          | None                           | `<Quest's title> · <Leader's name>님이 나갔어요`, or `… 넘겼어요`                                                                    | `party:<questId>`                            | No                                  |
| `party-activated`      | Every other Holder of the Quest               | A Holder opens the Quest's Party (its activation)                                                                              | `<name>님이 <Quest's title>을 활성화했어요`                | None                           | `나도 참여하면 서로 위치를 볼 수 있어요`                                                                                             | `party:<questId>`                            | Yes                                 |

A kind that rings is pushed to the User's phone when its time comes, with its title and a body under it: for a
`leave-by`, `<Place>까지 걸어서 <N>분이에요.`; for a room request's kinds, the line as a sentence ("모두 동의했어요" adds
"이제 예약할 수 있어요.", and `room-window` reads `<요일> <start>–<end> 스터디를 이제 예약할 수 있어요.`); and for an
`interest-new`, `<M/D(요일) HH:MM> <Place>이에요.`; for `step-changed` and `late`, the line with a full stop; for
`holder-note`, the words alone, with no full stop added; for `friends-made`, the line with a full stop; for `arrived`, `<place>에 있어요.`; for `join-accepted`,
`<Quest's title>, 이제 내 파티에서 볼 수 있어요.`; for `join-declined`,
`<Quest's title>, <Leader's name>님이 신청을 받지 않았어요.`; and for `join-asked`, `<name>님(외 N명)이 <Quest's title>에
참여를 신청했어요.`; for `party-ended`, `<Quest's title>, <Leader's name>님이 파티를 없앴어요.`; and for `party-removed`,
`<Quest's title>, <Leader's name>님이 파티에서 내보냈어요.` A kind that does not ring has no body. A request to join's
kinds and a 파티 gone's lead with what happened and name the Quest in the line, so that one line, in 알림 or on a
folded push, cuts the Quest's title rather than what happened.

`join-accepted` and `join-declined` are kept by `JoinRequestsService` (`src/quests/`) for the User who asked, once the
answer is stored, without the answer waiting. The Leader keeps one `join-asked` for each Quest while requests to join it
wait. A request asked while no other waits keeps it with `schedule`, so it rings; any later request, withdrawal or
answer rewrites it with `renew`, naming the newest request's User and how many wait, so a busy Quest does not ring
again and again; and once none waits it is cancelled, so the next request rings again. A declined request's card,
`find-parties:<questId>`, is on no map: the app opens 찾기, for another 파티.

`party-ended`, `join-cancelled` and `invitation-cancelled` are kept by `LeaderService.end` for everyone the Quest had
but the Leader, after it is deleted, without the answer waiting; the Leader's own `join-asked` for it is cancelled.
`party-removed` is kept by `LeaderService.remove` for the Holder removed. Their card, `party-gone:<questId>`, is on no
map: the app says the 파티 is gone. A Quest that ends because its time passed, and a Holder's own drop, keep none.

`became-leader` is kept for the Holder who leads a Quest now, in 알림 only: by `QuestParty.drop` when the Leader's drop
makes the Holder who entered earliest Leader (`QuestsService.removeHolder` answers them), and by `LeaderService.handOver`.
Other ways a Leader leaves a Quest, such as replacing a held meal, tell nobody.

`party-activated` is kept by `PartiesService.open` for each other Holder of the Quest whose Party opens, after the
opening is stored, without the answer waiting (`QuestParty.activationTold`, `tellActivated`). It is one a 파티: opening
again replaces it and rings again, and every way a Party ends (`QuestParty.delete`: its end, its last member leaving, its
Quest's end or last Holder's drop) deletes it in the same transaction. The app leaves it out of 알림, beside the row it
composes from `GET /parties` while the Party runs.

`step-changed`, `arrived` and `late` stand for the words a party's members cannot say to each other, for the room has
no chat. Each is kept once per member who caused it (`about`), so a later one replaces the earlier and rings again.
`SubQuestsService`, `BetterPlanService` and `LateService` tell after the change is stored, without the answer waiting. A
step change that tells (`step-changed`, `quests/step-told.ts`) also forgets every Holder's `leave-by`, the changer's
included, before it answers, since it was kept for the steps as they were, and then keeps each again for the steps as
they are, by their Timetable as an accepted invitation's is (P06 ticket 25). A Holder whose way cannot be worked out
gets none. For a Plan changed to, the Leader's own is kept by the Plan instead. `ArrivalsService`
(`src/parties/`) hears each position `LocationSharingService` keeps: a User who is a member of a Quest's Party with
its sharing on, and holds the Quest, has arrived within 50 m of the point of the step the map shows (the next step not
ended, the attending one first), from 30 minutes before the step's time until it ends, or for a day after its time
when it has no end, which only the attending step of a Global Event with no end has. Only the Holders who see the member's position at `exact` (`VisibilityService.viewersOf`) are
told, for the notice says where the member is. Redis keeps `arrived:<userId>:<subQuestId>:<startsAt>:<point>` until
the step ends, so each member is told arrived once per step, and anew when the step moves to another time or point.

`holder-note` is kept by `HolderNoteService` (`src/quests/`) for each other Holder when a Holder Note is written or
changed, with the time it was written, about its writer, so a later one replaces it, rings again and is unread again.
Clearing it cancels theirs and rings nothing, and the same words again do neither. Both are done before
`PUT /quests/:questId/note` answers, so that a save and a clear from one phone keep their order. Those that fail are
one warning, with how many and the first error's name alone, since an error's text may hold the words, and the note
stays saved. A Notification already kept stays when its writer or its reader leaves or is removed, or the Quest ends.

The name is the User's name as stored, with the subject particle that fits its last syllable (이 or 가). An invitation
the Leader cancels tells nobody. `InvitationsService` tells the Leader after the invitation's change is stored and
after its signal, with the time of the Quests' `CLOCK`, without the answer waiting for it; a failure is logged as a
warning and the answer stays as it is.

`leave-by` is kept when `POST /plans` makes a party: `PlansService` schedules the Leader's for the time the Leader's
part of the Plan sets out, with the Plan's Place and the minutes of the Leader's own way (by the shuttle when the part's
`mode` says so), after the transaction and its
signals, without the answer waiting for it; a failure is logged as a warning. None is kept when the Leader's starting
Place is unknown or the walk is 0 minutes.

A Plan taken alone ("여기로": an events Plan, or a meal's, a meet's or a study's whose people are the asker only; a
study's since P10 ticket 24, its step being the stay at its building, "공대 신양학술정보관에서 공부") is a Quest taken alone
(`takenAlone`), which the asker holds alone with capacity 1 (`ALONE_CAPACITY` of `quests.service.ts`). A study together
or with a Friend is the group study room's request and is refused with 400 `PLAN_KIND`. Its `leave-by` is kept, awaited, for the first walk
of 5 minutes or more whose time is still ahead: to the Plan's Place, else on from it to the next item
(`plans/alone-plan.ts`). Such a `leave-by` carries the next item, " 13:00 수업에 맞아요.", and says a way by shuttle
as one. The reply's `alone` holds the card's two lines and `remindAt`. Entering a Shared Quest for a Global Event that
deletes the Quest held alone for it (`freeForSharedQuest`) cancels that Quest's `leave-by`.

A Quest made from a meal's Plan keeps its `meal`. A new meal Plan sets aside the Quest the asker already holds for the
same meal and day (`quests/held-meal.ts`): its Sub Quests are left out of everyone's day, so the plans come as if it
were not there, and the answer's `mealSet` names it. Other Quests and Classes still fill the day. Making such a Plan
into a Quest (`POST /plans`) replaces it in the same transaction: the asker drops it, it is deleted with nobody left,
and its `leave-by` is cancelled. A meal held with another Holder or a waiting invitation is never dropped from a new
Plan: the making answers 409 `MEAL_ALREADY_SET` with its `questId`, and it is changed in that Quest.

A Friend is added to the meal held (P05 ticket 44, `gathering/meal-adding.ts`). When planMeal is asked for a Friend new
to it, the input takes everyone of it too. A plan for everyone of it and someone more is planned at its Restaurant and
from its meal step's start: everyone is there by then, or the plan starts later. Such a plan is `changeable` for its
Leader, and the answer's `adding` names the Friends it adds (`friends`), the meal's start (`startAt`) and the start the
plan moves it to (`movesTo`, null when it keeps it). Nothing is sent before the press. 바꾸기, `PUT /plans/{id}`, keeps
the same Quest and invites the Friends new to it, decliners again. A Quest taken alone then gathers others with
capacity 4, and the Holders are told (`step-changed`) only when the meal's step moves. A plan that leaves someone of it
out answers 400 `PLAN_PEOPLE_CHANGED`. A User who holds no meal of that day but an invitation to one, asking for a
Friend, has nothing planned; the model is told its Holders alone.

So a plan under `adding` may not hold the Friends it names (P05 ticket 85, `asHeld`). When no plan has them in it, as
for a Friend who arrives after the asker must leave, the answer is the meal as it is held: its one plan is planned for
everyone of it but them, at its Restaurant and start, `noPlan` is null, and `note` says why they cannot join it,
naming them ("지호는 이 점심에 시간이 안 돼요" when the reasons do not). `adding` still names them with `movesTo` null,
and the press invites them to the same Quest at the same time; nobody of it is asked again or told. The model's
`adding.fits` is then false, with `adding.why`. Only when the meal cannot be planned as it is held either does the
answer keep `noPlan`; the app then offers 파티 보기 beside its reasons.

A meeting is set aside the same way (`quests/held-meeting.ts`): a new meet's Plan takes the asker's meeting made from a
meet's Plan that day, not started, that the model names by its ref (`planMeet`'s `questId`), else the one whose
people are the Friends asked for (the others not declined, or the declined ones when every other declined). One the
asker leads is left out of everyone's day and named as `planSet`, `changeable`, and the model is told `setAside`; one a
Friend made answers the model `set-by-friend` and plans nothing; two answer `several`. Making a second one at `POST
/plans` answers 409 `PLAN_ALREADY_SET`, or `PLAN_SET_BY_FRIEND` for a Friend's, with its `questId`: it is changed in
place at `PUT /plans/{id}`. All of this is for an app that says `plan-set` in `clientCapabilities` (the chat request,
`POST /assistant/answers` and `POST /plans`), which draws 바꾸기 and words the 409s; for one that does not, a meet is
planned as before, its meeting only related, and a second meeting or shared meal is made as before rather than
refused into a dead end.

An invited User's `leave-by` is kept when they accept an invitation into a Quest whose steps give a gathering, as a
party's do. `InvitationsService` tells the listeners given to its `onAccepted()` once the acceptance is stored and
signalled, so that the Quests' module need not import the Plans' module. `InviteeTimeToLeave` from
`src/plans/invitee-time-to-leave.service.ts` is one: it works out the User's own way as the invitation's card does, from
their Timetable alone since the accept carries no position, and leaves the Quest's own steps out of their day. It
schedules the `leave-by` for the time that way sets out, with the Restaurant of a Plan's meal step (its title reads
"<Restaurant>에서 식사") or else the gathering's Place as `placeLabel()` names it, and the minutes of the whole way,
by the shuttle (`by: 'shuttle'`) when the way is, without the answer waiting for it; a failure is logged as a warning.
None is kept when the way has no time to set out or the way is 0 minutes. The same rule keeps every Holder's again
after a step change: `InviteeTimeToLeave` registers it with `TimesToLeave` (`src/quests/step-told.ts`), which
`tellStepChanged` calls once the old ones are forgotten, for the same reason of the modules' imports.

The User's own way (`src/plans/own-way.ts`, `own-way-going.ts`) follows the rules the Plan was made by. It goes through
the Merging Point on foot when that lies on their way and they can be there by its start, unless their own way by the
shuttle would get them there sooner. Otherwise it goes straight, by the shuttle of that day and hour when that is 3
minutes faster, weighed again at the time they set out. The card's `OwnWay` then carries `mode: 'shuttle'` and
`shuttle: { boardAt, getOffAt }`, its line says "셔틀로 13분 (301동 정류장 → 경영대 정류장)", and its route carries
`mode: 'shuttle'`.

A User has one `leave-by` for a party. It is cancelled when the User leaves the Quest, by dropping it or by the Leader's
removal, and when the Leader ends the Quest, for every Holder it had. No answer waits for a cancel, and a failure is
logged as a warning.

The table `notifications` holds them, one row a Notification, deleted with its User:

| Column       | Holds                                                        |
| ------------ | ------------------------------------------------------------ |
| `id`         | The row's id                                                 |
| `user_id`    | The User it is told to                                       |
| `kind`       | Its kind                                                     |
| `card_kind`  | The kind of the card it opens                                |
| `card_id`    | The id of that card                                          |
| `about`      | The person it is about, or empty when the kind has none      |
| `at`         | The time it is for                                           |
| `title`      | The title once its time has come                             |
| `ahead`      | The title while its time is still to come, or null           |
| `line`       | The line under the title                                     |
| `body`       | The push's body, or null for a kind that does not ring       |
| `rings`      | Whether it is pushed to the User's phone when its time comes |
| `sent_at`    | When the sender took it to push, or null                     |
| `read_at`    | When the User read it in 알림, or null while it is unread    |
| `created_at` | When the row was first stored                                |

`user_id`, `kind`, `card_kind`, `card_id` and `about` are unique together: that is the identity. A row of a kind this
version does not know, such as one a later version kept, is left out of the list.

**The sender.** `NotificationSender.sendDue()` from `src/notifications/notification-sender.ts` is one step. By the
Quests' `CLOCK`, in one statement it marks as sent at most 100 rows that ring, are not sent and whose time has come,
the earliest first, skipping rows another transaction holds, so that every pod of the main server can run it. Then,
outside the transaction, it sends each through `PushService.send` with its title, body and address, and the signal
`notice` to its User. A Notification is sent at most once: it is marked before it is pushed, so a pod that stops in
between sends nothing, and it stays in the list. The step also deletes the rows whose time is more than 30 days ago.
It never throws: a failure is logged as a warning and the next step runs. It answers how many it sent.

**The interval.** `NotificationSenderModule` runs the step every `NOTIFICATIONS_TICK_SECONDS` seconds, a whole number
from 0 to 3600, 15 by default; an empty value is refused at start-up. 0 runs no step; the tests' settings give 0, and a
test moves the clock with `vi.spyOn(app.get(CLOCK), 'now')` and calls `sendDue()` itself. A step claims and deletes
the rows of every User, so the sender's tests keep their Notifications in a year before every other test file's. The
timer does not keep the process alive and stops at shutdown.

`GET /notifications` answers the signed-in User's Notifications whose time has come by the Quests' `CLOCK`, the latest
time first, and 401 without a sign-in. One whose time is still to come, such as tomorrow's 지금 나서요, is left out
until it comes, when the sender rings it and sends `notice`:

```json
[
  {
    "id": "accepted:party:6a1e2f3c-4b5d-4e6f-8a7b-9c0d1e2f3a4b:c7e17523-981f-5761-a03e-52519082d7b1",
    "kind": "accepted",
    "title": "민수가 수락했어요",
    "ahead": null,
    "line": "저녁 같이",
    "at": "2026-11-14T11:58:00+09:00",
    "url": "/main?card=room:6a1e2f3c-4b5d-4e6f-8a7b-9c0d1e2f3a4b",
    "read": false
  }
]
```

`id` is the identity, `at` the time in Korea with its offset, and `url` the address that opens the card,
`/main?card=<kind>:<id>`. `cardAddress()` from `src/notifications/card-address.ts` makes it and refuses a card kind
outside lowercase letters and `-`, or an id outside letters, digits, `-`, `.` and `,`. A 파티's own news, `became-leader`,
`join-accepted`, `step-changed`, `arrived`, `late`, `holder-note`, `accepted` and `declined`, is kept on the 파티's
card, so that a new one replaces an old one, but its `url` and its push open the room, `/main?card=room:<questId>`
(`openedAddress()`), those kept before included. The app opens `room:<id>` as `/room/<id>`; an app without it opens
only `/main`, so the app's update goes out before or with the Release. `ahead` is the title while `at`
is still to come, with `at` in Korea in it, and null for a kind that has none. The list never shows it, since it lists
only what has come. `read` is whether the User has read it.

`POST /notifications/read` marks read every Notification of the signed-in User whose time has come by the Quests'
`CLOCK`, answering 204, and 401 without a sign-in. 알림 calls it once it shows its rows, and the bell counts those
still unread. One whose time is still to come stays unread, to be counted when it rings. The migration that added
`read_at` marked read the rows kept before it whose time had come.

`DELETE /notifications/{id}` deletes one of the signed-in User's Notifications by its `id` in the list, URL-encoded,
and sends `notice` when it deleted one. It answers 204 whether or not one was deleted: an `id` of another User's, of
one gone or of no Notification deletes nothing. 401 without a sign-in. 알림 calls it on a swipe of a row.

`DELETE /notifications` deletes the signed-in User's Notifications whose time has come, and sends `notice` when it
deleted any. Those ahead of their time stay, and so do `join-asked` and `party-activated`, the pushes' copies of what
waits, which 알림 shows from the lists that wait. It answers 204, and 401 without a sign-in. 알림's 모두 지우기 calls it.

**A new kind** adds its facts to `Told` in `src/notifications/notification.ts`, its words, its title ahead, its card,
whom it is about, whether it rings and its push's body to `wordsOf()` in `src/notifications/notification-words.ts`,
its kind to the kinds the list reads in `src/notifications/notifications.service.ts`, and its caller in the feature it
belongs to.

`interest-new` is kept by the topics step of [Interests](#interests), at the step's time, for each User with a watched
interest that matches what the step has just read and that was kept before that time.
The title takes the subject particle as the other kinds do. The line leaves out the start or the Place when it is
unknown, and is empty when both are. The body is then `<Place>이에요.`, `<HH:MM>에 시작해요.` or
`맡겨 둔 관심에 맞아요.`; 이에요 is 예요 after a Place whose last syllable has no final consonant. It rings once, at the
step's time.

## Interests

A User asks the Assistant to watch for a kind of event or recruiting party ("채용 관련 행사 뜨면 알려 줘"), and from
then on what matches it is answered as a match and a new one is told as a Notification. `src/interests/` holds it.

**What is kept.** A watched interest is one row of `watched_interests`: the User, the words as said (1 to 60
characters, trimmed), the topics they were read as, and when it was kept. A User keeps at most 40, room for all 22
list topics and for interests said to the Assistant. Words whose normalised form equals an interest the User already
has keep nothing new and answer that interest.

**Topics.** A topic is one of the fixed list of 22 (`src/interests/list.ts`), shared by events and 파티: AI·코딩,
진로·취업, 운동, 밥·맛집 and so on, each with a meaning the model reads. `TopicsReader` asks the model of the key
`llm.key` names, read for each read ([Assistant](#assistant)), with the Assistant's time and output limits:

- a post's title and description get zero to three list topics, or none when no topic fits;
- a User's words get one or two list topics, or none: 채용 관련 행사 is 진로·취업, 축구 is 운동. Words that are exactly a
  list topic's name, as the app's 관심 주제 sends them, are kept with that one topic, and the model is not asked.

An answer with a name outside the list or too many is none. Without the key `llm.key` names, or on a failed call, it
gives null and never throws. The prompts are those `eval/interests` measured as its list method
(`eval/interests/README.md`); a change to them, or to the list, changes what was measured. An interest whose words get
none is kept with no topics and matches nothing; one whose read failed is kept with its normalised words as its one
topic, as before the list, which matches no post the list tagged.

**The topics step.** `TopicsStep.run()` takes up to 10 published Global Events that have not ended and up to 10
recruiting Quests (Open or Approval, on a Board, with a Sub Quest ahead) that were never read, or that have no topics,
were tried fewer than 2 times, and were last tried longer ago than the topics call's time limit (`ASSISTANT_TIMEOUT_MS`)
and a minute, so that no server asks about a text while another's call about it may still be running; a failed call is
tried once more at a later step. For each it counts the try and its time (`topicsTries`, `topicsReadAt`) before it
asks, and only while the count is unchanged and the text is still unread by that rule, so that two servers never ask
for the same one. It then reads the list topics of its title and description and stores them; an answer that no list
topic fits is kept as read, with its tries used up, so that it is not asked about again.
A Quest without a Sub Quest ahead is not loaded and no try is counted, so that it is read once a new Sub Quest makes it
recruiting. An event or a Quest edited after its topics were stored keeps them: the step does not read it again. It
never throws. `TopicsTimer` runs it every `TOPICS_TICK_SECONDS` seconds (0 to 3600, 60 by default; 0 never, as in the
tests, which run the step themselves).

**Free topics from before the list.** Posts and watched interests read before the list keep their free topics (채용,
배드민턴). The topics step reads a post only once, so it does not give them list topics by itself: a post read before
keeps its free topics until it ends or stops recruiting, and matches only an interest of the same free word.
A watched interest keeps its free topics, so it matches only those old posts, until it is read again.
`TopicsRelist` reads them again, ten of each kind a step after the topics step, without telling anyone: the watched
interests, the published events that have not ended and the recruiting Quests whose topics hold a word outside the
list. It rewrites stored topics, so it runs only while `TOPICS_RELIST` is `on`; it is `off` by default.

**A match** is an event or a Quest whose topics share one with the User's watched interests. The profile's hashtags
match nothing: they show on the profile only. `watched` is therefore always true; it stays in the answer for the apps
that read it. Each new match of a watched interest is told as an `interest-new` Notification ([Notifications](#notifications)), except to a Holder of
the Quest.

**Routes**, each for the signed-in User:

- `GET /interests/topics` answers the names of the list's 22 topics, in the list's order, which the app's 관심 주제
  offers: `["AI·코딩", "진로·취업", ...]`.
- `GET /interests` answers the watched interests, the newest first:

  ```json
  [
    {
      "id": "0b9f7c5e-2a4d-4e8b-9c1a-3f6e5d7a8b90",
      "words": "채용 관련 행사",
      "topics": ["진로·취업"],
      "createdAt": "2026-11-15T03:12:00.000Z"
    }
  ]
  ```

- `POST /interests` with `{ "words": "채용 관련 행사" }` keeps one and answers it, 201, in the shape of an item above.
  It answers 400 for empty words or words over 60 characters, and 409 with the code `INTERESTS_FULL` for a 41st.
- `DELETE /interests/:id` removes one and answers 204, or 404 with the code `INTEREST_NOT_FOUND` for another User's or
  a missing one.
- `GET /interests/matches` answers the matches among the published events that have not ended and the recruiting list:

  ```json
  {
    "globalEvents": [{ "id": "6a1e2f3c-4b5d-4e6f-8a7b-9c0d1e2f3a4b", "watched": true }],
    "quests": [{ "id": "c7e17523-981f-4761-a03e-52519082d7b1", "watched": false }]
  }
  ```

**The Assistant's tools**, only for an app that draws answers, with their rules in `INTEREST_RULES`
(`src/assistant/interests/interest-tools.ts`): `watchInterest({ words })` keeps an interest and answers
`{ result: 'watching', words, topics }`, or result `none` when 40 are kept; `unwatchInterest({ words })` removes each
interest whose words, or one of whose space-split words, start with the words said, compared normalised (배드민턴
removes 배드민턴 모임, kept under 운동; 술 leaves 미술 전시), or one of whose topics equals them normalised, and answers
`{ result: 'removed', words }` with the words removed, or result `none`. The rules call neither for a Friend or the
shuttle, which `refuse` answers (`not-watched-friend`, `not-watched-shuttle`), nor for a free seat ("지켜봐 드리는 것은
행사와 모집뿐이에요"), nor for words too vague to match, which are asked about.

`showInterestMatches({ what })` (P05 ticket 94) shows what matches the User's watched interests, the
matches of `GET /interests/matches` with each event's start and end (`InterestsService.interestMatches`).

- It asks for the same answers a press on an interest mark does, through the same path: `PlanAnswersService.plan`, as
  `POST /assistant/answers` calls it. The Classes the conversation leaves out are left out of both.
- `events`: the events answer (`kind: 'events'`) of the earliest day within a week with matching events the User can
  attend, at most 20 ids. An event is asked on each day from its start's day, today for one under way, to its end's
  day, as the mark asks it. A day whose events cannot be attended passes to the next day with matches.
- `parties`: the Quests answer (`kind: 'quests'`, `questIds`) of the matching recruiting parties, at most 20 ids.
- `both`: one answer, the events, with the parties counted (`partiesNotShown`); or the parties when no event can be
  shown. The app opens a reply's second answer only through a step, and two steps of this tool would be judged as one
  itinerary, so it never draws two.
- It answers `{ result: 'shown', events?: { day, shown, onOtherDays, laterThanAWeek }, parties?: { shown },
partiesNotShown? }`. Here `shown` counts the plans drawn, `onOtherDays` the matching events not shown on later days
  within the week (and past the 20 of the day shown), and `laterThanAWeek` those later.
- It answers result `none` in two ways: when the User watches nothing, and the model offers to watch
  one; and when nothing matches, or nothing that matches can be attended or reached within a week (with
  `laterThanAWeek`). Only an answer with a plan is drawn.

## Requests from the worker server

The worker server only collects. It hands what a Collection read to the main server as an HTTP request, and the main
server checks it, stores it and answers. A request reaches one main server, however many run behind the load balancer,
so a message is stored once. Every route for the worker follows these rules.

- **Route and shape**: a message is a `POST` in the feature's controller, marked `@WorkerOnly()` from
  `src/common/worker-only.decorator.ts` and `@HttpCode(HttpStatus.NO_CONTENT)`. Its path says what happened:
  `/menus/collected` for what a Collection of a menu Source read, `/global-events/collected` for a Source of posts', and
  `/collections/failed`. The body is a JSON object. It names its `source`, a value of `Source` in
  `prisma/schema.prisma`, and the time of the Collection in ISO 8601 with an offset (`collectedAt`, `failedAt`). A day
  is `YYYY-MM-DD`, a calendar day in Asia/Seoul. A field without a value is `null`, not left out.
- **Questions**: a Collection that needs to know what the main server holds asks it, since the worker keeps nothing. A
  question is a `POST` too, marked `@WorkerOnly()` and `@HttpCode(HttpStatus.OK)`, since what it asks about is a list.
  Its path names what it asks for, its body carries only what it asks about, and it answers 200 with what it asks for
  and stores nothing: a post is identified by its Source and key, so `/global-events/stored-posts` carries no time.
  `/global-events/stored-posts` with `{ "source": "snu_events", "keys": ["176558", "176525"] }` asks which of these posts
  are stored, and `{ "keys": ["176558"] }` answers that 176558 is, whatever became of its event.
  `/collections/scheduled` with `{ "source": "extra_snu" }` asks before a scheduled Collection whether the schedule
  collects the Source now, and answers `{ "scheduled": true }` while `collection.extraSnu` is on; any other Source is
  always scheduled. The worker asks with `MainServer.ask()`.
- **Who may call it**: the worker alone. The request carries `Authorization: Bearer <WORKER_TOKEN>`, the secret that
  the two servers' settings share, and `WorkerGuard` in `src/auth/worker.guard.ts` answers 401 to any other request,
  a User's and an Administrator's access token included. The token is no signed token: the worker is no User.
- **Validation**: the handler takes the body with `@Body({ schema })`, as every route does, and the schema is zod in
  the feature's `dto/`, such as `src/menus/dto/menus-collected.dto.ts`. Use `z.strictObject`, so that a misspelt field
  is refused instead of dropped.
- **Size**: a body may be up to 1 MB (`src/common/json-body-limit.ts`). Express takes 100 kB unless told otherwise, and
  a week of the Co-op's menus comes to about that. A larger body is refused with 413.
- **Answers**: a message that was taken answers 204, and a question 200 with its answer. One that does not match its
  schema is refused with 400 before the handler runs, and nothing from it is stored, the Collection status included.
  The answer names each problem:

  ```json
  {
    "statusCode": 400,
    "message": [
      "days.0.restaurants.1.lines.0.kind: Invalid option: expected one of \"heading\"|\"dish\"|\"note\"",
      "days.0.restaurants.1: Unrecognized key: \"hours\""
    ],
    "error": "Bad Request"
  }
  ```

  A handler refuses a message that matches its schema but not what is stored, such as a shuttle stop the seed does not
  know, by throwing `ConflictException` with the problem before it stores anything; the answer is 409 with the problem
  as its `message`. Any other error inside a handler is logged and answers 500. The worker takes any answer outside 2xx
  as a failure, and reports it as a failed Collection with the problem as the reason.

- **Repeats and order**: the same message sent twice leaves the records one would. Each feature states how, as
  [Menus](#menus) and [Global Events](#global-events) do. A Source's messages are stored in the order they arrive, not
  by their times.
- **Collection status**: `collection_statuses` keeps, for each Source, the time of its last successful Collection
  (`lastSucceededAt`) and, apart from it, its last failure (`lastFailedAt`, `lastFailureReason`). A handler that stores
  what a Collection read calls `CollectionService.recordSuccess(tx, source, collectedAt)` in the same transaction; the
  shuttle's vehicles are stored in Redis, so their handler records the success once the set is stored. A message that
  says its Collection stopped early, as `failureReason` does in [Global Events](#global-events), has its handler call
  `recordFailure()` with the transaction in place of the success, even when it carries no event. Any other Collection
  that fails posts `{ "source", "failedAt", "reason" }` to `/collections/failed`, where `reason` says what went wrong.
  It records the failure and leaves every stored record as it is. A success leaves the last failure in place, so the two
  times tell whether the Source has worked since. `GET /admin/collection-statuses` serves it to Administrators (see
  [Global Events](#global-events)).
- **A new Source** adds its value to `Source` with a migration. `menusCollectedSchema` lists the Sources that send
  menus, the shuttle's two schemas the one that sends each, and `eventsCollectedSchema` the one that sends events, so a
  Source of another kind is refused there.

In a test, `sendAsWorker()` from `test/worker.ts` sends a request as the worker does, with its token, as
`test/menus.integration.test.ts` does:

```ts
const app = await startApp(inject('settings'));
await sendAsWorker(app, '/menus/collected', message); // resolves when the server took it
expect(await refusal(app, '/menus/collected', invalid)).toContain('days.0.date: ');
await app.close(); // in afterAll
```

- The database is the shared one, so each test stores data of its own. The menus tests take their days from `daysOf()`
  in `test/menus.ts`, a month for each file and a day for each test, and the events tests their post numbers from
  `postNumbersFrom()` in `test/global-events.ts`, a range for each file. A Source's Collection status is one row, so
  only one file checks the status of a Source: `test/collection.integration.test.ts` the dormitory's,
  `test/menus.integration.test.ts` the Co-op's, `test/shuttle.integration.test.ts` the shuttle's two, whose stops and
  line are one set of records and whose vehicles one key in Redis besides, and `test/global-events.integration.test.ts`
  the events list's. `test/stored-event-posts.integration.test.ts` therefore stores its posts with a database
  connection instead, and asks its question with `askAsWorker()` from `test/worker.ts`, which resolves with the answer.
