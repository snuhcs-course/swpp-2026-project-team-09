/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { toCards } from '@/features/map/adapter';
import { ROUTED } from '@/screens/main/thing-card';
import { quest, sources } from '../support/map-sources';

// What the Quest list holds stands on the map (P06-177, the owner, 2026-12-01): a class of the User's Timetable too,
// at its building, marked by the list's own round for it, the grey clock. A class without a place has no point to
// stand on. Partitions: a class with a place, a class without one.

const ROOM = { placeId: 'place-301', label: '301동 118호', latitude: 37.45016, longitude: 126.95259 };

function aClass(place: typeof ROOM | null): ReturnType<typeof quest> {
  const base = quest('c1', { title: '자료구조', classQuest: true, leader: null, capacity: 1 });
  const [step] = base.subQuests;
  if (step === undefined) {
    throw new Error('no step');
  }
  return {
    ...base,
    subQuests: [
      { ...step, title: '자료구조', startsAt: '2026-10-06T14:00:00+09:00', endsAt: '2026-10-06T15:15:00+09:00', place },
    ],
  };
}

describe('a class of the Timetable on the map', () => {
  it('stands at its building with the grey clock, named as the list names it', () => {
    const [card] = toCards(sources({ quests: [aClass(ROOM)] }));

    expect(card).toMatchObject({
      id: 'class:c1',
      kind: 'class',
      mark: { type: 'place', place: 'class' },
      marker: { short: '자료구조' },
      subLabel: '강의',
      title: '자료구조',
      position: { latitude: ROOM.latitude, longitude: ROOM.longitude },
      primary: { action: 'route' },
    });
    // Nobody else holds a class: no "1/1명" line (the owner, 2026-12-01).
    expect(card?.lines).toEqual([
      { icon: 'clock', text: '오늘 14:00–15:15' },
      { icon: 'pin', text: '301동 118호' },
    ]);
  });

  // Who of the User's Friends takes the same class, as the main server finds them (`classmates`), on one line.
  it('says which Friends take it, three by name and the rest by number, as a card names its Holders', () => {
    const people = [
      { id: 'f1', name: '김민준', department: '컴퓨터공학부' },
      { id: 'f2', name: '이서연', department: '경영학과' },
      { id: 'f3', name: '박지호', department: '전기정보공학부' },
      { id: 'f4', name: '최유나', department: '디자인학부' },
    ];
    const [one] = toCards(sources({ quests: [{ ...aClass(ROOM), classmates: people.slice(0, 1) }] }));
    const [three] = toCards(sources({ quests: [{ ...aClass(ROOM), classmates: people }] }));

    expect(one?.lines.at(-1)).toEqual({ icon: 'users', text: '김민준과 같이 들어요' });
    expect(three?.lines.at(-1)).toEqual({ icon: 'users', text: '김민준, 이서연, 박지호 외 1명과 같이 들어요' });
  });

  it('has no mark without a place', () => {
    expect(toCards(sources({ quests: [aClass(null)] }))).toEqual([]);
  });
});

// The owner's phone, 2026-12-02: the class card's 길찾기 stood as a button, as the class was missing from the kinds
// whose place line ends with "길찾기 ›".
describe("a class card's 길찾기", () => {
  it('ends its place line, as on every card with a place and a way there', () => {
    expect(ROUTED.has('class')).toBe(true);
  });
});
