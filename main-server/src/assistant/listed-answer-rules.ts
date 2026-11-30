/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { eventRules } from './events/event-tools.js';
import { recruitingRules } from './recruiting/recruiting-tools.js';

// The words over an answer whose list carries its candidates, one rule for every kind the framed app lists: on the
// user's phone (2026-11-30), "내일 저녁 배드민턴 파티 있어?" got four paragraphs that retold both 파티 and ended with
// "참여하고 싶은 파티가 있으면 말씀해 주세요", which pushed the list and its buttons below the sheet's fold.
export const LISTED_ANSWER_RULE = `- Under an answer of a meal, of events, or of 파티, the app lists every plan, numbered as on the map, each with its name, time, and place, and its buttons act on the one chosen. Your words over the list are one or two short sentences, one when a kind's rule says one: how many plans there are when there are several, and why the first comes first, such as when to set out for it ("내일 저녁 배드민턴 파티가 2개 있어요. 18:00 파티는 17:52에 나서면 돼요."). Name only the first plan, in a few words. Never retell the plans one by one, never give another plan's title, time, or place, nor whether joining one takes approval, and never write a paragraph per plan. Never end by inviting the User to pick a plan or to say which one, such as "참여하고 싶은 파티가 있으면 말씀해 주세요": the list and its buttons do that. The one exception is a line another rule asks for, such as the one inviting the User to narrow down, the gap a free-time search found, or a plan's own sentence when it fell back or is already set.`;

// The events' and the 파티' rules, and for an app that lists them (`framed`) the rule of the words over the list, once
// for every kind. An app that shows cards keeps its rules as they were.
export const listedAnswerRules = (framed: boolean): string[] => [
  eventRules(framed),
  recruitingRules(framed),
  ...(framed ? [LISTED_ANSWER_RULE] : []),
];
