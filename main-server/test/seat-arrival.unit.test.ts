/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-21  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { checkBooking } from '../src/assistant/library/booking-rules.js';
import {
  CATALOGUE_FILE,
  type Catalogue,
  type LibrarySpace,
  readCatalogue,
} from '../src/assistant/library/catalogue.js';
import { type DayItem } from '../src/assistant/free-time/free-time.js';
import {
  filledWords,
  fillSeat,
  leaveByOf,
  type SeatFacts,
  type SeatSpace,
} from '../src/assistant/library/seat-arrival.js';

// A seat asked for today without a start, on Wednesday 2026-11-04 in Korea. The walks, in whole minutes: 24동 to
// 관정관 4, 관정관 to 두산인문관 (8동) 4. The reading room 7F-7A-zone2 is open 07:00–23:00, in steps of 30 minutes, for
// 30 to 360 minutes.

const DATE = '2026-11-04';
const KWANJEONG = 'place-62-1';
const BUILDING_24 = 'place-24';
const DOOSAN = 'place-8';
const FAR = 'place-far';

const WALKS: Record<string, number> = {
  [`${BUILDING_24}>${KWANJEONG}`]: 4,
  [`${KWANJEONG}>${DOOSAN}`]: 4,
  [`${DOOSAN}>${KWANJEONG}`]: 4,
  [`${KWANJEONG}>${FAR}`]: 10,
};

const at = (clock: string): Date => new Date(`${DATE}T${clock}:00+09:00`);

const item = (start: string, end: string, placeId: string | null, isClass = true): DayItem => ({
  id: `${start}-${placeId}`,
  name: '수업',
  start: at(start),
  end: at(end),
  placeId,
  isClass,
});

const AFTERNOON = [item('13:00', '13:50', BUILDING_24), item('16:00', '17:15', DOOSAN)];

let catalogue: Catalogue;
let seat: LibrarySpace & SeatSpace;

beforeAll(async () => {
  catalogue = await readCatalogue(CATALOGUE_FILE);
  const space = catalogue.byId.get('7F-7A-zone2');
  if (space === undefined || space.hours === null) {
    throw new Error('No 7F-7A-zone2');
  }
  seat = { ...space, hours: space.hours };
});

function facts(now: string, more: Partial<SeatFacts> = {}): SeatFacts {
  return {
    date: DATE,
    now: at(now),
    items: [],
    locationPlaceId: BUILDING_24,
    kwanjeongPlaceId: KWANJEONG,
    walkingMinutes: (from, to) => WALKS[`${from}>${to}`] ?? 99,
    ...more,
  };
}

describe('The design example: Wednesday 13:50, a Class in 24동 has just ended', () => {
  it('arrives at 13:54 and fills 14:00 for the longest time, 360 minutes', () => {
    const filled = fillSeat(facts('13:50', { items: AFTERNOON }), seat, {});

    expect(filled).toEqual({
      arrival: { at: '13:54', opensAt: '07:00', fromPlaceId: BUILDING_24, walkMinutes: 4 },
      start: '14:00',
      minutes: 360,
      note: '13:54 도착에 맞춰 최대 시간으로 채웠어요',
    });
  });

  it('sets out from the Class just ended when the request has no location', () => {
    const filled = fillSeat(facts('13:50', { items: AFTERNOON, locationPlaceId: null }), seat, {});

    expect(filled.arrival).toEqual({ at: '13:54', opensAt: '07:00', fromPlaceId: BUILDING_24, walkMinutes: 4 });
    expect(filled.start).toBe('14:00');
  });

  it('leaves 관정관 at 15:56 for the 16:00 Class in 두산인문관', () => {
    expect(leaveByOf(facts('13:50', { items: AFTERNOON }), '13:54', '20:00')).toEqual({
      at: '15:56',
      for: '수업',
      start: '16:00',
    });
  });
});

describe('The start', () => {
  it('is the arrival when it falls on a 30-minute mark', () => {
    expect(fillSeat(facts('13:56'), seat, {})).toMatchObject({ arrival: { at: '14:00' }, start: '14:00' });
  });

  it('is the next mark when the arrival is one minute past one', () => {
    expect(fillSeat(facts('13:57'), seat, {})).toMatchObject({
      arrival: { at: '14:01' },
      start: '14:30',
      minutes: 360,
    });
  });

  it('is the opening time for an arrival before the space opens', () => {
    expect(fillSeat(facts('06:20'), seat, {})).toMatchObject({
      arrival: { at: '06:24' },
      start: '07:00',
      minutes: 360,
    });
  });
});

