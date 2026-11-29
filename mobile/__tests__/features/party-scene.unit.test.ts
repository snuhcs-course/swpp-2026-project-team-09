/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { lowLineOf, partyBandOf, partySceneOf, type PartyStep, stepOfMark } from '@/features/party/party-scene';

// The party scene (the 파티 decisions of 2026-11-29): a 파티's steps drawn on the map, numbered as its list numbers
// them, with no person and no way; and a read-only time band of its span over the User's own day, whose stretches
// carry no words. A step with no place is not on the map; one with no time is not on the band.

const at = (clock: string, date = '2026-12-01'): string => `${date}T${clock}:00+09:00`;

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
    const band = partyBandOf(STEPS, [{ startAt: at('17:00'), endAt: at('18:15') }], now);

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

    expect(partyBandOf(STEPS, mine, now)?.lanes[0]?.busy).toEqual([{ startAt: at('19:00'), endAt: at('20:00') }]);
  });

  it('is none for a 파티 with no step at a time', () => {
    expect(partyBandOf([step('s3', '저녁', null, null)], [], now)).toBeNull();
  });
});

// The scene's heights (2026-11-30): the low panel names one step. Partitions of the phone's time: before every step,
// during the second, after every step; of a press: a step's mark, and none. Expected values: the decided line,
// "다음 · 1 자료 조사 15:00 · 제2공학관", with "시간 미정" and "장소 미정" for what a step lacks.
describe('The low line of a 파티', () => {
  it('names the first step after 다음 before any has begun', () => {
    expect(lowLineOf(STEPS, new Date(at('09:00')))).toBe('다음 · 1 모이기 17:30 · 학생회관');
  });

  it('names the step under way, past the one that ended', () => {
    expect(lowLineOf(STEPS, new Date(at('18:45')))).toBe('다음 · 2 배드민턴 18:00 · 체육관');
  });

  it('names a step with no time as not over, with what it lacks', () => {
    expect(lowLineOf(STEPS, new Date(at('20:00')))).toBe('다음 · 3 저녁 시간 미정 · 장소 미정');
  });

  it('names the step whose mark was pressed, without 다음 when it is not the next one', () => {
    expect(lowLineOf(STEPS, new Date(at('09:00')), 2)).toBe('2 배드민턴 18:00 · 체육관');
    expect(lowLineOf(STEPS, new Date(at('09:00')), 1)).toBe('다음 · 1 모이기 17:30 · 학생회관');
  });

  it('names the last step with no 다음 once every step is over', () => {
    const timed = STEPS.slice(0, 2);

    expect(lowLineOf(timed, new Date(at('21:00')))).toBe('2 배드민턴 18:00 · 체육관');
  });

  it('is none for a 파티 with no step', () => {
    expect(lowLineOf([], new Date(at('09:00')))).toBeNull();
  });
});

// Partitions of a mark's id: a numbered step's, and another mark's.
describe('The step of a mark', () => {
  it('reads the number of a step’s mark, and none of another', () => {
    expect(stepOfMark('answer:next:2:gym')).toBe(2);
    expect(stepOfMark('answer:pick')).toBeNull();
  });
});
