# 23: The consent screen asks once about usage data when the optional row is left unticked

Parent: [P08 spec](../spec.md), [Usage data with PostHog](../spec.md#usage-data-with-posthog)
Status: ready-for-human
Blocked by: 20

Native files: none. Releases: the app's over-the-air update alone. No server change, no change of `CONSENT_VERSION`,
no change of the legal documents' text.

## What happens now

- The consent screen (ticket 20) has "전체 동의", three [필수] rows and one [선택] row, "사용 기록을 앱 개선에 이용".
  "동의하고 시작" takes a press once the three 필수 rows are ticked and sends the usage row as it stands.
- A User who ticks the three 필수 rows one by one and presses "동의하고 시작" has answered no on usage data without
  being asked about it: the optional row is one line among four.
- The beta test's metrics are computed from usage data, which stays optional.

## What to build

- **One ask.** When "동의하고 시작" is pressed with the three 필수 rows ticked and the usage row not ticked, the app
  does not start at once. A bottom sheet (the design system's `BottomSheet`) opens:
  - title: "사용 기록을 보내 주실래요?"
  - body, three sentences in 해요체:
    - "SNU Now는 지금 베타 테스트 중이에요. 사용 기록이 있으면 무엇을 고쳐야 할지 알 수 있어요."
    - "어떤 기능을 썼는지와 얼마나 걸렸는지를 PostHog(미국)에 보내요. 이름, 위치, 묻거나 쓴 내용은 보내지 않아요."
    - "보내지 않아도 모든 기능을 그대로 쓸 수 있어요. 내 정보 › 사용 기록 보내기에서 언제든 켜고 끌 수 있어요."
  - two buttons of the same width and height, one over the other, both always shown: "보내고 시작" (filled) and
    "보내지 않고 시작" (outlined). Neither is a text link.
- **What each answer does.** "보내고 시작" ticks the usage row and agrees with `usage: true`. "보내지 않고 시작" agrees
  with `usage: false`. Closing the sheet by its scrim, its handle or Android's back returns to the consent screen with
  the rows as they were and nothing sent.
- **When it does not ask.** With the usage row ticked. After "전체 동의" was pressed, whatever the rows show afterwards:
  a usage row not ticked then is one the User saw ticked and cleared. After "보내지 않고 시작" was answered, so the
  press that follows a failed send sends at once.
- **No box is ticked for the User**, on the screen or on the sheet. What goes to the account is what the User chose.
- **One name for the receiver.** "PostHog(미국)" is one constant (`USAGE_RECEIVER`) that the usage row's sentence and
  the sheet's both read.
- It applies to a new User and to a User asked again for version 3: both see the same screen.

## Must not break

- Everything of ticket 20: the rows, "전체 동의", the hint, "보기", "로그아웃", the failure's toast and the second press.
- What is sent: `PUT /users/me/consent` with version 3 and the User's choice, once per successful start.
- The wording stays inside the privacy policy's part "사용 기록": what is sent, what is not, the receiver and its
  country, and the switch in 내 정보.

## Acceptance criteria

- [x] 필수 rows ticked, usage row not: "동의하고 시작" opens the sheet with its title, its three sentences and two
      enabled buttons, and nothing is sent. (Integration test.)
- [x] "보내고 시작" sends `usage: true` at version 3 and starts; the phone keeps it. (Integration test.)
- [x] "보내지 않고 시작" sends `usage: false` at version 3 and starts; the phone keeps it. (Integration test.)
- [x] The scrim and Android's back close the sheet: the consent screen stays, the usage row stays not ticked, nothing
      is sent; the next press asks again. (Integration tests.)
- [x] Usage row ticked: no sheet, one press sends `usage: true`. (Integration test.)
- [x] After "전체 동의": no sheet, with the usage row ticked (`true`) or cleared afterwards (`false`). (Integration
      tests.)
- [x] After a failed send, the second press does not ask again, after either answer. (Integration tests.)
- [x] A User asked again for version 3 is asked the same way. (Integration test.)
- [x] The usage row's sentence and the sheet name the receiver from one constant. (Integration test.)
- [x] The Maestro subflow `sign-in.yaml` answers the sheet with "보내지 않고 시작". (Not run on a device.)
- [ ] The sheet on an emulator with the mock build, before and after. (Not done; see Comments.)
- [x] Lint, format and types of the app pass. No native file changes.

## Comments

### Built (2026-12-06)

- `mobile/src/screens/consent-usage-ask.tsx` (new): `USAGE_RECEIVER`, `USAGE_ASK` (the title, the sentences, the two
  buttons' words), `useUsageAsk` (when the sheet opens and what its answers do) and `UsageAsk` (the sheet: a
  `BottomSheet` with a `SheetTitle` head, the sentences, and two `lg` buttons in a `FooterFloor`, `primary` and
  `secondary`).
- `consent-screen.tsx`: `useConsent`'s `agreed` takes the choice to send; "동의하고 시작" calls `useUsageAsk`'s
  `start`; `ConsentRows` tells of a press of "전체 동의" that ticks the rows; `USAGE_ITEM.sentence` reads
  `USAGE_RECEIVER`.
- Accessibility: the title is a header, the sentences are plain text a screen reader reads in order, the buttons are
  named by their words, and the scrim is the button "사용 기록 묻기 닫기".
- Tests: `consent-usage-ask.integration.test.tsx` (new, against the fake main server). The helper
  `startWithoutUsage` in `__tests__/support/consent.ts` presses "동의하고 시작" and then "보내지 않고 시작"; the tests
  that pass the consent screen with the 필수 rows alone use it (`consent`, `consent-account`, `consent-carried-over`,
  `consent-usage-mock`, `loading`, `onboarding`, `invite-link-cold-start`).
- `mobile/maestro/subflows/sign-in.yaml` asserts the sheet's title and taps "보내지 않고 시작".
- `mobile/README.md` describes the sheet.

### The wording against the privacy policy

Read against the part "사용 기록" of `mobile/src/screens/legal-texts/privacy.ts`:

- "어떤 기능을 썼는지와 얼마나 걸렸는지를 … 보내요": the policy lists the features requested and their results, and
  the times of the app's start, a screen, a request and an answer. The sentence has no "만": the policy also lists the
  account's internal id and the phone's model, which the sheet does not enumerate and does not deny.
- "이름, 위치, 묻거나 쓴 내용은 보내지 않아요": the policy says "이름, 이메일, 학번, 위치, … AI 어시스턴트에게 쓴 말과
  그 답, 그 밖에 입력한 내용은 보내지 않아요".
- "PostHog(미국)": the policy says PostHog, Inc., on servers in the United States.
- "보내지 않아도 모든 기능을 그대로 쓸 수 있어요. 내 정보 › 사용 기록 보내기에서 언제든 켜고 끌 수 있어요": the policy
  says "고르지 않아도 모든 기능을 그대로 쓸 수 있어요" and "내 정보 › 사용 기록 보내기에서 언제든 켜고 끌 수 있어요".
- "베타 테스트 중" and "무엇을 고쳐야 할지 알 수 있어요": the policy's purpose is "어떻게 쓰는지 알고 고치기 위해".
  The policy does not use the word 베타; the sentence promises nothing.

### Checks (2026-12-06)

- App (`mobile/`), locally: `pnpm lint` (oxlint and the test-level check, 926 test files named by level),
  `pnpm typecheck`, `pnpm format:check`.
- The integration tests were not run locally: the machine was loaded, and two local runs were stopped before either
  reported a test. They run on GitHub, in a hand-started run of `ci.yml` on this branch; the pull request names the
  run.
- Not run: the Maestro flow, and a phone.

### Screens

None taken. `emulator-5554` had the app in front on another session's Metro, so the before and after pictures of the
sheet are missing.

### Agent usage (2026-12-06)

- Agent time: about 2 hours 30 minutes (estimate), one agent in one worktree, of which about 1 hour 45 minutes was
  waiting on local Jest runs that were stopped.
- Tokens (estimate, not read from the session's records): input about 6 million, nearly all cache reads, with about
  0.3 million cache writes; output about 45 thousand. No subagents.

### Screens (2026-12-06, later)

Another session took two pictures on the emulator, the consent screen and the sheet; they are in the pull request.
The sheet's picture shows the third sentence as it was before the review.

### Review of pull request 1051 (2026-12-06)

- **The screen under the ask.** While the sheet is open the consent screen's column is hidden from a screen reader
  (`accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"`, as the 파티 form does under its
  picker) and its rows take no press. `useUsageAsk` is given whether the three required rows are ticked: an answer
  without them closes the sheet and sends nothing. The title is announced when the sheet opens. One more integration
  case.
- **The third sentence** now says first that nothing is lost by saying no, in the policy's words. No link to the
  policy's part was added to the sheet: the row's "보기" stays the way to it. A link from the sheet would push the legal
  screen over an open sheet, which was not tried on a device.
- **Words kept whole.** The sheet's sentences carry `lineBreakStrategyIOS="hangul-word"`, the app's usual way. It is an
  iOS setting; the app has no way for Android, where a line can still break inside a word.
- **The terms' sentence** on when the agreement is recorded ("동의하고 시작"을 누르면 …) is left as it is, for the next
  revision of the legal texts.
- Checked locally: `pnpm lint`, `pnpm typecheck`, `pnpm format:check`. The integration tests run on GitHub.

### Agent usage (2026-12-06, the review)

- Agent time: about 25 minutes (estimate), one agent.
- Tokens (estimate, not read from the session's records): input about 2 million, nearly all cache reads; output about
  10 thousand. No subagents.
