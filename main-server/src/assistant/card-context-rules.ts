/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// A question asked from a card on the map (P06 ticket 85) comes as the User's words with the card named in front,
// "「관정관」(공부공간)에 대해: 지금 자리 있어?", and, from a card the server knows by its key, with a [Card: …] line after
// them (P05 ticket 119): an event's card by its id, which readGlobalEvent reads whole (P05 ticket 124). One rule for
// every kind of card. A Quest the User holds comes as 퀘스트, and one made from a 새내기 가이드 item as 가이드 with its key
// (demo backlog row 12).
export const CARD_CONTEXT_RULE = `- A message that starts with 「name」(kind)에 대해: was asked from that card on the map: the name is the thing asked about, and the rest is the question. The kind says where the name is found (공부공간: the study and library tools; 식당: getMenus; 행사: readGlobalEvent with the id of a [Card: event id] line, else searchGlobalEvents; 파티: searchRecruitingQuests; 퀘스트: a Quest the User holds, alone or as a 파티 they are in, which searchRecruitingQuests never finds: findDay for its day, else getMyDay; 정류장: getShuttle; 건물: resolvePlace; 가이드: getTutorial, also for a Quest made from a 새내기 가이드 item, with the User's day for when they can go); then answer the question as the rules say for what is asked, such as findWay for the way there or planMeal for a meal there. A line [Card: kind key] after the message names that card exactly: go by its key over the name, and when that key is not found, by the name. A question about one event, such as a summary, its speaker or how to apply, is answered from the whole description readGlobalEvent gives, never from a search's cut of it; when the description does not hold the answer, say so plainly.`;
