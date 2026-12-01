/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// A group's interest mark, from its members' marks, so that a new post keeps its red dot when the marks merge.
// Partitions: a group over a member with the red dot, over faded members only, over a plain and a faded one, over
// members without a mark; a group whose place already has its own mark. Expected values: the design's one look per
// mark, the red dot first, then plain, then faded.

import { HALL } from '../support/map-sources';
import type { CardView } from '@/features/map/adapter';
import { withGroupMarks } from '@/features/map/group-marks';
import type { InterestMark, MarkLook } from '@/features/map/interest-marks';
import { mergedMarks } from '@/features/map/place-groups';

// 301동 앞, about 80 metres from the hall: one pin's width apart at zoom 15.
const FRONT = { latitude: 37.45091, longitude: 126.95289 };
const CAMPUS_ZOOM = 15;

function eventCard(id: string, position = HALL): CardView {
  return {
    id: `event:${id}`,
    kind: 'global-event',
    mark: { type: 'place', place: 'official' },
    marker: { name: `공식 행사 · ${id}`, short: id, count: 0, minutesOld: null },
    subLabel: '공식 행사',
    title: id,
    lines: [{ icon: 'pin', text: '301동 대강당' }],
    primary: null,
    secondary: null,
    position,
    event: { id, favorite: false },
  };
}

function interestMark(id: string, look: MarkLook): InterestMark {
  return { id, title: id, name: id, look, items: [id], events: [], parties: [] };
}

describe('withGroupMarks', () => {
  const cards = mergedMarks([eventCard('a', HALL), eventCard('b', FRONT)], CAMPUS_ZOOM);
  const group = cards[0];

  it.each<[string, MarkLook, MarkLook, MarkLook]>([
    ['a member with the red dot', 'plain', 'fresh', 'fresh'],
    ['faded members only', 'faded', 'faded', 'faded'],
    ['a plain and a faded member', 'plain', 'faded', 'plain'],
  ])('gives the group of %s one look, under its own name', (_, a, b, look) => {
    const marks = new Map([
      ['event:a', interestMark('event:a', a)],
      ['event:b', interestMark('event:b', b)],
    ]);

    const mark = withGroupMarks(cards, marks).get(group?.id ?? '');

    expect(mark?.look).toBe(look);
    expect(mark?.name).toBe('공식 행사 2개 · 301동 대강당 · 눌러서 확대');
  });

  it('leaves the marks as they are when no member has one', () => {
    const marks = new Map([['event:far', interestMark('event:far', 'fresh')]]);

    expect(withGroupMarks(cards, marks)).toBe(marks);
  });

  it("keeps a place's own mark for the group at that place", () => {
    const atHall = mergedMarks([eventCard('a', HALL), eventCard('b', HALL)], null);
    const own = interestMark('place:37.45016,126.95259', 'faded');
    const marks = new Map([
      [own.id, own],
      ['event:a', interestMark('event:a', 'fresh')],
    ]);

    expect(withGroupMarks(atHall, marks).get(own.id)).toBe(own);
  });
});
