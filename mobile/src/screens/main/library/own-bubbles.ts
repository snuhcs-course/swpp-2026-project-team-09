/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-02  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { LibraryCardData, LibrarySpace } from '@/api/assistant-types';
import type { OwnBubble } from '@/features/assistant/use-chat';
import { seatWords, spaceWords } from '@/library/cards/bookings';
import { seatBookCardOf, seatsCardOf } from '@/library/cards/made';
import type { Slot } from '@/library/cards/payloads';
import { firstRoomSpace } from '@/library/cards/seat-rooms';

// The app's own bubbles that a library card gives: the seats card of 좌석 현황 보기 and of a place card's 좌석 현황, and
// the book card of a tapped seat or of 자리 예약하기.

export function seatsBubble(space: LibrarySpace, notes: string[]): OwnBubble {
  return {
    text: `${spaceWords(space)} 좌석 현황이에요.`,
    cards: [{ kind: 'library', library: seatsCardOf(space, notes) }],
  };
}

// The seats bubble of a seats card, such as a booking's done message keeps; null for a card of no space.
export function seatsBubbleOf({ space, notes }: LibraryCardData): OwnBubble | null {
  return space === null ? null : seatsBubble(space, notes);
}

// 좌석 현황 of a place's card: the User's words, "관정관 좌석 현황", and the seats bubble of its first room. Null for a
// place with no seat space.
export function seatStatusTurn(
  title: string,
  sectors: readonly LibrarySpace[],
): { asked: string; bubble: OwnBubble } | null {
  const space = firstRoomSpace(sectors);
  return space === null ? null : { asked: `${title} 좌석 현황`, bubble: seatsBubble(space, []) };
}

export function seatBookBubble(space: LibrarySpace, label: string | null, slot: Slot, notes: string[]): OwnBubble {
  const where = label === null ? spaceWords(space) : `${spaceWords(space)} ${seatWords(label)}`;
  return {
    text: `${where}으로 예약할까요?`,
    cards: [{ kind: 'library', library: seatBookCardOf(space, label, slot, notes) }],
  };
}
