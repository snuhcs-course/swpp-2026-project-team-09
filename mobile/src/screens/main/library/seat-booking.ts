/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-23  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type { LibraryCardData, LibrarySpace } from '@/api/assistant-types';
import { now } from '@/clock';
import type { ConfirmedPress } from '@/library/client';
import { doneOf } from '@/library/cards/done';
import { type Slot, seatBookingOf } from '@/library/cards/payloads';
import { nextFreeSeat, seatState } from '@/library/cards/seats';
import { liveSlot, sameSlot } from '@/library/cards/slot-band';
import { siteDate, siteInstant } from '@/library/cards/times';
import { library } from '@/library/library';
import type { LibrarySeat, LibraryWriteResult } from '@/library/replies';
import { actionPressed, type SeatBookingStages, seatBooking } from '@/telemetry';
import { BOOKING_CLOSED } from './seats-card';
import { bseqnoOf, type CardFailure, type LibraryCardActions, libraryMessage } from './use-library-call';
import { seatsFor } from './use-room-counts';
import { withinWait } from './seats-wait';
import type { HoldStay } from './use-seat-stay';

// The seat book card's booking (moved out of `book-seat-card.tsx`): what it sends on 예약하기 and what the card says.

export const SEAT_TAKEN = '그 자리는 방금 다른 사람이 예약했어요';
export const NO_FREE_SEAT = '그 시간에 빈 자리가 없어요';
export const NOT_BOOKED = '알겠어요. 예약하지 않았어요.';
export const BOOK_FAILED = '예약하지 못했어요';
export const SEATS_UNREAD = '관정의 자리 정보를 받지 못했어요';

export { SEATS_WAIT_MS, withinWait } from './seats-wait';
// The time's start went by while the card was open.
export const SLOT_PASSED = '시작 시각이 지났어요. 시간을 다시 골라 주세요.';
// Under a time the User changed: the Assistant's words above were for the card's own time.
export const TIME_CHANGED = '바꾼 시간이에요. 위 답의 시각은 처음 시간 기준이에요.';
// 대학원 열람실, which the library may refuse to an undergraduate: the card then says only that it failed.
const GRADUATE_ROOM = '8F-grad-reading-room';

export interface Booking {
  card: LibraryCardData;
  // The card's place in the chat, whose outcome a cancel from the done message sets (P01 ticket 15).
  place: string;
  space: LibrarySpace;
  slot: Slot;
  actions: LibraryCardActions;
  close: (closed: 'booked' | 'declined') => void;
  choose: (label: string) => void;
  reload: () => void;
  // The stay held as the User's own Quest once booked (P05-14).
  hold: HoldStay;
  // The room and time the offered seats were read for (`readKeyOf`), null while none is: a seat is sent only for the
  // room and time it was read for (PR 500's review).
  readFor: string | null;
}

// The room and time a seats' read is for.
export function readKeyOf(space: Pick<LibrarySpace, 'id'>, slot: Slot): string {
  return `${space.id} ${slot.start} ${String(slot.minutes)}`;
}

export const SEATS_STALE = '자리를 다시 확인하고 있어요. 확인이 끝나면 다시 눌러 주세요.';

// The read back of a new booking's start (P01 ticket 15) waits this long at most.
const READ_BACK_MS = 4_000;

// The start the library holds for a new booking (its USESTART), found by its number among the bookings of its day;
// null when it is not listed in time, or on another day, and the start sent stands.
export async function bookedStart(date: string, bseqno: string): Promise<string | null> {
  try {
    const day = siteDate(date);
    const bookings = await withinWait(library.myBookings(day, day), READ_BACK_MS);
    const found = bookings.find(({ BSEQNO }) => String(BSEQNO) === bseqno);
    const at = found === undefined ? null : siteInstant(found.USESTART);
    return at !== null && at.date === date ? at.clock : null;
  } catch {
    return null;
  }
}

// 예약하기: the booking, its start read back, then the done message; a seat just taken offers the next free one. A time whose start has
// gone by at the press, or that the space no longer has room for, is never sent, whatever the band did. The usage
// data's stages start just before the library is asked, so a press turned away before it sends nothing.
export async function sendBooking(
  booking: Booking,
  seat: LibrarySeat,
  press: ConfirmedPress,
): Promise<CardFailure | null> {
  const { card, space, slot } = booking;
  // The seat card is an answer's: its 예약하기 is the answer's `book` button (P08 ticket 18).
  actionPressed('book', undefined, space.unit === 'room' ? 'library_room' : 'library_seat');
  if (booking.readFor !== readKeyOf(space, slot)) {
    return { failure: null, message: SEATS_STALE };
  }
  const live = liveSlot(space, slot, now());
  if (live === null || !sameSlot(live, slot)) {
    return { failure: null, message: live === null ? BOOKING_CLOSED : SLOT_PASSED };
  }
  const stages = seatBooking();
  const result = await library.book(seatBookingOf(space, slot, seat), press).catch((error: unknown) => {
    stages.threw(error);
    throw error;
  });
  const info = result.bookingResultInfo;
  if (info === undefined) {
    return notBooked(booking, seat, result, stages);
  }
  stages.booked();
  const bseqno = bseqnoOf(info);
  const start = await bookedStart(slot.date, bseqno);
  booking.close('booked');
  const made = { slot, label: seat.VNAME, bseqno, notes: card.notes, start };
  booking.hold(space, slot, made.bseqno);
  const done = { ...doneOf(space, made, now()), place: booking.place };
  booking.actions.addOwn({ text: done.title, done });
  return null;
}

// The library answered without a booking: a seat just taken offers the next free one, and the usage data says which.
async function notBooked(
  booking: Booking,
  seat: LibrarySeat,
  result: LibraryWriteResult,
  stages: SeatBookingStages,
): Promise<CardFailure> {
  const { space, slot } = booking;
  const fresh = await seatsFor(space, slot).catch((error: unknown) => {
    stages.notBooked('not_allowed');
    throw error;
  });
  const after = fresh.find(({ SEATNO }) => SEATNO === seat.SEATNO);
  const taken = after !== undefined && seatState(after) !== 'free';
  stages.notBooked(taken ? 'seat_taken' : 'not_allowed');
  if (taken) {
    const next = nextFreeSeat(fresh, seat.VNAME);
    if (next !== null) {
      booking.choose(next.VNAME);
    }
    booking.reload();
    return { failure: null, message: SEAT_TAKEN };
  }
  const message = libraryMessage(result);
  return {
    failure: null,
    message: space.id === GRADUATE_ROOM || message === '' ? BOOK_FAILED : `${BOOK_FAILED}: ${message}`,
  };
}
