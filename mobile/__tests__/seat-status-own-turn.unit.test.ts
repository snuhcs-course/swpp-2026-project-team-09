/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { GROUP_ROOM, ROOM_NOTES } from '@/api/mock/data/library';
import { KWANJEONG_SECTORS } from '@/api/mock/data/study-spaces';
import { doneOf } from '@/library/cards/done';
import { firstRoomSpace } from '@/library/cards/seat-rooms';
import { seatsBubble, seatsBubbleOf, seatStatusTurn } from '@/screens/main/library/own-bubbles';
import { closedWords } from '@/screens/main/library/seats-card';

// The seats bubble that a place card's 좌석 현황 and a booking's 좌석 현황 보기 both give (P06 ticket 135): which room
// it opens on, when a reading room is closed, and the done message going through the same bubble.

const NOW = new Date('2026-11-02T07:00:00.000Z');

describe('the room 좌석 현황 opens on', () => {
  it('is 7층 열람실 among 관정관’s sectors, in whatever order they come', () => {
    expect(firstRoomSpace(KWANJEONG_SECTORS)?.id).toBe('7F-7A-zone2');
    expect(firstRoomSpace(KWANJEONG_SECTORS.toReversed())?.id).toBe('7F-7A-zone2');
  });

  it('is none for a place with no sector', () => {
    expect(firstRoomSpace([])).toBeNull();
    expect(seatStatusTurn('관정관', [])).toBeNull();
  });

  it('is asked in the button’s words with the place’s name, and answered by the seats bubble', () => {
    const space = firstRoomSpace(KWANJEONG_SECTORS);
    expect(space).not.toBeNull();
    expect(seatStatusTurn('관정관', KWANJEONG_SECTORS)).toEqual({
      asked: '관정관 좌석 현황',
      bubble: space === null ? null : seatsBubble(space, []),
    });
  });
});

describe('a reading room closed now', () => {
  const hours = { hours: { open: '07:00', close: '23:00' } };

  it('says it closed today and opens tomorrow, after its closing', () => {
    expect(closedWords(hours, new Date('2026-11-02T14:30:00.000Z'))).toBe(
      '오늘 23:00에 닫았어요 · 내일 07:00에 열어요',
    );
  });

  it('says it opens today, before its opening', () => {
    expect(closedWords(hours, new Date('2026-11-02T20:30:00.000Z'))).toBe('지금은 닫혀 있어요 · 오늘 07:00에 열어요');
  });

  it('says nothing while it is open', () => {
    expect(closedWords(hours, NOW)).toBeNull();
    expect(closedWords(hours, new Date('2026-11-02T13:59:00.000Z'))).toBeNull();
  });
});

describe("a room booking's 좌석 현황 보기", () => {
  it('gives the same seats bubble a place card’s 좌석 현황 gives', () => {
    const slot = { date: '2026-11-02', start: '17:00', minutes: 60 };
    const done = doneOf(GROUP_ROOM, { slot, label: '7233', bseqno: '1', notes: ROOM_NOTES }, NOW);

    expect(seatsBubbleOf(done.seatsCard)).toEqual(seatsBubble(GROUP_ROOM, ROOM_NOTES));
    expect(seatsBubbleOf({ ...done.seatsCard, space: null })).toBeNull();
  });
});
