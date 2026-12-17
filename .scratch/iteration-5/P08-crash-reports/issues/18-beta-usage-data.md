# 18: Beta: usage data for the beta test's plan

Parent: [P08 spec](../spec.md), [Beta additions](../spec.md#beta-additions)
Status: ready-for-agent
Priority: must, with good and spare parts marked as in the spec's table. The consent part ships before everything else.
Blocked by: None. The survey card and the bug report button (plan sections 5.1 and 5.2) must exist before their
events; no ticket builds them yet.

Native files: none, and the fingerprint stays. Releases, in this order:

1. **The consent part** (the policy's new kinds and `CONSENT_VERSION` 2) ships first, in a main server Release before
   recruiting testers on the evening of 2026-12-06. It is an `all` Release: the main server first, then its app job
   publishes the policy and the app's version over the air.
2. **The app's events** by over-the-air updates, and **the main server's events** by main server Releases, in any
   order after 1. An app event whose server counterpart is not out yet only lacks its comparison.
3. **The dashboard's new sections** once the must events are on Production.

Each area below can be its own pull request; this one ticket holds them all, with one acceptance list.

## What happens now

- **Consent.** The policy's part "사용 기록" (`mobile/src/screens/legal-documents.ts`, `USAGE_PART`) lists the events
  of tickets 12 to 14 only. `CONSENT_VERSION` is 1 in `main-server/src/users/consent.ts` and
  `mobile/src/consent/kept-consent.ts`. The main server's `usageMayBeSent` takes an account at that version or later
  with usage chosen; `UsersService.agree` stores a higher version and refuses a lower one. A User who agreed on the
  phone before the account kept consent (the old `consented: true`) was carried over quietly to version 1 with usage
  off (ticket 11; `consentScreenAsks` in `mobile/src/consent/choices.ts`) and is never asked. The consent screen has
  ticket 17's two answers.
- **The main server's events.** `UsageMessage.properties` is `Record<string, string>`. `party_creation_completed` is
  sent by `partyMade` (`main-server/src/usage/usage.service.ts`) from `QuestsService.make` and `attend`,
  `PlansService.make` and `makeNewQuest`, and a Quest taken alone that an invitation gathers, with `visibility` only.
  `party_join_completed` is sent from `RecruitingService.join`, `InvitationsService.accept`, and
  `JoinRequestsService.accept`, with `how` only. `friendship_creation_completed` is sent by `friendsMade` from
  `FriendsService.sendRequest` (crossed requests), `FriendsService.accept`, and `InviteLinksService.accept`, with `how`
  only.
- **파티 and their members.** An invitation goes only to the Leader's Friend (`InvitationsService.create`,
  `FRIEND_NOT_FOUND`); the 파티 form invites nobody when it makes the Quest, and a Plan invites its Friends in the same
  transaction. `QuestHolder` keeps `joinedAt` but not how the Holder entered. A join request (`QuestJoinRequest`, with
  `sentAt`) is stored by `JoinRequestsService.ask` and answered by `accept` or `decline`; none of the three sends an
  event of its own. A ✓ on a Quest marks only the presser's own Holder row (`QuestDoneService.mark`, P06 ticket 190):
  nothing marks a whole Quest done. A Quest is deleted only by the Leader's "퀘스트 없애기" (`POST /quests/:id/end`,
  `LeaderService.end`) or when its last Holder leaves by "파티 나가기" (`DELETE /quests/:id`, through
  `QuestsService.removeHolder`); there is no other close. A 파티 may have no date (날짜 미정): its Sub Quests' times
  are optional.
- **Friends and Location Sharing.** A friendship is a `Friendship` row with `acceptedAt` set. A Friend Request from a
  파티's member rows is allowed only between two Holders of one Quest (`checkFellowHolders`). Location Sharing changes
  in three places, none of which sends anything: the Master Switch (`LocationSharingService.setMasterSwitch`), a
  Friend's level (`FriendsService.setLevel`), and the switch for the Party (`PartiesService.setSharing`).
