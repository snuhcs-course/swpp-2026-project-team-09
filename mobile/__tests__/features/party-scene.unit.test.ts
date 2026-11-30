/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { bandDayOf, partyBandOf, partySceneOf, type PartyStep, stepOfMark } from '@/features/party/party-scene';

// The party scene (the 파티 decisions of 2026-11-29): a 파티's steps drawn on the map, numbered as its list numbers
// them, with no person and no way; and a read-only time band of its span over the User's own day, whose stretches
// carry no words. A step with no place is not on the map; one with no time is not on the band.

const DAY = '2026-12-01';
const at = (clock: string, date = DAY): string => `${date}T${clock}:00+09:00`;

const HALL = { placeId: 'hall', label: '학생회관', latitude: 37.4598, longitude: 126.9505 };
const GYM = { placeId: 'gym', label: '체육관', latitude: 37.4676, longitude: 126.9524 };

const step = (
  id: string,
  title: string,
  startsAt: string | null,
  place: PartyStep['place'],
  endsAt: string | null = null,
): PartyStep => ({
  id,
  title,
  startsAt,
  endsAt,
  place,
});

const STEPS: PartyStep[] = [
  step('s1', '모이기', at('17:30'), HALL),
  step('s2', '배드민턴', at('18:00'), GYM, at('19:30')),
  step('s3', '저녁', null, null),
];

describe('The scene of a 파티', () => {
  it('numbers each step with a place as the list numbers it, and draws no person, way or flag', () => {
    const scene = partySceneOf(STEPS);

    expect(scene.places.map(({ place, order, role }) => [place.placeId, order, role])).toEqual([
      ['hall', 1, 'next'],
      ['gym', 2, 'next'],
    ]);
    expect(scene.places[0]?.tag).toBe('17:30 모이기');
    expect([scene.people, scene.routes, scene.flags]).toEqual([[], [], []]);
  });

  it('keeps a step’s number when one before it has no place', () => {
    const scene = partySceneOf([step('s0', '정하기', at('17:00'), null), ...STEPS]);

    expect(scene.places.map(({ order }) => order)).toEqual([2, 3]);
  });
});

describe('The time band of a 파티', () => {
  const now = new Date(at('09:00'));

  it('spans its timed steps, half an hour on each side, over the User’s own day as stretches with no words', () => {
    const band = partyBandOf(STEPS, [{ startAt: at('17:00'), endAt: at('18:15') }], now, DAY);

    expect(band).toMatchObject({
      range: { startAt: at('17:00'), endAt: at('20:00') },
      startAt: at('17:30'),
      endAt: at('19:30'),
      lanes: [{ userId: 'me', name: '나', busy: [{ startAt: at('17:00'), endAt: at('18:15') }] }],
    });
    expect(band?.text).toBe('17:30–19:30 · 시간 미정 1개');
    expect(band?.lanes[0]?.busy[0]).not.toHaveProperty('label');
  });

  it('cuts the User’s stretches to its range, and leaves out those outside it', () => {
    const mine = [
      { startAt: at('09:00'), endAt: at('10:15') },
      { startAt: at('19:00'), endAt: at('21:00') },
    ];

    expect(partyBandOf(STEPS, mine, now, DAY)?.lanes[0]?.busy).toEqual([{ startAt: at('19:00'), endAt: at('20:00') }]);
  });

  // The user's phone (2026-11-30): two of the User's own items that begin before the band's range are both cut to its
  // start, and the scene drew two stretches of one start ("two children with the same key"). They are one stretch.
  it('makes stretches that overlap or touch once cut to its range one', () => {
    const mine = [
      { startAt: at('15:30'), endAt: at('17:15') },
      { startAt: at('16:00'), endAt: at('17:45') },
      { startAt: at('17:45'), endAt: at('18:00') },
      { startAt: at('19:00'), endAt: at('19:30') },
    ];

    expect(partyBandOf(STEPS, mine, now, DAY)?.lanes[0]?.busy).toEqual([
      { startAt: at('17:00'), endAt: at('18:00') },
      { startAt: at('19:00'), endAt: at('19:30') },
    ]);
  });

  it('is none for a 파티 with no step at a time', () => {
    expect(partyBandOf([step('s3', '저녁', null, null)], [], now, DAY)).toBeNull();
  });
});

// PR 840's review: an event 파티's attending step runs over the event's weeks. Partitions: a gathering, none with a
// step ahead, and every step over; then the band of one day. Expected values: the review's exhibition of 11/06–12/27
// with a 모이기 on 12/01 at 13:00.
describe('The day of a 파티’s band', () => {
  const EXHIBITION = step('e', '전시', at('10:00', '2026-11-06'), HALL, at('18:00', '2026-12-27'));
  const MEET = step('m', '모이기', at('13:00'), GYM, at('13:30'));

  it('is the gathering’s day when there is one', () => {
    expect(bandDayOf([EXHIBITION, MEET], at('13:00'), new Date(at('09:00', '2026-11-01')))).toBe(DAY);
  });

  it('is the first step’s not yet over, with no gathering, else the first timed step’s', () => {
    expect(bandDayOf([MEET, step('n', '뒤풀이', at('18:00', '2026-12-02'), null)], null, new Date(at('20:00')))).toBe(
      '2026-12-02',
    );
    expect(bandDayOf([MEET], null, new Date(at('20:00', '2026-12-05')))).toBe(DAY);
  });

  // PR 855's review: an event under way since before today stood first, and its day was the band's.
  it('is the day of the first step that starts today or later, past an event under way', () => {
    expect(bandDayOf([EXHIBITION, MEET], null, new Date(at('09:00', '2026-11-20')))).toBe(DAY);
  });

  it('is today while an event is under way and no step starts today or later', () => {
    expect(bandDayOf([EXHIBITION], null, new Date(at('09:00', '2026-12-05')))).toBe('2026-12-05');
  });

  it('cuts a step that runs past the day at its end', () => {
    const late = step('l', '뒤풀이', at('23:00'), null, at('02:00', '2026-12-02'));

    expect(partyBandOf([late], [], new Date(at('09:00')), DAY)).toMatchObject({ endAt: at('00:00', '2026-12-02') });
  });

  it('spans an event under way over the day, cut to it, when no step starts that day', () => {
    expect(partyBandOf([EXHIBITION], [], new Date(at('09:00', '2026-12-05')), '2026-12-05')).toMatchObject({
      startAt: at('00:00', '2026-12-05'),
      endAt: at('00:00', '2026-12-06'),
    });
  });

  it('spans only the steps that start on that day, not the event’s weeks', () => {
    const band = partyBandOf([EXHIBITION, MEET], [], new Date(at('09:00')), DAY);

    expect(band).toMatchObject({ startAt: at('13:00'), endAt: at('13:30'), text: '13:00–13:30' });
  });
});

// Partitions of a mark's id: a numbered step's, and another mark's.
describe('The step of a mark', () => {
  it('reads the number of a step’s mark, and none of another', () => {
    expect(stepOfMark('answer:next:2:gym')).toBe(2);
    expect(stepOfMark('answer:pick')).toBeNull();
  });
});
