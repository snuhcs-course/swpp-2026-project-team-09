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
