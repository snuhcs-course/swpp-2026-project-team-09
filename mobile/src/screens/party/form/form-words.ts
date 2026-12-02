/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { ROOM_WORDS } from '@/features/quests/room-words';
import type { FormProps } from './use-form-state';

// The words of the app bar and of the button (the user on 2026-12-02, P06 ticket 180): 퀘스트 만들기 or 퀘스트 수정
// over the page; a new one's button says what it makes, 파티 모집하기 under 공개, 파티 만들기 with Friends, and 퀘스트
// 만들기 for a Quest taken alone (`staysAlone`).
export function wordsOf(quest: FormProps['quest'], open: boolean, alone: boolean): { title: string; submit: string } {
  if (quest !== null) {
    return { title: ROOM_WORDS.edit, submit: '수정 완료' };
  }
  const submit = alone ? ROOM_WORDS.make : '파티 만들기';
  return { title: ROOM_WORDS.make, submit: open ? '파티 모집하기' : submit };
}

// The line under 친구 초대's list: the places left, under 공개 and in a room; under 비공개 the Friends invited raise 인원
// (P06 ticket 74), so it says the most there may be (the user's phone, 2026-12-02).
export function inviteLimitWords(placesLeft: boolean, most: number): string {
  return placesLeft
    ? `남은 자리 ${String(most)}명까지 초대할 수 있어요`
    : `최대 ${String(most)}명까지 초대할 수 있어요`;
}
