/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { CardView } from './adapter';
import type { InterestMark, MarkLook } from './interest-marks';
import { placeGroupId } from './place-groups';

type Marks = ReadonlyMap<string, InterestMark>;

// The look of a group from its members' interest marks: the red dot when one has it, faded when all are, else plain.
function groupLook(looks: readonly MarkLook[]): MarkLook {
  if (looks.includes('fresh')) {
    return 'fresh';
  }
  return looks.length > 0 && looks.every((look) => look === 'faded') ? 'faded' : 'plain';
}

// A member's mark: its own, or the one its place's things share.
function markOf(card: CardView, marks: Marks): InterestMark | undefined {
  return marks.get(card.id) ?? marks.get(placeGroupId(card.position));
}

// The interest marks with one more for each group that has none of its own and holds a marked thing, under the
// group's own name, so that a new post keeps its red dot when the marks merge (the main screen's things).
export function withGroupMarks(cards: readonly CardView[], marks: Marks): Marks {
  const merged = cards.flatMap((card): [string, InterestMark][] => {
    if (card.kind !== 'place-group' || marks.has(card.id)) {
      return [];
    }
    const members = cards.flatMap((one) => (one.within === card.id ? [markOf(one, marks)] : []));
    const first = members.find((mark) => mark !== undefined);
    if (first === undefined) {
      return [];
    }
    const look = groupLook(members.map((mark) => mark?.look ?? 'plain'));
    return [[card.id, { ...first, id: card.id, name: card.marker.name, look }]];
  });
  return merged.length === 0 ? marks : new Map([...marks, ...merged]);
}
