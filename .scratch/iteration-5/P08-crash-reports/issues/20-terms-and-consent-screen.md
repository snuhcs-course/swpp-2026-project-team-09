# 20: The three legal documents hold their text, and the consent screen is rows of checkboxes

Parent: [P08 spec](../spec.md), [Usage data with PostHog](../spec.md#usage-data-with-posthog)
Status: ready-for-human
Blocked by: 17

Native files: none. Releases: an `all` Release, the main server first and then the app's over-the-air update. No
database migration: the consent's version is an integer column that already holds any version.

## What happens now

- 이용약관 and 위치정보 이용약관 open on a screen that says "(… 내용이 들어갈 것)". Only 개인정보 처리방침 has text, and
  only four of its parts.
- The consent screen lists the three documents as plain links, and asks about usage data with two buttons, X and 확인
  (ticket 17). Nothing on the screen is ticked for the three required documents: "동의하고 시작" alone stands for the
  agreement.
- `CONSENT_VERSION` is 2 on both sides.

## What to build

- **The documents' text.** `LEGAL_TEXTS` holds 이용약관, 개인정보 처리방침 and 위치정보 이용약관 whole, from the drafts
  of the legal hand-off. The privacy policy's four existing parts keep their words and their anchors
  (`ERROR_REPORTS_PART`, `USAGE_PART`); the part on usage data gains the sentences on the values that tie records
  together. The operator, the contact addresses and the day of effect are constants that every place refers to. No
  placeholder reaches the app: no text holds a square bracket.
- **Every sentence states what the code does.** A draft sentence that the code does not bear out is corrected or
  dropped (the list is under Comments).
- **The consent screen**, in the form sign-up screens in Korea take:
  - "전체 동의" on top, which ticks every row, the optional one included, and a divider under it;
  - a row for each item with a checkbox, a tag, a title and a "보기" chevron that opens the document:
    `[필수] 이용약관`, `[필수] 개인정보 처리방침`, `[필수] 위치정보 이용약관`, `[선택] 사용 기록을 앱 개선에 이용` with
    one sentence under it, its chevron opening the privacy policy at the part on usage data;
  - one primary button, "동의하고 시작", which takes a press once every 필수 row is ticked. The X/확인 pair goes.
  - No row is ticked in advance. The optional row left unticked is the answer "no", stored as a made choice.
  - Design-system components and tokens, touch targets of 44 pt or more, `checkbox` roles with their checked state
    and labels, a scrolling body and a foot above the safe area.
- **`CONSENT_VERSION` 3** on the main server and in the app, so every User is asked again and agrees to the text now
  written.

## Must not break

- The second asking: an account at version 1 or 2 is asked again, and its usage data stays off until it answers.
- 내 정보's switch "사용 기록 보내기", the routes, and the carry-over of consent kept on the phone.
- "로그아웃" on the consent screen, the failure's toast and the second press.
- The links into the privacy policy's parts (`?part=error-reports`, `?part=usage`).
- An app that has not taken the update yet, against the new server (see Releases under Comments).

## Acceptance criteria

- [x] No row is ticked at first, "동의하고 시작" takes no press and nothing is sent. (Integration test.)
- [x] "동의하고 시작" takes no press while any one 필수 row is unticked, nor on the optional row alone. (Integration
      tests.)
- [x] "전체 동의" ticks every row and a second press clears them; it shows ticked once each row was ticked by itself.
      (Integration tests.)
- [x] The three 필수 rows alone send `usage: false` at version 3; with the optional row, `usage: true`. (Integration
      tests.)
- [x] Each row's "보기" opens its document, and the usage row's opens the privacy policy at "사용 기록". (Integration
      tests.)
- [x] No document holds a placeholder: no square bracket, no "내용이 들어갈 것". (Unit test.)
- [x] The main server takes version 3, still takes 1 and 2 from an app not yet updated, and sends no usage data for
      an account at 1 or 2. (Unit and integration tests.)
- [x] The screen unticked, all ticked, required only, and each document, on an emulator with the mock build.
- [ ] A person has read the three documents and written "reviewed" and the date under Comments.
- [x] Lint, format and types of the app and the main server pass. No native file changes.

## Comments

### Built (2026-12-06)

- `mobile/src/screens/legal-texts/` holds one file per document (`terms.ts`, `privacy.ts`, `location.ts`) and
  `index.ts` with `LEGAL_TEXTS`; `legal-documents.ts` keeps the types, the headings, the parts and the shared
  constants (`OPERATOR`, `OFFICERS`, `CONTACT_EMAILS`, `EFFECTIVE_DATE`). The legal screen's placeholder branch is
  gone.
- `consent-screen.tsx`: `AllRow`, `ItemRow` and `ConsentRows` over `ticks`, one boolean per item, all false at
  first. `consentItemLabel` and `consentItemLink` give each row's and each chevron's accessible name. The hint under
  the button reads "필수 항목에 모두 동의하면 시작할 수 있어요" while a 필수 row is unticked.
- `CONSENT_VERSION` is 3 in `main-server/src/users/consent.ts` and `mobile/src/consent/kept-consent.ts`.
- Tests: `legal-documents.unit.test.ts` (new), `consent-rows.integration.test.tsx` (new), the helper
  `__tests__/support/consent.ts` (new), and the consent tests and every test that passes the consent screen now tick
  rows. Main server: `consent-rule.unit`, `consent.integration`, `usage-old-consent.integration`.
- `mobile/maestro/subflows/sign-in.yaml` ticks the three 필수 rows. It was not run on a device.
- The READMEs of the app and the main server describe the screen, the texts and version 3.

### Draft sentences corrected or dropped

Checked against the code, and against the owner's values for what the drafts left open:

- 이용약관: the sentence that only people who were handed the install file can use the app is dropped; the code holds
  no such list. The sentence that the operator can remove content is dropped, and the part on restrictions now says
  what an Administrator can do (end a friendship) and that no content removal or account stop exists. "서비스를
  끝내게 되면 앱에서 미리 알려요" became that the service is not operated after the course ends, with stored data
  deleted within 30 days of the end.
- 개인정보 처리방침: "성별은 받지 않아요" became that gender, optional, stays on the phone and is not sent to the
  server (the first set-up has the field). The refresh token's sentence states the 1-minute grace. The paragraph on
  retention by other laws, the paragraph on transfer abroad that waited for legal review, and the paragraph on the
  scope of access are cut; a provider's retention reads "… 정책에 따라 보관돼요" with the provider's name.
- 위치정보 이용약관: the model company receives no coordinates of the User's position, only what the tools computed
  (a place's name, a walking time, the building a friend is in). The Slack sentence states that the two numbers are
  left out. The service is stated as a closed trial that is not reported as a location-based service business.
- All three: a change of the text no longer promises an in-app announcement; the consent screen comes again instead.
  The parts on under-14s state that only the university's accounts can sign in and drop the guardian clause.
  Address, phone and business-registration lines are dropped.
- Kept although the code does not do it by itself: an account is deleted on request by email, within 10 days. It is
  a promise of the operators, done by hand.
- **Ahead of the code:** the eight paragraphs added to "사용 기록" describe values that ticket 19 sends (#1045),
  which is not on `main` yet: the request's number, the flow's number on every tracked feature, the session's and
  the flow's numbers in the main server's own logs, the kinds of lookups, token counts, days since the account was
  made, which model answered through which provider, and the counts of model calls and lookups, the failed lookups,
  the lookups' time and why the model stopped. Ticket 11's text went ahead of its code in the same way. This branch
  turns on none of ticket 19's policy gates. If ticket 19 does not ship, those paragraphs come out and the version is
  raised.

### Releases

- Order: the main server, then the app's update (an `all` Release does both in this order).
- An app not yet updated against the new server: it sends version 2, which the server takes; the server sends no
  usage data for an account at 2. Once the account is at 3 from another phone, the old app does not ask and keeps
  usage data off, since it reads only version 2 as its own.
- The new app against the old server: `PUT /users/me/consent` with version 3 is refused (400), and the User stays on
  the consent screen with the toast and "로그아웃". This is why the server goes first.
- Rollback: the app first, then the server. Accounts already at 3 stay at 3; an old server does not lower them.

### Screens (2026-12-06)

On `emulator-5554`, the installed development build (1.0.5) taking its JavaScript from a Metro of this worktree,
with the mock build's settings (no server). "before" is `origin/main`'s consent and legal screens; "after" is this
branch. The pictures are in `.scratch/iteration-5/notes-ko/handoff/fix-explained/consent/` of the main checkout:
`before-1-no-answer`, `before-2-confirm-chosen`, `before-3-x-chosen`, `before-4-terms`, `before-5-privacy`,
`before-6-location`; `after-1-unchecked`, `after-2-all-checked`, `after-3-required-only`, `after-4-terms`,
`after-4b-terms-further-down`, `after-5-privacy`, `after-6-location`, `after-7-privacy-usage-part`,
`after-8-back-on-consent`.

### Checks (2026-12-06)

Each in a clean login shell (`zsh -lc`), on the branch's last code:

- App (`mobile/`): `pnpm lint` (oxlint and the test-level check, 919 test files named by level), `pnpm typecheck`,
  `pnpm format:check`: all pass.
- App tests, `pnpm exec jest --testTimeout=150000 -w 3` on 20 files: `consent-rows`, `consent-account`,
  `consent-documents`, `consent-carried-over`, `consent`, `consent-usage-mock`, `legal-documents.unit`, `sign-in`,
  `api/sign-in`, `loading`, `onboarding`, `invite-link-cold-start`, `friends-server`, `server-app`, `me-usage-row`,
  `me-usage-sending`, `usage-reach-opened`, `usage-set-up-steps`, `push/notification-links`,
  `push/push-unregister-owed`: 20 files, 212 tests, all pass. The whole integration project was not run locally; CI
  runs it.
- Main server (`main-server/`): `pnpm lint`, `pnpm typecheck`, `pnpm format:check`: all pass.
  `pnpm exec vitest run` on `consent-rule.unit`, `consent.integration`, `usage-old-consent.integration` and
  `usage-consent.integration`: 4 files, 37 tests, all pass.
- Not run: the Maestro flow, and a phone.

### Agent usage (2026-12-06)

- Agent time: about 2 hours 30 minutes (estimate), one agent in one worktree, of which about an hour was waiting on
  Jest runs on a loaded machine.
- Tokens (estimate, summed from the session's records before the pull request was opened): input about 22 million,
  nearly all of it cache reads, with about 0.45 million cache writes and under a thousand uncached; output about
  115 thousand. No subagents.

### Review of pull request 1046 (2026-12-06)

Fixes pushed to the same branch, with `main` merged in (the two conflicts were the AI-generated boxes' rows).

- **The flow's number, said once.** The version-2 sentence that gave it to "AI 어시스턴트와의 대화 하나와 그 답에서
  시작한 기능" is gone; the paragraph that gives it to every tracked feature stays. A unit test fails when two
  paragraphs of "사용 기록" name it.
- **"사용 기록" read against pull request 1045 once more.** Added: a run of the Assistant that gave no answer (how it
  ended, and its time); an answer recalculated; where an action began (`entry`) and a pressed button that no action
  followed (`assistant_origin_dropped`); the update the app took and the screen an event was sent on; and that the
  flow's number goes with a request whatever the choice, while the main server neither sends it as usage data nor logs
  it for a User who chose no.
- **The kinds of usage data that follow version 3.** Named ahead of the code, as 1045's are, so that nobody is asked a
  fourth time: what an answer was about and its shape, a Quest's life, the Events' and the 파티 tab's presses, a push
  sent and the number tying it to its opening, what kind of thing was pressed on 오늘 and the map, the Tour, the
  times of the app's start, a screen and a request, and the survey card and the bug report button. The app has no
  survey card or bug report button now; the sentence is true with or without them.
- **What an Administrator can do.** Read from the admin site and the main server's `admin/*` controllers: the site
  lists every User (name, email address, department, friend ID, whether onboarded, count of Friends), shows a User's
  list of Friends (name, email address, department, friend ID, since when), makes two onboarded Users Friends with no
  Friend Request, no acceptance and no notification, and ends a friendship. Its other pages hold no User's data
  (Global Events and their collection, Places, settings, Administrators). The three documents now say so; the server's
  behaviour is unchanged.
- **Screen readers.** A checkbox's label is read in place of the words inside it, so the sentence under "전체 동의" and
  under the usage row is now each box's `accessibilityHint`, with a test.
- **The version stays 3**: version 3 has not been released, so nobody agreed to the earlier words.
- **Checked.** App: `pnpm lint`, `pnpm format:check`, `pnpm typecheck`; the whole unit level; 20 integration files on
  the consent, the legal screens, the sign-in, Onboarding and the Tour. Not run: the whole integration level (CI runs
  it), the Maestro flow, a phone.

### Agent usage (2026-12-06, the review)

- Agent time: about 1 hour (estimate), one agent in one worktree, about half of it waiting on Jest.
- Tokens (estimate, not read from the session's records): input about 6 million, nearly all cache reads, with about
  0.3 million cache writes; output about 40 thousand. No subagents.
