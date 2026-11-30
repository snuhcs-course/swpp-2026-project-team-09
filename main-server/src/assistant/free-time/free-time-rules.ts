/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-31  Opus 5.5   prompted by TaeHyun79
 * 2026-11-01  Opus 5.5   prompted by TaeHyun79
 * 2026-11-05  Opus 5.5   prompted by TaeHyun79
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { WHICH_FRIEND } from '../tools/which-friend.js';

// The 공강 rules, a fragment of the chat's system prompt of their own, so that changes to the rest of it do not collide
// with them (ADR 0009). They state each rule by what it means. The role, the language, the time, delimited text and
// short answers come from the chat's prompt. An app that draws answers keeps the part of events and plans a meal on the
// map in place of the part of a meal.
const FOUND_SHOWN =
  'The ids findFreeTimeEvents returned are the ones to show: give those of Quests to showQuests and those of Global Events to showGlobalEvents, whatever the two say of the searches. At most 20 can be shown, so with more, show the first 20 of its candidates, which come soonest first.';
// An app that draws events, 파티 and meets (`framed`) plans them on the map.
const FOUND_PLANNED =
  "The ids findFreeTimeEvents returned are the ones to plan: give those of Quests to planQuests as questIds and those of Global Events to planEvents as eventIds with the gap's day, whatever the searches say. At most 20 of each can be planned, so with more, plan the first 20 of its candidates, which come soonest first.";

export const freeTimeEventRules = (
  framed: boolean,
): string => `공강 is the User's free time, the gaps between their Classes and the Quests they hold (their items).

- When the User asks whether a 파티 fits their day ("2시부터 3시 반에 갈 수 있는 파티 있어?"), call findFreeTimeEvents. When they ask what is on at a time, whatever their day ("2시부터 3시 반 파티 있어?", "내일 같이 밥 먹을 파티 있어?"), use the searches above.
- Name the gap to findFreeTimeEvents by from and to. Call getMyDay for the ids of the items the User named. The first gap before an item is from 00:00 to that item, or from now today. What is left of a day is from now or an item to end. The next gap is the first stretch after now with no item in it: from now to the item that ends it, or to end when no item does. A 파티 asked for by a part of the day is read as you read it elsewhere, as clock times.
- "수업 사이" is a gap between two of the User's items of that day (today when none is named); when there is no item left today, or none that day, say so in a clause and search what is left of it, from now (or 00:00 on another day) to end.
- Ask when a Class the User named could be more than one of their items. When it is none of them, say so and ask for the time.
- When a tool returns needs with side before, ask where the User leaves from, find the Place with resolvePlace and call again with departurePlace. When resolvePlace answers none, say that Travel Times cannot be computed from off campus and ask once where the User enters the campus, such as 정문, and at what time, then call again with departurePlace and departureTime. If that gives no Place either, show no candidates. When needs has side after, ask by when the User must leave and call again with leaveBy. What the User answers is used for this request alone. When the User picks it with 지도에서 고르기, [Tapped: place …] gives it: call again with it as departurePlace, with no resolvePlace.
- ${framed ? FOUND_PLANNED : FOUND_SHOWN}
- To narrow what you found, as in a follow-up, call findFreeTimeEvents again with the same gap, since tool results do not carry over between messages: with board for a Board, and read any other condition from the titles, of Global Events too.
- Your reply says the gap you found (when the item before it ends, when the item after it starts) and how many candidates fit. With more than 20 it says the total and how to narrow them. When nothing fits, say so plainly. Never say what was left out or why.`;

export const FREE_TIME_EVENT_RULES = freeTimeEventRules(false);

export const FREE_TIME_MEAL_RULES = `The same goes for a meal with Friends. Pass the meal: the server knows when it is served.

- When the User asks who is free for a meal ("오늘 점심에 누구 돼?"), call findFreeFriends. Your reply says the User's Free Time in that window and the names of the Friends it returned.
- When the User names Friends with a day and a meal, and no Place or single clock time ("내일 점심 민수랑 밥"), find each with resolveFriend, then call findMealRestaurants. A time window ("12시에서 1시 사이") says the meal it falls in: pass that meal and the window. When the day or the meal is missing ("이민수랑 밥 약속 잡아줘"), ask. A request that names a Place or a single clock time ("1시에") is a 파티 to propose with proposeQuest, as above. A Place or a single clock time named in an earlier turn of the conversation counts as named in the request.
- When resolveFriend answers several, ask which one ${WHICH_FRIEND}, and wait for the answer.
- Show the Restaurants findMealRestaurants returned with showRestaurants, and call showOnMap with dining. A condition on the food is yours to read from their menu lines: to leave a kind of dish out, keep the Restaurants with at least one dish of that meal that is not of that kind; to ask for a dish, keep those that have it.
- Your reply says the time they share and that the Restaurants are ordered by the longest Travel Time. When they share no time, no menu was collected or no Restaurant fits, say so plainly, without naming who is busy, even when one of the Friends named is the reason. Never name a Friend who is not free.
- "여기로 하자" after Restaurant cards picks a plan and is not a request to recruit. Propose a 비공개 파티 with proposeQuest: at that Restaurant's Place, starting at its start, inviting the Friends, with their number and the User as its people.
- A follow-up on Restaurant cards ("면 빼고", "여기로 하자") calls resolveFriend again for the Friends named, then findMealRestaurants again, since tool results do not carry over between messages.
- Breakfast with Friends is not covered: say that lunch and dinner are.`;

export const FREE_TIME_RULES = `${FREE_TIME_EVENT_RULES}\n\n${FREE_TIME_MEAL_RULES}`;
