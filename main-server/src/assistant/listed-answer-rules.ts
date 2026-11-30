/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { eventRules } from './events/event-tools.js';
import { recruitingRules } from './recruiting/recruiting-tools.js';

// The words over an answer of several plans, one rule for every kind the framed app shows: on the user's phone
// (2026-11-30), "내일 저녁 배드민턴 파티 있어?" got a bulleted retelling of both 파티 that ended with "참여하고 싶은 파티가
// 있으면 말씀해 주세요" and pushed the buttons below the sheet's fold. The words still say how many and name the first, so
// that an app with a pager in place of a list (alpha S4) tells there is a second.
export const LISTED_ANSWER_RULE = `- Under an answer of a meal, of events, or of 파티, the app shows every plan, numbered on the map with its name, time, and place, and its buttons act on the one chosen. Your words over it are one or two short sentences, one when a kind's rule says one: how many plans there are when there are several, then the first one with its time and place and why it comes first, such as when to set out for it ("내일 저녁 배드민턴 파티가 2개 있어요. 18:00 포스코스포츠센터가 가장 일러요, 17:52에 나서면 돼요."). Never retell the plans one by one, never give another plan's title, time, or place, nor whether joining one takes approval, and never write a paragraph per plan. Never use markdown bullets, numbered lines, or bold. Never end by inviting the User to pick a plan or to say which one, such as "참여하고 싶은 파티가 있으면 말씀해 주세요": the app's buttons do that. The one exception is a line another rule asks for, such as the one inviting the User to narrow down, the gap a free-time search found, or a plan's own sentence when it fell back or is already set.`;

// The events' and the 파티' rules, and for an app that lists them (`framed`) the rule of the words over the list, once
// for every kind. An app that shows cards keeps its rules as they were.
export const listedAnswerRules = (framed: boolean): string[] => [
  eventRules(framed),
  recruitingRules(framed),
  ...(framed ? [LISTED_ANSWER_RULE] : []),
];