- **The Party (활성 파티) and 한마디.** `PartiesService.open` opens a Party with its opener as its only member and rings
  the Quest's other Holders (`QuestParty.activationTold`); others enter by `PartiesService.join` and the Party's
  requests and invitations. `HolderNoteService.write` saves a 한마디. Nothing is sent.
- **The Assistant.** `askAssistant` in `mobile/src/features/assistant/tracked-requests.ts` wraps the request in
  `trackAction({ action: 'assistant_reply' })` (`mobile/src/telemetry/actions.ts`), with no other property. The reply's
  shape (`AssistantReply` in `api/assistant-types.ts`) tells what it is. `useChat` drops a reply that comes after 그만,
  새 대화, or a new message; the request is not aborted. The buttons under an answer (a Proposal's 만들기, a card's
  참여, a library card's 예약, a row's 추가 or 여기로, 가는 길) send nothing.
- **Actions and solo plans.** The 파티, join, and seat actions send their stages through `trackAction` and
  `seatBooking`. Nothing says whether an action began at an answer. A Plan taken alone (`sendPlan`'s alone branch)
  sends nothing. The 파티 form's 혼자 sends `party_creation_*`: `making` in `mobile/src/screens/party/form/use-send.ts`
  wraps every Quest the form makes or attends, alone or not, while the main server already leaves a Quest taken alone
  out.
- **Reach.** `screen_viewed` is sent by `RouteBreadcrumb` at each change of route; the four sheets
  (`screens/events/event-detail-sheet.tsx`, `screens/events/recruiting-sheet.tsx`, `screens/party/join-sheet.tsx`, and
  `screens/party/post-sheet.tsx`) are not routes and send nothing. The Friend panel (`screens/main/friend-panel.tsx`),
  the Assistant's input and its sheet, the onboarding screen, the first run's question, and the tab tour send nothing.
- **The timetable.** `이미지로 불러오기` (`mobile/src/features/timetable-ocr/use-import-from-image.ts`) sends the picture
  to the main server's AI; the phone no longer reads it itself (P06 ticket 212). It knows what it added, what it cut to
  15 (`importPlan`, `MOST_IMPORTED`), and what it left out (`SkippedBlock.reason`, and what the server left out).
  Classes are added, changed, and deleted through `features/timetable/use-timetable.ts`; nothing remembers which
  classes the last import added.
- **Feedback, notifications, and the guide.** There is no survey card and no bug report button. A push carries only
  `url` in its data (`main-server/src/push/push.service.ts`); its tap is handled by `onPushTap`
  (`mobile/src/push/use-notification-links.ts`). The 새내기 가이드's list and its 12 guides send nothing.
- **The dashboard.** "Beta" (https://us.posthog.com/project/769149/dashboard/2419982) has ticket 16's six insights.
  There is no cohort for the plan's "집계 대상 테스터".

## What to build

Every event follows the spec's [What is sent, and what never is](../spec.md#what-is-sent-and-what-never-is): counts,
yes/no, durations, and words of a closed list in the registry; never another User, an id, a name, a title, a Place, or
any text. Each side's registry and README's "Usage data" gain every word below.

### 1. Consent first: the policy's new kinds and `CONSENT_VERSION` 2

- **The policy's part "사용 기록"** gains, in the same plain Korean, the new kinds: Friends among a 파티's members
  (counts), join requests and the Leader's answer with its delay, whether two new Friends were in one 파티, the
  Assistant's answer kinds, answer time and the buttons pressed under an answer, the timetable's reading results
  (counts, never the picture or a class), set-up steps, Location Sharing turned on or off and its level (never a
  position), the survey card, the bug report button, notifications opened, and 새내기 가이드 views. The list of what is
  never sent stays and gains "다른 사람이 누구인지".
- **`CONSENT_VERSION` 2** in both files, in the same pull request.
- **The carry-over** of the old `consented` flag applies to version 1 only: a phone with the old flag and an account
  below version 2 sees the consent screen.
- A person reviews the Korean wording before the Release, as for ticket 11.

### 2. 파티 and Friends (main server)

- **Properties of every type the registry allows**: strings, numbers, and booleans, each event's still typed in
  `usage-events.ts`.
- **`party_creation_completed`** gains `invited_count` (the Friends the same request invited) and `global_event`.
- **`party_join_completed`** gains, read after the commit, `friends_in_party` and `strangers_in_party` (the other
  Holders who were and were not the joiner's Friends at the join) and `leader_was_friend`.
- **`party_join_requested`** (`source: server`), for the User who asked, when `JoinRequestsService.ask` stores the
  request: `leader_was_friend`. It shares its name with the app's first stage of a join and has no `how`; every
  insight on the name filters on `source`.
- **`party_join_answered`**, for the Leader, when `accept` or `decline` answers a request: `answer` (`approved` or
  `declined`) and `minutes` (whole minutes from the request's `sentAt` to the answer). A request withdrawn, or gone
  with its 파티, sends nothing.
- **A column `QuestHolder.joined_by`** (`created`, `directly`, `request`, `invitation`, or null for rows before it),
  written by the Quest's creation and the three ways in.
- **`party_closed`**, once per 파티 (a Quest counted as a 파티 made: not taken alone, not a Class or Tutorial Quest, not
  a Booking Party), sent once, to one Holder who chose usage data (the Leader if they did, else the earliest such
  Holder; none sent if no Holder did), with `members`, `pairs_not_friends`, `visibility`,
  `joined_directly`, `joined_by_request`, `joined_by_invitation`, and `ended`, at the first of:

  - its time ending, `ended` `time_over`: its last Sub Quest's end passes, found by a check each minute (`@Cron`, as
    `GlobalSettingsService`'s), which claims each Quest with one `updateMany` on a new column `Quest.closed_sent_at`
    so that one pod sends it;
  - its deletion, `ended` `deleted`, wherever the row is deleted: the Leader's "퀘스트 없애기" (`LeaderService.end`,
    its own `tx.quest.delete`); its last Holder leaving (`removeHolder`); and `freeForSharedQuest`, which deletes a
    Global Event's 파티 still held by its maker alone when the maker enters another 파티 of the same event (a join, an
    accepted invitation or request) or posts a new recruiting Quest for it from a Plan (`taken-alone.ts`). Both delete
    paths, `end` and `removeHolder`, call one helper that reads the Holders in the deleting transaction, before the
    rows go. `removeHolder` deletes the leaving Holder's row before the Quest's, so the helper is called at the top of
    `removeHolder`, before its first `questHolder.delete`; the event is sent after the commit, unless `closed_sent_at` shows it was sent already.

  There is no other close: a ✓ is only its presser's own (P06 ticket 190). A 파티 with no date sends only if deleted;
  its joins still carry their counts. When the last Holder leaves, `members` counts that Holder alone.
  A private 파티 of the User's own, with no Global Event and no waiting invitation, left with only its last Holder is
  taken alone (`aloneByCount`) and sends none: no meeting happened there (review, 2026-12-04).

- **`same_party`** on `friendship_creation_completed`: whether the two hold one Quest when the friendship is stored,
  read in the same transaction and sent after the commit.
- **`location_sharing_changed`** for the User who changed it, after the commit: `what` (`master`, `friend`, or
  `party`), `on`, and `level` for `friend`. A change to the same value sends nothing.
- **Spare:** `party_activated` for the opener, after the commit: `holders` (the Quest's Holders it rings, 0 for a Party
  without a Quest) and `strangers` (any two of them not Friends). `party_entered` for each member who enters later:
  `stranger_to_members` (not Friends with at least one member already in). `holder_note_saved`: `visibility` and
  `strangers_in_party` (yes/no), never the note.

### 3. The Assistant's answers and the actions they start (app)

- **`answerKind(reply)`**, a pure function in the assistant feature: `plan`, `party`, `event`, `lookup`, `study`,
  `library`, `fresh_guide`, or `text` (none of these, a refusal among them). A reply of several requests takes its
  first answer's kind.
- **`assistant_reply_completed`** gains `answer_kind`, `has_action` (the bubble shows at least one action button), and
  `steps`; `_completed` and `_failed` gain `duration_ms`, measured by the layer from `_requested`.
- **`assistant_reply_cancelled`** with `how` (`stopped`, `new_conversation`, or `sent_again`), when one of these happens
  while a reply is awaited.
- **`assistant_action_pressed`** with `button` and the `answer_kind` of the bubble it is under. The button word follows
  the task it starts: `create` for a 파티 made with others, `save` for a plan kept alone (the answer's 여기로 and 퀘스트에
  넣기, `plan-action.tsx`), `join`, `book`, and `route` (가는 길, which starts no task). A row's 추가 and the friend
  chips under an answer add a Friend and save nothing, so they send no `assistant_action_pressed`.
- **The origin**: the layer keeps the `answer_kind` of the last `assistant_action_pressed` for 10 minutes, or until the
  User opens another tab. The next `_requested` of `party_creation`, `party_join`, `seat_booking`, or
  `solo_plan_creation` takes it as `origin` and clears it; with none kept, `origin` is `none`. That action's
  `_completed` and `_failed` carry the same `origin`.
- **`solo_plan_creation_requested`, `_completed`, and `_failed`** (with `reason` and `code`) through `trackAction`,
  around a Plan taken alone, the 파티 form's 혼자 (a Quest made alone, and a Global Event attended alone), and the
  새내기 가이드's 퀘스트에 넣기 (`use-guide-quest.ts`, taken alone). The form's
  혼자 sends these **instead of** `party_creation_*`, so a solo plan is counted once and the app's `party_creation_*`
  counts 파티 made with others only, as the main server's does.

- **Added on 2026-12-04: `context_id`.** The Assistant's conversation gets a `context_id` (a UUID v4 made on the
  phone) when it starts, and 새 대화 makes a new one. Each `assistant_reply_*` carries `context_id` and `turn` (1, 2, 3,
  …). The origin keeps `context_id` with the answer's kind; the action it starts carries the same `context_id` and
  `turns` (the turn of the answer whose button was pressed). An action from no answer gets a fresh `context_id` at
  `_requested`, kept through `_completed` and `_failed`. The app sends it as `X-Context-Id` on the assistant request
  and the four actions' requests, from one place in the API client (`call`). The main server's middleware accepts only
  a UUID and keeps it for the request; the PostHog sender adds `context_id` to the events sent while handling it for
  that request's signed-in User only, so that another User's event (an applicant's, when a Leader approves) carries
  none and no `context_id` links two people. Cron events have none. It is never logged as anything but an opaque id. Tests: the app's id kept across a conversation,
  new at 새 대화, carried to the action and its header; the main server's header as a property, a non-UUID ignored.

### 4. Reach (app)

- **`noteSheet(word)`** in the layer, which sends `screen_viewed` with a scrubbed route made of the tab's route and the
  sheet's word (`/events/event-sheet`, `/events/recruiting-sheet`, `/party/join-sheet`, and `/party/post-sheet`), when
  each sheet opens. The crash reports' breadcrumb is left as it is.
- **`friend_panel_opened`** when the panel opens.
- **`assistant_opened`** with `how` (`input_focused` or `sheet_raised`), at most once per opening.
- **`onboarding_step`** with `step` (a closed list read from the code: the onboarding form, interests, the first run's
  question, and the tab tour) and `skipped`, when a step is left.

### 5. The timetable (app)

- **`timetable_import_requested`, `_completed`, and `_failed`** (`reason` and `code` as the actions'): `duration_ms`,
  `classes_added`, `left_out_unsure` (an uncertain start, or the server unsure), `left_out_rule` (a block too narrow,
  or against the reading's rules), and `left_out_over_limit` (cut at 15). The owner's "read path" is left out, as only
  the main server reads now. Nothing of the picture, a class's name, or its room.
- **The last import's classes**: the phone keeps the ids of the classes the last import added, replaced at the next
  import.
- **`timetable_class_added`, `_changed`, and `_deleted`** with `from_last_import`, from the timetable's own form and
  list.

### 6. Feedback, notifications, and the guide (app; one field on the main server)

- **`survey_card_shown`, `_opened`, `_dismissed`, and `_submitted`**, from the card once it exists; `_submitted` only if
  the card knows it (a form that opens outside the app does not).
- **`bug_report_opened`** with the scrubbed `route` of the screen the button was pressed on, once the button exists.
- **`push_opened`** (spare) with `kind` (`invitation`, `join_request`, `holder_note`, `party_news`, or `other`). The
  main server adds the Notification's `kind` to the push's data beside `url`, in a main server Release first; the app
  maps it, an unknown or missing kind being `other`. A tap that opens the app cold sends it once.
- **`guide_viewed`** (spare) with `guide`: `list`, or the guide's key from its fixed list of 12.

### 7. The dashboard's five new sections (an agent, with a person's key)

**The personal API key is a secret**, handled as in ticket 16: never in the repository, a ticket, a chat, a command
line, a log, or a screenshot.

- **Keep the six insights exactly** as they are: names, places, and queries.
- **The cohort "집계 대상 테스터"**: Users whose first `app_opened` is from 2026-12-07 to 12-09 (Seoul), team and test
  accounts out by their ids, which are entered in PostHog and never written here. The project's time zone is checked
  to be Asia/Seoul first and written under Comments.
- **Below the six, five sections**, each a text card and its insights, with Korean names. Sections 1, 2, 4, and 5 are
  filtered on the cohort; section 3 on every User but the team's and test accounts, as the plan counts O3 over the
  whole beta. A metric over each tester's first three days is a HogQL insight. Every 파티 count leaves solo plans out.
  1. **처음 설정과 기능 접근 (O1)**: 탭 접근률 (5 tabs, the 행사 sheet, the 파티 form, and a 파티's room, all within 3
     days, over testers who finished set-up), 핵심 기능 접근률 (3 or more of AI, 파티, Friends, and Location Sharing;
     each also alone), and 처음 설정 단계별 이탈 (`onboarding_step`).
  2. **AI 답과 행동 (O2)**: AI 사용률 (days with a question over active days), 답 도착률 (1 − `_failed` ÷
     (`_requested` − `_cancelled`)), 답 시간 p50 and p95 by `answer_kind`, 앱 안의 행동 (testers with an action whose
     `origin` is not `none` over testers who received an actionable kind), 행동 버튼 수락률 by kind (completions with
     that `origin` over answers with `has_action`), 눌렀지만 끝내지 않음 (`assistant_action_pressed` with no
     completion), and **AI 태스크 성공률**: for each task an answer starts (일정 추가, a solo plan saved; 파티 생성; 파티
     참여; and 좌석 예약), its `_completed` with an `origin` other than `none` over `assistant_action_pressed` of its
     button (`save`, `create`, `join`, and `book`), with that task's `_failed` of the same `origin` by `reason` and
     `code`.
  3. **파티와 만남 (O3)**: 모르는 사이가 있는 파티 (`party_closed` with `pairs_not_friends` > 0, and joins with
     `strangers_in_party` > 0), 친구끼리만 만든 파티 비율 (over `party_closed` with `members` ≥ 2; a 파티 nobody joined is
     shown apart), 공개 파티 이용 (public 파티 made and joined, per tester), 파티로
     생긴 친구 (`same_party`, halved), **합류 요청 승인 비율** (`party_join_answered` `approved` over all answered, with
     the requests never answered beside it), **리더 응답 시간** (the median and p90 of `minutes`), and, when the spare
     events ship, 만남과 한마디.
  4. **AI 품질 신호 (시간표)**: 불러오기 성공률, 불러오기 시간, 빠진 수업 (by reason), 하루 안에 고치거나 지운 수업 ÷
     불러온 수업, and 하루 안에 직접 추가한 수업 ÷ (불러온 + 직접 추가).
  5. **피드백**: 설문 카드 (shown → opened → submitted), 버그 제보 화면, 알림 열기 by kind, and 새내기 가이드 조회.
     Added on 2026-12-04: section 2 also has **AI 대화 턴 수**: for actions with `origin` other than `none`, the
     distribution of `turns` by task. A flow's server and app events can now be joined on `context_id`.
- No links section. Each query is kept as JSON under `../references/18-*.json` with no key; each insight's link is
  written under Comments. The API calls are ticket 16's.

## Must not break

- Sentry's part and its switch; the consent screen's two answers and the switch "사용 기록 보내기", which writes the same
  account value; a sign-in on a new phone after agreeing to version 2 is not asked again.
- Every route's answer and timing; no event inside a transaction; the consent read for each event; a PostHog that
  throws or hangs leaves every request as it was.
- The demo seed, Booking Parties, and Quests taken alone, which send no `party_closed`; `LeaderService.end`'s and
  `removeHolder`'s announcements; the Party's signals and pushes; the admin site's befriending, which sends nothing.
- What a reply shows and the chat's handling of a late reply; every action's request and its existing stages and
  properties; the sheets', panel's, input's, import's, class form's, and guide's behaviour; what a tapped notification
  opens.
- The dashboard's six insights and their order; the project's settings, "Discard client IP data" among them.

## Acceptance criteria

Consent (ships first):

- [ ] The policy's part names every new kind, and a person reviewed the Korean wording.
- [x] Both `CONSENT_VERSION`s are 2, and each side's consent tests say so.
- [x] An account at version 1 sees the consent screen at its next start, and the main server sends nothing for it until
      it answers. (Integration tests: the app's `consent-account`, the main server's `consent` and `usage-events`.)
- [x] A phone with the old `consented: true` and an account at version 1 or none is asked, not carried over; an account
      that agreed to 2 on one phone is not asked on another. (Integration tests.)
- [ ] The Release ran before 2026-12-06 18:00.

Main server (integration tests through the started server, the clock moved where needed):

- [ ] A 파티 made by a Plan with two Friends sends `invited_count` 2; by the form, 0; for a Global Event,
      `global_event` true.
- [x] A join by a Friend of the Leader into a 파티 with one other Holder who is not their Friend sends
      `friends_in_party` 1, `strangers_in_party` 1, and `leader_was_friend` true, for each of the three ways.
- [x] A join request sends `party_join_requested` for the asker; accepting it sends `party_join_answered` `approved`
      and declining it `declined`, each with its `minutes`, for the Leader; a withdrawn request sends no answer.
- [x] `party_closed` is sent once with `time_over` when the last step's end passes and not again when the 파티 is
      later deleted; once with `deleted` when the Leader removes it first, and when its last Holder leaves; with two
      pods' checks racing, once. Its counts are right for a 파티 of four with one pair not Friends, entered one way
      each. A Quest taken alone, a Class Quest, and a Booking Party send none.
- [ ] Two Holders of one 파티 who become Friends send `same_party` true for each, crossed requests too; two by an Invite
      Link with no common Quest, false.
- [x] Each of the three Location Sharing changes sends one event with the right words; a repeated value sends none; a
      User who chose no sends none.
- [x] (Spare) Opening a Party for a Quest of three, one pair not Friends, sends `holders` 3 and `strangers` true;
      entering by each way sends `party_entered`; a 한마디 saved sends its event, one cleared sends nothing.
- [x] A push's data carries the Notification's `kind`.
- [x] No property holds an id, a name, or a title. (Unit test on the registry's types.)

App (integration tests over the fake main server unless said):

- [x] `answerKind` gives the right word for a reply of each kind and for a plain reply. (Unit test over fixtures.)
- [x] A reply sends `_completed` with its kind, `has_action`, and `duration_ms`; a failure sends `duration_ms`.
- [ ] 그만, 새 대화, and a new message while waiting each send `assistant_reply_cancelled` with its `how`; nothing is
      sent when no reply is awaited.
- [ ] Each action button sends `assistant_action_pressed` with its `button` and kind.
- [ ] A Proposal's 만들기 sends `party_creation_requested` with `origin` `party`; the 파티 form opened from the tab
      sends `none`. A card's press in the chat, then 참여 in the room within 10 minutes, sends `party_join_*` with the
      card's kind; after another tab, or after 10 minutes, `none`. An origin is taken once. (Unit test of the layer
      for the last.)
- [ ] A Plan taken alone and the form's 혼자 (made and attended) send the three solo stages, a refusal with its code,
      and the form's 혼자 sends no `party_creation_*`.
- [ ] Each of the four sheets sends its `screen_viewed` once per opening; the Friend panel and the Assistant send
      their events once per opening; finishing or skipping each set-up step sends `onboarding_step`; nothing is sent
      before the consent's answer or with usage data off.
- [ ] An import, one with each kind left out, and a failed import send the right counts and reason; changing or
      deleting an imported class sends `from_last_import` true, one added by hand false, and after a new import the
      earlier one's classes are false.
- [ ] A push of each kind sends `push_opened` with its word, warm and cold, once; the list and each guide send
      `guide_viewed`; once they exist, the survey card's four events and the bug button's scrubbed route are sent.
- [ ] No property holds an answer's text, a card's content, or a class's name, room, or time. (Type-level test on the
      registry.)
- [x] The fingerprint is unchanged.

Dashboard:

- [ ] The cohort exists and the time zone is Asia/Seoul. (Under Comments.)
- [ ] The five text cards and their insights are below the six, in order, and the six are unchanged (their JSON equals
      `../references/16-*.json`).
- [ ] Each insight runs and shows the beta's data, or says which part it waits for.
- [x] The queries are in `../references/`, none with a key or a User id.

All: lint, format, types, and the migration's check pass.

## Comments

### Agent usage (2026-12-04)

- Agent time: about 45 minutes for the first draft (eleven tickets) and its rewrite into this one ticket after review,
  summed over both sessions. It is an estimate.
- Tokens: about 1.1 M input, of which about 0.9 M cache reads and 0.1 M cache writes, and about 70 k output, including
  subagents. It is an estimate.

### Progress (2026-12-04)

The consent part shipped on its own in #1021, merged into `5.0/Main`. Built on branch `5.0/P08-18-beta-usage-data`,
not yet merged: the main server's events with `context_id`, and the app's answer, action, origin, solo-plan, sheet, Friend panel, timetable and
`push_opened` events with `context_id`. Built after it on branch `5.0/P08-18-remaining-events`: `assistant_opened`,
`onboarding_step`, `guide_viewed`, the spare server events (`party_activated`, `party_entered`, `holder_note_saved`),
and the minute's check claiming its Quest in `SentClosings` too. Not built yet: the survey card and bug button events
(blocked: neither feature exists). Boxes left open are either not
built, or built without the integration test they name (unit tests only): the Plan with two Friends' `invited_count`
2, crossed requests' and an Invite Link's `same_party`, the cancel's "nothing when no reply is awaited", the Proposal's
origin and the form's 혼자 through the app, the sheets, and `push_opened` warm and cold. Where the code differs from
the text above:

- `same_party` is read just after the friendship is committed, not inside its transaction.
- `party_closed` at a deletion is sent once the deletion is seen committed (polled for at most 10 s), not threaded
  through the callers. Every Quest stored before the migration counts as sent and never sends one. One sent from a
  deletion inside a request carries that request's `context_id` only when it is told to the User who made the request.
  A deletion that rolled back keeps looking for those 10 s; if another path deletes the same Quest meanwhile, both see
  it gone, and a per-pod set of Quests already told (`SentClosings`, each kept 10 minutes) lets only the first send.
- `context_id` goes only on the request's own User's events (review, 2026-12-04): the applicant's `party_join_completed`
  and any `party_closed` told to another Holder carry none.
- `party_closed` leaves out `joined_directly`, `joined_by_request` and `joined_by_invitation` when any Holder's
  `joined_by` is null (a Holder added by a pod older than the column, during the rollout), rather than counting them
  as 0.
- `party_closed` tells a Quest taken alone by the rule of what it is now (`aloneByCount`), not the stored `takenAlone`:
  a Plan whose invitations were all declined sends none, and so does a Closed 파티 of the User's own, with no Global
  Event and no waiting invitation, left with its last Holder. A Closed 파티 for a Global Event, or one with an
  invitation still waiting, is not taken alone and still sends `members` 1.
- The minute's check of `party_closed` runs only while the setting `PARTY_CLOSED_CHECK` is `on` (the default); the
  tests set it `off` and call `PartyClosings.check()` themselves, so that another file's clock cannot close their 파티.
- `assistant_action_pressed` takes the kind of the latest answer that came, not of the bubble the button is under; in a
  conversation they differ only when the User presses a button of an earlier answer.
- The guide's 퀘스트에 넣기 sends `solo_plan_creation_*`; the dock's events answer 여기로 sends `save`.
- `assistant_opened` `sheet_raised` is the bar's middle raising a lowered AI (A04 ticket 09); the chat sheet the spec
  names is gone. `input_focused` is sent once from the input's focus until the keyboard goes down or the focus goes.
- `onboarding_step`: the Onboarding form and its interests are one screen with one save, so both are sent at the save
  (`interests` skipped when none was chosen); signing out of Onboarding sends `onboarding_form` skipped.
  `first_run_question` is sent once for each of the three first run cards that waited (나중에, or the Timetable card's 다음, skips it; an answer, also
  one given elsewhere such as a Class added on 시간표, finishes it). `tab_tour` is sent for the tour after Onboarding
  only, not a replay from 내 정보; 건너뛰기, 다시 보지 않기 and Android's back skip it.
- `guide_viewed` takes a key only from the 12 in `GUIDE_KEYS` (a unit test checks them against
  `main-server/content/tutorial.yaml`); a guide added later sends nothing until it is added there.
- `party_activated`'s `holders` counts the opener too (the acceptance's Quest of three sends 3).
  `party_entered` and `holder_note_saved` read the members and Holders after the commit, as the join counts do.

### Agent usage (2026-12-04, implementation)

- Agent time: about 4 hours over two sessions of one agent (a VM restart cut the first), including waits for tests. It
  is an estimate.
- Tokens: about 25 M input, of which about 23 M cache reads and 1.5 M cache writes, and about 250 k output. It is an
  estimate.

### Dashboard (2026-12-04)

- Dashboard: https://us.posthog.com/project/769149/dashboard/2419982, 28 insights in 5 sections below ticket 16's six.
  Their queries are `../references/18-*.json`, checked to hold no key and no User id.
- The project's time zone is UTC: the owner is to set Asia/Seoul. The queries write the beta's days as UTC times.
- The cohort "집계 대상 테스터" is not created: the key lacks `cohort:write`. Each insight carries the cohort's
  definition itself (`18-cohort.json` is the cohort to create).
- Team and test accounts are not yet marked in PostHog.

### Agent usage (2026-12-04, remaining events)

- Agent time: about 1.5 hours for `assistant_opened`, `onboarding_step`, `guide_viewed`, the three spare server
  events, the closings' fix and their tests, in one session of one agent, including waits for tests. It is an
  estimate.
- Tokens: about 9 M input, of which about 8.5 M cache reads and 0.4 M cache writes, and about 80 k output. It is an
  estimate.
