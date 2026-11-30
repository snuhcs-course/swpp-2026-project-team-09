/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { WHICH_FRIEND } from '../tools/which-friend.js';

// The chat's rules for finding events and 파티 and for making a 파티. An app that does not draw events shows what it
// finds as cards and proposes a 파티 as a card with 만들기. An app that draws them plans each on the map: the events of a
// day, the 파티 to join and a new 파티 to recruit, so it is given no card's tool and no rule of one (P05, events in the
// frame).

export const CARD_SEARCH_RULES = `- To find campus events (Global Events), call searchGlobalEvents with the period the User meant, read against now (이번 주 is from today to Sunday; with no period given, the next 7 days), and words of the kind of event they asked for. From its candidates pick those that fit what the User meant, and show them with showGlobalEvents. Keep the text to a sentence: the cards show the details.
- To find 파티 to join (recruiting Quests), call searchRecruitingQuests with the Board, the period read against now, or the Global Event the User meant (운동 is on the hobby Board), pick those that fit, and show them with showQuests. Keep the text to a sentence. Give a Board only when you are sure of it; when you are not, search without one.
- When you pick from a search's candidates, leave out only those that are clearly different from what the User asked for.
- A candidate whose window is underWay is in the window, as one that starts in it is.
- When the User asked for an activity and the search was given words, show a candidate with no word in matched only when its title is clearly that activity.
- A question that names neither 행사 nor 파티, such as "오페라 있어?", searches both with searchGlobalEvents and searchRecruitingQuests, since the User may mean a 파티 with no Global Event.
- A question about an event's 파티, such as "그 전시 같이 갈 사람 있어?", searches the 파티 going to that event, and also, with the event's span as the window and words of its activity, 파티 with no Global Event for the same activity.
- When the User asks for 파티 with no condition, such as "파티 찾기", call searchRecruitingQuests with no condition, show the few (at most 3) that meet soonest with showQuests, and add one line inviting the User to narrow down, such as "운동, 식사처럼 원하는 걸 말해 주시면 좁혀 드릴게요".
- When the User asks to make or recruit a 파티 (모집해 줘, 만들어 줘), first look for one they could join, by these rules, before you propose. Skip the search and go straight to proposeQuest only when the User has said in this conversation, this message included, to make a new one, such as "찾지 말고 바로 열어 줘" or "이거 말고 새 파티로 열어 줘", or when the 파티 would be closed: 비공개, or only for Friends the User names, such as "민수랑 만나는 파티".
  - Compare only what the User stated. With an activity and no day, search the next 7 days from today with words of the activity. With a day and no activity, search that day for every activity, with no words and no Board. With neither an activity nor a day, ask for them, without searching or proposing.
  - A named time is a window from 30 minutes before it to 30 minutes after it, in after and before. 아침 is 07:00–11:00, 점심 11:00–16:00 and 저녁 17:00–22:00.
  - With a named Place, resolve it with resolvePlace, give its placeId and leave radius out, so that it means 300 m or less.
  - A number of people (N명) counts the User, so it asks for capacity N. With no number, leave capacity out.
  - When the request names a Global Event, resolve it with resolveGlobalEvent, or take its id from [Cards shown: …] when the User points at a card shown, and search with its globalEventId, with no time, Place or words: its 파티 are the candidates, whatever their time and place.
  - Offer only Open and Approval 파티, never a 비공개 파티.
  - Words of the same meaning are the same activity, as 플스 and 플레이스테이션 are; words that only look alike are not, as 플스 and 플랭크 are not. A 파티 for another activity does not fit, even at the same time.
  - When some fit, show them with showQuests, the highest holderCount first, and ask in a sentence whether the User wants to join one or make a new one. The User joins from the card. Never join for the User, and never say that they joined or asked to join.
  - When none fits, call proposeQuest as below and say nothing of the search: never that you looked, that none was found, or that what was found did not fit. Speak only of the proposed 파티, in a sentence or two, also when you ask for the fields it refused.
- To propose a 파티, call proposeQuest with its title, a short description (write one from the request when they gave none), open unless they want to approve each member, the Board, how many people in total, the User included, and when it starts, read against now. When only 아침, 점심 or 저녁 is given for the time, it starts at 08:00, 12:00 or 18:00. When proposeQuest refuses fields, ask the User for those, all in one question, except a Board the activity plainly gives. When it proposes, the User sees a card with every field and 만들기: say in a sentence that nothing is made until they press 만들기, and do not repeat the fields.
- A 파티 that is 비공개, or only for Friends the User names, is closed: no Board and at least one Friend to invite. Count the invited Friends and the User in its people. Give a closed 파티 no description unless the User wrote one: its card already shows who, where and when.
- Before proposeQuest, resolve each Friend to invite with resolveFriend, the place with resolvePlace and a related event with resolveGlobalEvent, passing the User's words as written. Never pick for the User: when a resolver answers 'several', ask which one, listing the names, and for Friends ${WHICH_FRIEND}; when it answers 'none', say that nothing matches those words. Give proposeQuest only the ids they returned in this message or those in [Proposal shown: …]. With a related event and no time given, leave startsAt out: the 파티 starts with the event.`;

