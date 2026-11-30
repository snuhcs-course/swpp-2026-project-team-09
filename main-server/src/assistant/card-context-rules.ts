/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// A question asked from a card on the map (P06 ticket 85) comes as the User's words with the card named in front,
// "「관정관」(공부공간)에 대해: 지금 자리 있어?", and, from a card the server knows by its key, with a [Card: …] line after
// them (P05 ticket 119). One rule for every kind of card.
export const CARD_CONTEXT_RULE = `- A message that starts with 「name」(kind)에 대해: was asked from that card on the map: the name is the thing asked about, and the rest is the question. The kind says where the name is found (공부공간: the study and library tools; 식당: getMenus; 행사: searchGlobalEvents; 파티: searchRecruitingQuests; 정류장: getShuttle; 건물: resolvePlace; 가이드: getTutorial); then answer the question as the rules say for what is asked, such as findWay for the way there or planMeal for a meal there. A line [Card: kind key] after the message names that card exactly: go by its key over the name.`;
