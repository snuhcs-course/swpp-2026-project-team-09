/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// The words of a Quest's room, its 파티 form and their toasts, in one place (P06 ticket 90), so that they can be
// changed at once. The rule (the user, 2026-11-30): in the room and the form everything is a 파티, alone too, with one
// noun; 퀘스트 is only the main list's name. The kind is said by the chip over the title (`KIND_WORDS`).
export const ROOM_WORDS = {
  // The room's app bar.
  title: '파티',
  settings: '파티 설정',
  // A member leaving.
  leave: '파티 나가기',
  leaveAsk: '파티에서 나갈까요?',
  leaveBody: '내 파티 목록에서 사라져요.',
  left: '파티에서 나왔어요',
  // The Leader removing it, of every kind.
  end: '파티 없애기',
  endAsk: '파티를 없앨까요?',
  ended: '파티를 없앴어요',
  // The 파티 form when it changes a Quest, as it reads 파티 만들기 when it makes one.
  edit: '파티 수정',
  edited: '파티를 수정했어요',
  made: '파티를 만들었어요',
  posted: '파티를 올렸어요',
} as const;

// What removing it does: gone from the members' plans too, and a posted one's post taken down.
export function endBody(others: number, posted: boolean): string {
  const gone = others > 0 ? `멤버 ${String(others)}명의 일정에서도 사라져요.` : '사라져요.';
  return posted ? `${gone} 모집글도 내려가요.` : gone;
}
