/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { CardView, GroupFace } from './adapter';
import { placeGroupId } from './place-groups';

// The id of the faces at one point.
export function faceGroupId(card: Pick<CardView, 'position'>): string {
  return `faces:${placeGroupId(card.position)}`;
}

function faceOf({ mark }: CardView): GroupFace | null {
  return mark.type === 'person'
    ? { id: mark.id, name: mark.name, photo: mark.photo, presence: mark.presence, stale: mark.stale }
    : null;
}

// Friends at exactly one point, as Friends who share only the building they are in (P06-176), are one pill of their
// faces: the pill's card comes where the first face's would, and each face's card stays within it, for a small round
// in the card's head that opens it, as a place's things do. Faces only near each other stay apart, and a face never
// joins a place's mark.
export function withFaceGroups(cards: readonly CardView[]): CardView[] {
  const atPoint = new Map<string, CardView[]>();
  for (const card of cards) {
    if (card.mark.type === 'person' && card.within === undefined) {
      const key = faceGroupId(card);
      atPoint.set(key, [...(atPoint.get(key) ?? []), card]);
    }
  }
  return cards.flatMap((card): CardView[] => {
    const key = card.mark.type === 'person' && card.within === undefined ? faceGroupId(card) : null;
    const together = key === null ? [] : (atPoint.get(key) ?? []);
    if (key === null || together.length < 2) {
      return [card];
    }
    const within = { ...card, within: key };
    return together[0] === card ? [groupOf(key, together), within] : [within];
  });
}

function groupOf(id: string, people: readonly CardView[]): CardView {
  const faces = people.flatMap((person) => faceOf(person) ?? []);
  const names = faces.map(({ name }) => name).join(', ');
  const first = people[0];
  return {
    id,
    kind: 'place-group',
    mark: { type: 'faces', faces },
    marker: { name: `친구 ${String(faces.length)}명 · ${names}`, short: names, count: faces.length, minutesOld: null },
    subLabel: '',
    title: names,
    lines: [],
    primary: null,
    secondary: null,
    position: first?.position ?? { latitude: 0, longitude: 0 },
    choices: people.map((person) => ({
      id: person.id,
      kind: 'person' as const,
      title: person.title,
      detail: person.lines[0]?.text ?? '',
      ...(faceOf(person) === null ? {} : { face: faceOf(person) ?? undefined }),
    })),
  };
}

// Every Friend as their own face again, for a map that draws, picks or finds them one by one: an answer's, a Lookup's,
// a scene's, or a question's (#975's review).
export function withoutFaceGroups(cards: readonly CardView[]): CardView[] {
  return cards.flatMap((card): CardView[] => {
    if (card.mark.type === 'faces') {
      return [];
    }
    if (card.mark.type === 'person' && card.within?.startsWith('faces:') === true) {
      const { within: _within, ...apart } = card;
      return [apart];
    }
    return [card];
  });
}