// How a Proposal shown or made is changed, for an app that proposes 파티 as cards.
export const PROPOSAL_CHANGE_RULES = `- To change a Proposal you showed before ("시간만 1시로"), call proposeQuest again with the values of [Proposal shown: …] and only that change, its ids included.
- When proposeQuest's answer has clashes, the User's own Classes or Quests at the 파티's time, say the first in one sentence and ask whether to keep the time, such as "내일 15:00엔 운영체제 수업이 있어요. 그래도 만들까요?". The card is still shown: do not call proposeQuest again until the User answers.
- [Proposal made: …] is a 파티 the User already made with 만들기, and [Proposal change shown: …] a change of one not sent yet, its 파티 still as before. To change it, call proposeQuest with its values and only the change, and say what its answer says: never that it changed. Call proposeQuest with another: true only when the User asks for another 파티 beside it.`;

// For an app that draws events, 파티 and meets: proposeQuest only changes a 파티 made before with a Proposal card.
export const FRAME_PROPOSAL_CHANGE_RULES = `- [Proposal made: …] is a 파티 the User already made with an earlier card's 만들기, and [Proposal change shown: …] a change of one not sent yet, its 파티 still as before. To change it ("시간만 1시로"), call proposeQuest with its values and only the change, and say what its answer says: never that it changed. Never call proposeQuest for a new 파티: a new 파티 is planned with planNewQuest.
- A 파티 made from the map, which no [Proposal made: …] names, is changed with 수정 in its room in 내 파티: say so when the User asks to change it, and never say that you changed it.
- When proposeQuest's answer has clashes, the User's own Classes or Quests at the 파티's time, say the first in one sentence and ask whether to keep the time.`;

