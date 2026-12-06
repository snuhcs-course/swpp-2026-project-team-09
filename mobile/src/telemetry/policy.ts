/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

// The values the privacy policy's part "사용 기록" on the main line does not name yet (P08 tickets 19 and 21). Each is
// built and left off, and is turned on with the policy's wording, not before. The gates of ticket 21 are named after
// what the revised policy's paragraphs name (P08 ticket 20, the part's paragraphs 7 to 12), one gate a paragraph, so
// that one change turns them on once that policy is the one the Users agreed to:
// - `requestId`: the request's id on an event;
// - `flowOutsideAssistant`: a flow id for the actions that had none before ticket 19, a friendship and a timetable
//   import. What ticket 18 already sends, a fresh flow id for an `origin: none` 파티, plan or seat's booking, is
//   unchanged;
// - `answerTopic` (paragraph 7): an answer's `topic` and `topics`, the `origin_topic` of what started from it, and
//   what it held beyond its kind: how many Plans, for how many people, why it had none, and a refusal's kind;
// - `questLifecycle` (paragraph 8): `quest_change_*`, a Quest marked done or not, changed, left or ended;
// - `tabs` (paragraph 9): the 행사 tab's star, filter and party button, a 모집글 and the 파티 form opened, and what
//   was pressed on the 오늘 tab, in 알림 and on the map, by its kind;
// - `pushSent` (paragraph 10): the random id of a tapped push, which the main server put in it;
// - `tour` (paragraph 11): the Tour's and the tabs' tours' events, and `practice` on an event sent in Practice;
// - `performance` (paragraph 12): how long the app took to start and the map to be ready, and `duration_ms` on the
//   actions that had none.
export const POLICY: {
  requestId: boolean;
  flowOutsideAssistant: boolean;
  answerTopic: boolean;
  questLifecycle: boolean;
  tabs: boolean;
  pushSent: boolean;
  tour: boolean;
  performance: boolean;
} = {
  requestId: false,
  flowOutsideAssistant: false,
  answerTopic: false,
  questLifecycle: false,
  tabs: false,
  pushSent: false,
  tour: false,
  performance: false,
};
