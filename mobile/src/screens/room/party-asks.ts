/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { OtherParty } from '@/features/quests/room-adapter';
import type { Ask } from './confirm-sheet';

// The questions before entering, opening or leaving an activation, wherever it is entered: the room, 알림's 파티 켜기,
// 내 파티's strip and the map's 활성 파티 (P06 ticket 19 moved them here from the room's activation box).

// The question before 활성화 끄기, the same for every member, the Party's Leader too, also asked from the map: only the
// User's own sharing stops (P06 ticket 202).
export function offAsk(onConfirm: () => void): Ask {
  return {
    title: '활성화를 끌까요?',
    body: '내 위치 공유만 멈춰요. 다른 멤버는 그대로예요.',
    confirm: '끄기',
    // It can be turned on again: navy, not red (P06 ticket 203).
    danger: false,
    onConfirm,
  };
}

// The frame's words for the other Party, which the User turns off for themselves alone (P06 ticket 202).
function switchLine(otherParty: OtherParty | null): string {
  if (otherParty === null) {
    return '';
  }
  return `\n한 번에 한 파티에만 참여할 수 있어요. 지금 참여 중인 ‘${otherParty.title}’ 활성화는 꺼져요.`;
}

// Whether the User first turns the other Party off for themselves.
export function leavingOf(otherParty: OtherParty | null): boolean {
  return otherParty !== null;
}

// The question before entering a Party while the User is in another.
export function joinAsk(title: string, otherParty: OtherParty, onConfirm: () => void): Ask {
  return {
    title: `‘${title}’ 활성화에 참여할까요?`,
    body: `참여한 멤버끼리 서로 위치를 볼 수 있어요.${switchLine(otherParty)}`,
    confirm: '나가고 참여',
    danger: false,
    onConfirm,
  };
}

// The question before opening the Quest's Party, `others` being its other Holders, whom opening rings (P06 ticket 21).
export function openAsk(others: number, otherParty: OtherParty | null, onConfirm: () => void): Ask {
  const notice = others > 0 ? `멤버 ${String(others)}명에게 알림이 가요. ` : '';
  return {
    title: '파티를 활성화할까요?',
    body: `${notice}수락한 멤버끼리 서로의 정확한 위치를 봐요.${switchLine(otherParty)}`,
    confirm: '활성화',
    danger: false,
    onConfirm,
  };
}

// The one question before opening or entering while the Master Switch is off, nobody seeing the User until it is on.
// Its confirm turns it on and goes on at once.
export function masterAsk(opening: boolean, otherParty: OtherParty | null, onConfirm: () => void): Ask {
  return {
    title: '전체 위치 공유를 켤까요?',
    body: `전체 위치 공유가 꺼져 있으면 활성화에 참여해도 서로의 위치가 보이지 않아요. 켜면 바로 활성화에 참여해요.${switchLine(otherParty)}`,
    confirm: opening ? '켜고 활성화' : '켜고 참여',
    danger: false,
    onConfirm,
  };
}
