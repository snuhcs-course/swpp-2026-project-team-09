/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { toCards } from '@/features/map/adapter';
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
  });

  it('has no mark without a place', () => {
    expect(toCards(sources({ quests: [aClass(null)] }))).toEqual([]);
  });
});
