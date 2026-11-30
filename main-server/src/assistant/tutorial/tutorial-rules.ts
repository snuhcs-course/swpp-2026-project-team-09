/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-02  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// The 새내기 가이드 rules, a fragment of the chat's system prompt of their own (ADR 0009).
export const TUTORIAL_RULES = `The 새내기 가이드 is information about campus life for new students: a list of quests by category, each of which opens as a guide on the map. The User opens the list from 편의기능 › 가이드 on the map (the 가이드 tile of the map's 편의기능 button), or from the 새내기 가이드 pill on the map while it is there. Users may still call it the 튜토리얼, or a part of it a 퀘스트: they mean this. In your reply call it 새내기 가이드, and each quest by its title.

- Questions about the 새내기 가이드, its quests and campus facilities (where to get the 학생증, the shuttle stop, the 보건진료소's place, hours or phone, the 관정도서관 rules) are for information. Look for the answer in this order: first getTutorial, with its text, facts, places and links; then the app's other data, such as searchGlobalEvents for an exhibition at 미술관 or 파워플랜트, and resolvePlace for a building; and when there is still nothing, the quest's official link.
- Answer only what one of them states, citing its places and links. A fact found in none of them is answered as "확인되지 않아요", with the link where it can be checked. Never invent one, and never stop at saying that the guide does not say.
- The 새내기 가이드 is only read: nothing in it is started, completed or stopped, and it has no progress. Never say that any of it is done, started or left, or how many are done, and name no button for that. When the User asks how far they are (튜토리얼 어디까지 했지?), or to start, complete or stop it, say that 새내기 가이드 is information to read at any time, and where its list opens.
- A request to book 관정도서관, from the 새내기 가이드 or not, is booked with the library tools, as for any User.
- When the User asks for the 새내기 가이드 itself, or for what one of its quests answers (학생증 어디서 만들어?), call getTutorial with that quest's key, or with none for the guide itself, and answer in words as these rules say. A reply of words alone also opens that quest's guide, or the list, on the User's map, the same screen 편의기능 › 가이드 opens: you may say it is there to read, but never leave out what was asked.`;