describe('The arrival', () => {
  it('of a User in a Class until 13:50, asked at 13:40, is from the Class: 13:54, wherever the phone is', () => {
    const filled = fillSeat(facts('13:40', { items: AFTERNOON, locationPlaceId: KWANJEONG }), seat, {});

    expect(filled.arrival).toEqual({ at: '13:54', opensAt: '07:00', fromPlaceId: BUILDING_24, walkMinutes: 4 });
  });

  it('of a User already at 관정관 is now', () => {
    const filled = fillSeat(facts('13:50', { locationPlaceId: KWANJEONG }), seat, {});

    expect(filled).toEqual({
      arrival: { at: '13:50', opensAt: '07:00', fromPlaceId: KWANJEONG, walkMinutes: 0 },
      start: '14:00',
      minutes: 360,
      note: '13:50 도착에 맞춰 최대 시간으로 채웠어요',
    });
  });

  it('with no known Place is now, and the note says so', () => {
    const filled = fillSeat(facts('13:50', { locationPlaceId: null }), seat, {});

    expect(filled).toEqual({
      arrival: { at: '13:50', opensAt: '07:00', fromPlaceId: null, walkMinutes: null },
      start: '14:00',
      minutes: 360,
      note: '지금부터 최대 시간으로 채웠어요',
    });
  });

  it('is now when 관정관 is not among the Places', () => {
    const filled = fillSeat(facts('13:50', { kwanjeongPlaceId: null }), seat, { minutes: 60 });

    expect(filled).toMatchObject({ arrival: { at: '13:50', walkMinutes: null }, note: '지금부터 채웠어요' });
  });
});

// The suite's run at 10:45 on Wednesday: 15 minutes to the 11:00 Class, and the seat was filled 11:00–17:00 over it.
// PR 1016's review: "12시까지" then had its start moved to 12:00, its own end, and was refused; and a next Class at
// 11:15 leaves 11 minutes, less than the shortest booking.
const GAP = [item('09:30', '10:45', BUILDING_24), item('11:00', '11:45', DOOSAN), item('13:00', '13:50', FAR)];
const SHORT = [item('09:30', '10:45', BUILDING_24), item('11:15', '12:00', DOOSAN)];
const LATE = [item('09:30', '10:45', BUILDING_24), item('11:00', '23:00', DOOSAN)];

describe('A free time too short to sit down in', () => {
  it.each([
    ['is passed over for the next one', GAP, {}, '12:00'],
    ['is kept for a named end, 12:00, before any later one', GAP, { end: '12:00' }, '11:00'],
    ['is kept for a named end, 11:30, before any later one', GAP, { end: '11:30' }, '11:00'],
    ['is passed over for a named end after the next one starts', GAP, { end: '12:30' }, '12:00'],
    ['is passed over when shorter than the shortest booking', SHORT, {}, '12:30'],
    ['is kept when nothing later can be used either', LATE, {}, '11:00'],
  ])('%s', (_name, items, named, start) => {
    expect(fillSeat(facts('10:45', { items }), seat, named)).toMatchObject({ start, ...named });
  });
});

describe('The arrival after an item without a Place', () => {
  // PR 847's review: the User is in an item without a Place until 15:00, so the seat fills from 15:00, not now.
  it('with no known Place, after an item that ends later, is that end, and the note names it', () => {
    const busy = [item('13:00', '15:00', null, false)];
    const filled = fillSeat(facts('13:50', { items: busy, locationPlaceId: null }), seat, {});

    expect(filled).toMatchObject({
      arrival: { at: '15:00', fromPlaceId: null },
      note: '15:00부터 최대 시간으로 채웠어요',
    });
  });

  it('with no known Place, after an item that ends off the step, names the seat’s own start', () => {
    const busy = [item('13:00', '13:45', null, false)];
    const filled = fillSeat(facts('13:30', { items: busy, locationPlaceId: null }), seat, {});

    expect(filled).toMatchObject({ start: '14:00', note: '14:00부터 최대 시간으로 채웠어요' });
  });
});

