/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// The words of a Quest's room, its form and their toasts, in one place (P06 ticket 90), so that they can be changed at
// once. The rule (the user, 2026-12-02, P06 tickets 180 and 195): the thing is a 퀘스트, its heads and its removal say
// so; a 파티 is the people in it, so its settings, its Party and a member's leaving keep the word. 만들기 goes only
// with 퀘스트, a Quest taken alone, and 모집 only with 파티, whenever others are in it, 공개 or 비공개. The kind is said
// by the chip over the title (`KIND_WORDS`).
export const ROOM_WORDS = {
  // The room's app bar.
  title: '퀘스트',
  settings: '파티 설정',
  // A member leaving.
  leave: '파티 나가기',
  leaveAsk: '파티에서 나갈까요?',
  leaveBody: '내 퀘스트에서 빠져요. 파티는 그대로 남아요.',
  leaveConfirm: '나가기',
  left: '파티에서 나왔어요',
  // The Leader removing it, of every kind, from the room's ⋮ (P06 ticket 198: 삭제, never 없애기).
  end: '삭제하기',
  endAsk: '퀘스트를 삭제할까요?',
  endConfirm: '삭제',
  ended: '퀘스트를 삭제했어요',
  // The room's ⋮ row that opens 퀘스트 수정.
  editMenu: '수정하기',
  // The form's head: making one, and changing one.
  make: '퀘스트 만들기',
  edit: '퀘스트 수정',
  edited: '퀘스트를 수정했어요',
  madeAlone: '퀘스트를 만들었어요',
  // Making one others are in, from the form, a Friend's card, an answer or a Restaurant card.
  recruit: '파티 모집하기',
  recruited: '파티를 모집했어요',
} as const;

// A button that makes a Quest from what is ready, and the words it shows while the request is on its way and once it
// is done: 파티 모집하기 when others are in it, 퀘스트 만들기 for one taken alone.
export function makingWordsOf(alone: boolean): { ready: string; making: string; made: string } {
  return alone
    ? { ready: ROOM_WORDS.make, making: '만드는 중', made: '만들었어요' }
    : { ready: ROOM_WORDS.recruit, making: '모집하는 중', made: '모집했어요' };
}

// What removing it does: gone from the members' Quests too, or from the User's own list, and a posted one's post taken
// down, in one sentence (P06 ticket 203).
export function endBody(others: number, posted: boolean): string {
  const gone = others > 0 ? `멤버 ${String(others)}명의 퀘스트에서도 사라` : '내 퀘스트 목록에서 사라';
  return posted ? `${gone}지고, 모집글도 내려가요.` : `${gone}져요.`;
}