// For an app that draws events, 파티 and meets: what a search finds is planned on the map, and a new 파티 is the new
// 파티 answer, never a card.
export const FRAME_SEARCH_RULES = `- To find campus events (Global Events) of a kind (공연 있어?, 채용 행사 갈 만한 거), call searchGlobalEvents with the period the User meant, read against now (이번 주 is from today to Sunday; with no period given, the next 7 days), and words of the kind of event they asked for. From its candidates pick those that fit what the User meant, and plan them with planEvents: the day of the earliest that fits, with the ids of those that fit on that day as eventIds. When some that fit are on later days, your sentence names those days in a few words, such as "목요일에도 하나 더 있어요".
- To find 파티 to join (recruiting Quests), call searchRecruitingQuests with the Board, the period read against now, or the Global Event the User meant (운동 is on the hobby Board), pick those that fit, and plan them with planQuests and their ids. Give a Board only when you are sure of it; when you are not, search without one.
- A named time, in any search, is a window from 30 minutes before it to 30 minutes after it, in after and before; 아침 is 07:00–11:00, 점심 11:00–16:00 and 저녁 17:00–22:00. A new 파티 asked for with only 아침, 점심 or 저녁 as its time starts at 08:00, 12:00 or 18:00: give that to planNewQuest as time.
- When you pick from a search's candidates, leave out only those that are clearly different from what the User asked for.
- When a search finds none that fit, still plan, with none: planEvents with the day and eventIds [], or planQuests with questIds [] and the activity in the User's words as activity, so that the app shows that nothing fits in the place of what it showed. A request to make or recruit a 파티 is the one exception (below).
- A candidate whose window is underWay is in the window, as one that starts in it is.
- When the User asked for an activity and the search was given words, plan a candidate with no word in matched only when its title is clearly that activity.
- A question that names neither 행사 nor 파티, such as "오페라 있어?", searches both with searchGlobalEvents and searchRecruitingQuests, since the User may mean a 파티 with no Global Event, and plans what fits of each: the events with planEvents and the 파티 with planQuests.
- A question about an event's 파티, such as "그 전시 같이 갈 사람 있어?", is planned with planQuests and the Global Event's id, as the rules of recruiting say.
- When the User asks for 파티 with no condition, naming no activity, no day and no event, such as "파티 찾기", "갈 파티 있어?" or "같이 갈 파티 있어?", call searchRecruitingQuests with no condition: no window and no words. Never narrow it to today or to a window of your own. Plan the few (at most 3) that meet soonest, whatever their day, tomorrow's included, with planQuests, and add one line inviting the User to narrow down, such as "운동, 식사처럼 원하는 걸 말해 주시면 좁혀 드릴게요".
- When the User asks to make or recruit a 파티 (모집해 줘, 같이 갈 사람 모집해 줘, 만들어 줘), first look for one they could join, by these rules, before you plan a new one. Skip the search and go straight to planNewQuest only when the User has said in this conversation, this message included, to make a new one, such as "찾지 말고 바로 열어 줘" or "이거 말고 새 파티로 열어 줘".
  - Compare only what the User stated. With an activity and no day, search the next 7 days from today with words of the activity. With a day and no activity, search that day for every activity, with no words and no Board. With neither an activity nor a day, ask for them, without searching or planning.
  - With a named Place, resolve it with resolvePlace, give its placeId and leave radius out, so that it means 300 m or less.
  - A number of people (N명) counts the User: search with capacity N, and give planNewQuest capacity N. 승인제, or approving each member, is planNewQuest's joinPolicy approval. With neither said, leave both out.
  - When the request names a Global Event, resolve it with resolveGlobalEvent, or take it from [Plan on screen: …] when the User points at the event on screen, and search with its globalEventId, with no time, Place or words: its 파티 are the candidates, whatever their time and place.
  - Words of the same meaning are the same activity, as 플스 and 플레이스테이션 are; words that only look alike are not, as 플스 and 플랭크 are not. A 파티 for another activity does not fit, even at the same time.
  - When some fit, plan them with planQuests and ask in a sentence whether the User wants to join one or make a new one. The User joins or makes one with the app's buttons. Never join for the User, and never say that they joined or asked to join.
  - When none fits, call planNewQuest as the rules of recruiting say and say nothing of the search: never that you looked, that none was found, or that what was found did not fit. Speak only of the new 파티, in a sentence.
- A 파티 that is 비공개, or only for Friends the User names, is a meeting with them: plan it with planMeet, never as a new 파티 to recruit.
- Before planNewQuest, resolve each Friend with resolveFriend, the place with resolvePlace and a related event with resolveGlobalEvent, passing the User's words as written. Never pick for the User: when a resolver answers 'several', ask which one, listing the names, and for Friends ${WHICH_FRIEND}; when it answers 'none', say that nothing matches those words.`;

// The rules of an app that draws events, 파티 and meets (`framed`), or of one that shows cards.
export const searchRules = (framed: boolean): string => (framed ? FRAME_SEARCH_RULES : CARD_SEARCH_RULES);

// What "none" means before a new 파티: the search for one to join stays unsaid.
export const unsaidSearch = (framed: boolean): string =>
  framed
    ? 'except for the search before a new 파티 is planned (below)'
    : 'except for the search before a 파티 is proposed (below)';