describe('The length', () => {
  it('is cut to the closing time: an arrival at 19:10 gets 19:30 for 210 minutes', () => {
    expect(fillSeat(facts('19:06'), seat, {})).toMatchObject({
      arrival: { at: '19:10' },
      start: '19:30',
      minutes: 210,
    });
  });

  it('is the one the User named, and the note says it was filled for the arrival only', () => {
    expect(fillSeat(facts('13:50', { items: AFTERNOON }), seat, { minutes: 120 })).toEqual({
      arrival: { at: '13:54', opensAt: '07:00', fromPlaceId: BUILDING_24, walkMinutes: 4 },
      start: '14:00',
      minutes: 120,
      note: '13:54 도착에 맞춰 채웠어요',
    });
  });

  it('is up to the end the User named', () => {
    expect(fillSeat(facts('13:50'), seat, { end: '16:00' })).toMatchObject({ start: '14:00', end: '16:00' });
  });
});

describe('An arrival after the last start that fits', () => {
  it('is refused by the booking check in its words', () => {
    const filled = fillSeat(facts('22:40'), seat, {});
    expect(filled).toMatchObject({ arrival: { at: '22:44' }, start: '23:00' });

    const checked = checkBooking(catalogue, seat, { date: DATE, people: 1, ...filled }, at('22:40'));

    expect(checked).toEqual({
      refusals: [
        {
          field: 'start',
          reason: '열람실은 07:00–23:00에 이용할 수 있어요',
          bound: { open: '07:00', close: '23:00' },
        },
      ],
    });
  });
});

describe('The time to leave', () => {
  it('is for the first item with a Place that starts after the arrival and before the booking ends', () => {
    const items = [
      item('13:00', '13:50', BUILDING_24),
      item('15:00', '15:30', null, false),
      item('16:00', '17:00', DOOSAN, false),
    ];

    expect(leaveByOf(facts('13:50', { items }), '13:54', '20:00')).toEqual({
      at: '15:56',
      for: '일정',
      start: '16:00',
    });
  });

  it('is null when it would come before the arrival: 14:00 at 10 minutes away is 13:50, before 13:54', () => {
    const items = [item('13:00', '13:50', BUILDING_24), item('14:00', '15:00', FAR)];

    expect(leaveByOf(facts('13:50', { items }), '13:54', '20:00')).toBeNull();
  });

  it('is given when it comes after the arrival: 14:10 at 10 minutes away is 14:00', () => {
    const items = [item('13:00', '13:50', BUILDING_24), item('14:10', '15:00', FAR)];

    expect(leaveByOf(facts('13:50', { items }), '13:54', '20:00')).toEqual({
      at: '14:00',
      for: '수업',
      start: '14:10',
    });
  });

  it('is null when nothing with a Place starts before the booking ends', () => {
    expect(leaveByOf(facts('13:50', { items: AFTERNOON }), '13:54', '16:00')).toBeNull();
  });
});

describe('The words of a filled seat', () => {
  it('give the opening, not a time at night, for an arrival before the space opens', () => {
    // A User asked at 04:34, with a 파티 at 11:00 in 8동: the answer had said "04:40에 도착해요".
    const night = facts('04:34', { items: [item('11:00', '12:00', DOOSAN, false)] });
    const filled = fillSeat(night, seat, {});
    const words = filledWords(filled, leaveByOf(night, filled.arrival.at, '13:00'), '13:00');

    expect(filled.note).toBe('07:00 열 때부터 최대 시간으로 채웠어요');
    expect(words).toBe('07:00 열 때부터예요. 11:00 일정이라 10:56엔 나서요. 13:00까지 쓰지 않으면 끝 시간을 당겨요. ');
    expect(words).not.toContain('04:');
  });

  it('give the arrival and the start when the booking starts at the next mark', () => {
    const filled = fillSeat(facts('13:57'), seat, {});

    expect(filledWords(filled, null, '20:30')).toBe('14:01에 도착해 14:30부터예요. ');
  });

  it('give the arrival alone when the booking starts then', () => {
    expect(filledWords(fillSeat(facts('13:56'), seat, {}), null, '20:00')).toBe('14:00에 도착해요. ');
  });
});
