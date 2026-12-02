# 18: Beta: the policy's new kinds of usage data and `CONSENT_VERSION` 2

Parent: [P08 spec](../spec.md), [Beta additions](../spec.md#beta-additions)
Status: needs-triage
Priority: must. Blocks every other Beta ticket from shipping (not from being built).
Blocked by: None

Native files: none. Releases: one `all` Release (the main server, then its over-the-air update), before recruiting on
the evening of 2026-12-06.

## What happens now

- The policy's part "사용 기록" (`mobile/src/screens/legal-documents.ts`, `USAGE_PART`) lists the events of tickets 12
  to 14 only.
- `CONSENT_VERSION` is 1 in `main-server/src/users/consent.ts` and `mobile/src/consent/kept-consent.ts`. The main
  server's `usageMayBeSent` takes an account at that version or later with usage chosen; `UsersService.agree` stores a
  higher version and refuses a lower one.
- A User who agreed on the phone before the account kept consent (the old `consented: true`) was carried over quietly
  to version 1 with usage off (ticket 11) and is never asked.
- The consent screen has ticket 17's two answers for usage data.

## What to build

- **The policy's part "사용 기록"** gains, in the same plain Korean, the new kinds of the spec's table: Friends among a
  파티's members (counts), whether two new Friends were in one 파티, the Assistant's answer kinds, answer time and the
  buttons pressed under an answer, the timetable's reading results (counts, never the picture or a class), set-up steps,
  Location Sharing turned on or off and its level (never a position), the survey card, the bug report button,
  notifications opened and 새내기 가이드 views. The list of what is never sent stays and gains "다른 사람이 누구인지".
- **A paragraph on the database snapshot** (ticket 27): what it holds (ids and times of 파티, members, Friendships and
  Parties; no names, titles, places or text), that it covers every User of the beta whether or not they chose usage
  data, that only the team reads it, where it is kept (AWS's Seoul Region, as the database) and that it is deleted at
  the course's end.
- **`CONSENT_VERSION` 2** in both files, in this pull request.
- **The carry-over** of the old `consented` flag applies to version 1 only: a phone with the old flag and an account
  below version 2 sees the consent screen.
- All wording is reviewed by a person before the Release (as ticket 11's was).

## Must not break

- Sentry's part and its switch.
- The consent screen's two answers and the switch "사용 기록 보내기", which writes the same account value.
- A sign-in on a new phone after agreeing to version 2 is not asked again.

## Acceptance criteria

- [ ] The part names every new kind, and the snapshot paragraph says what, whom, who reads it and until when.
- [ ] Both `CONSENT_VERSION`s are 2. (A unit test on each side reads the constant against the other's README line, or
      each side's existing consent tests are updated.)
- [ ] An account at version 1 sees the consent screen at its next start, and the main server sends nothing for it until
      it answers. (Integration tests: the app's `consent-account`, the main server's `consent` and `usage-events`.)
- [ ] A phone with the old `consented: true` and an account at version 1 or none is asked, not carried over.
      (Integration test.)
- [ ] An account that agreed to 2 on one phone is not asked on another. (Integration test.)
- [ ] The fingerprint is unchanged.
- [ ] A person reviewed the Korean wording, and the Release ran before 2026-12-06 18:00.

## Comments
