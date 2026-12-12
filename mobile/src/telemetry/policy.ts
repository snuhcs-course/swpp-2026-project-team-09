/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

// The values the privacy policy's part "사용 기록" names since the documents of consent version 3 (P08 tickets 19 to
// 22). A gate is on once a sentence of that policy names every value it releases, and off while one is not named
// (`docs/usage-events.md`, "Gates", has the sentences):
// - `requestId`: the request's id on an event;
// - `flowOutsideAssistant`: a flow id for the actions that had none before ticket 19, a friendship and a timetable
//   import. What ticket 18 already sends, a fresh flow id for an `origin: none` 파티, plan or seat's booking, is
//   unchanged;
// - `answerTopic`: an answer's `topic`, the `origin_topic` of what started from it, and its shape in counts and a
//   yes/no: how many Plans, for how many people, and whether with others;
// - `answerDetail`, off: an answer's `topics` (every topic of it, where the policy names one word), and the words
//   `no_plan` and `refusal_kind` (where the policy names the answer's shape in counts and yes/no only);
// - `questLifecycle`: `quest_change_*`, a Quest marked done or not, changed, left or ended;
// - `questMembers`, off: `quest_change_*` of a member removed and of a Quest handed over. The policy names a leaving,
//   and neither of these;
// - `tabs`: the 행사 tab's star, filter and party button, a 모집글 and the 파티 form opened, and what was pressed on
//   the 오늘 tab, in 알림 and on the map, by its kind;
// - `partyStanding`, off: how the User stands to a 파티, which is `viewer` on `party_post_viewed` and the press of
//   an event's party button that opens the User's own 파티 of it (`what: own`). The policy names a 모집글 opened and
//   같이 갈 사람 찾기 pressed, and neither of these;
// - `pushSent`: the random id of a tapped push, which the main server put in it;
// - `tour`: the Tour's and the tabs' tours' events, and `practice` on an event sent in Practice;
// - `performance`: how long the app took to start and the map to be ready, and `duration_ms` on the actions that had
//   none.
// A gate that is on releases its values only while the phone's copy of the account's consent holds
// `POLICY_CONSENT.version` or later with usage chosen (`released` in `usage.ts`, the one place that decides). Turning
// a gate off here is the way back for every User at once.
export const POLICY: {
  requestId: boolean;
  flowOutsideAssistant: boolean;
  answerTopic: boolean;
  answerDetail: boolean;
  questLifecycle: boolean;
  questMembers: boolean;
  tabs: boolean;
  partyStanding: boolean;
  pushSent: boolean;
  tour: boolean;
  performance: boolean;
} = {
  requestId: true,
  flowOutsideAssistant: true,
  answerTopic: true,
  answerDetail: false,
  questLifecycle: true,
  questMembers: false,
  tabs: true,
  partyStanding: false,
  pushSent: true,
  tour: true,
  performance: true,
};

export type Gate = keyof typeof POLICY;

// The first version of the legal documents whose privacy policy names the gates' values (P08 ticket 20). A value of
// its own, not the app's `CONSENT_VERSION`: while the documents the app shows are older, the phone's copy never holds
// this version with usage chosen, and no gate releases anything. An object, as `POLICY` is, so that a test of the
// whole app can stand at the version it has.
export const POLICY_CONSENT: { version: number } = { version: 3 };
