# 25: Beta: the survey card, the bug report button, a notification opened, and the 새내기 가이드 viewed

Parent: [P08 spec](../spec.md), [Beta additions](../spec.md#beta-additions) (rows 20 to 23)
Status: needs-triage
Priority: must (row 20), good (row 21), spare (rows 22 and 23). Each part can ship alone.
Blocked by: 18 to ship. Row 20 needs the in-app survey card and row 21 the bug report button in 내 정보 (plan
sections 5.1 and 5.2), which no ticket builds yet; until they exist, those two parts wait.

Native files: none. Releases: an over-the-air update, and for row 22 a main server Release first.

## What happens now

- There is no survey card and no bug report button on the main line.
- A notification's tap is handled by `use-notification-links.ts` (`mobile/src/push/`, `onPushTap`, `lastPushTap`). The
  push carries only `url` in its data (`main-server/src/push/push.service.ts`); the Notification's `kind` (such as
  `join-asked`, `holder-note`, `party-activated`) stays on the server.
- The 새내기 가이드's list and its 12 guides are in `screens/main/tutorial/` and `features/tutorial/`; opening them sends
  nothing.

## What to build

- **`survey_card_shown`, `_opened`, `_dismissed`, `_submitted`**, from the card once it exists; `_submitted` only if the
  card knows it (a form that opens outside the app does not, and then only `_opened` is sent).
- **`bug_report_opened`** with the scrubbed `route` of the screen the button was pressed on.
- **`push_opened`** with `kind` `invitation`, `join_request`, `holder_note`, `party_news` or `other`. The main server adds
  the Notification's `kind` to the push's data beside `url`; the app maps it (an unknown or missing kind is `other`). A
  tap that opens the app cold sends it once.
- **`guide_viewed`** with `guide`: `list`, or the guide's key from its fixed list of 12.
- Registry and README.

## Must not break

- What a tapped notification opens; the push's `url`.
- The guide's flow.

## Acceptance criteria

- [ ] Each of the card's four events is sent once at its moment. (Integration test, once the card exists.)
- [ ] The bug button sends its route, scrubbed. (Integration, once the button exists.)
- [ ] A push of each kind sends `push_opened` with its word, warm and cold, once. (Integration over a faked
      notifications module; main server integration test for the data's `kind`.)
- [ ] The list and each guide send `guide_viewed`. (Integration.)
- [ ] The fingerprint is unchanged.

## Comments
