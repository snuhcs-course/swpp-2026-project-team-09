/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-22  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { LatLng } from '@/api/types';
import type { CardView, PlaceKind } from './adapter';
import { type MarkGroup, markGroups } from './mark-groups';
import { shortTitle } from './short-name';

export { PLACE_KINDS } from './mark-groups';

// Each kind's word on a chip and, for a group of that kind alone, its word as its own pin says it.
export const KIND_WORDS: Readonly<Record<PlaceKind, { chip: string; alone: string }>> = {
  official: { chip: '행사', alone: '공식 행사' },
  party: { chip: '파티', alone: '파티' },
  quest: { chip: '퀘스트', alone: '퀘스트' },
  class: { chip: '강의', alone: '강의' },
  dining: { chip: '식당', alone: '식당' },
  library: { chip: '공부', alone: '공부공간' },
  shuttle: { chip: '셔틀', alone: '셔틀버스' },
  guide: { chip: '가이드', alone: '새내기 가이드' },
};

// The id of a place on the map where several things are, from its position alone, so that it stays while things
// come to the place and leave it.
export function placeGroupId({ latitude, longitude }: LatLng): string {
  return `place:${latitude},${longitude}`;
}

// A thing in a group, with the kind it is listed and drawn as.
interface Member {
  card: CardView;
  kind: PlaceKind;
}

// Where a thing says it is: its line with a pin, or a stop's own name.
function placeWords({ card }: Member): string | null {
  const pin = card.lines.find(({ icon }) => icon === 'pin')?.text;
  return pin ?? (card.kind === 'shuttle-stop' ? card.title : null);
}

// Whose words name a place first: where an event says it is, then a restaurant's Place, a study building's, a Party's
// or a Quest's place, a stop, a 새내기 가이드 item's place line.
const NAMED_FIRST: readonly PlaceKind[] = [
  'official',
  'dining',
  'library',
  'party',
  'quest',
  'class',
  'shuttle',
  'guide',
];

// The place's name, from the first of its things that says where it is, or "같은 장소".
function placeName(members: readonly Member[]): string {
  const ordered = NAMED_FIRST.flatMap((kind) => members.filter((member) => member.kind === kind));
  return ordered.map((member) => placeWords(member)).find((words) => words !== null) ?? '같은 장소';
}

type Choice = NonNullable<CardView['choices']>[number];

// A thing's row in its group's card: its first line that is not where, and ★ for a Favorite Event.
function choiceOf({ card: { id, title, lines, event }, kind }: Member): Choice {
  const choice: Choice = { id, kind, title, detail: lines.find(({ icon }) => icon !== 'pin')?.text ?? '' };
  if (event?.favorite === true) {
    choice.favorite = true;
  }
  return choice;
}

// The card of a group: of one kind, its marker is that kind's mark with the count; of several, the pill of its kinds,
// with the count of all its things when they are more than its kinds. Either has the star when one of them is a
// Favorite Event, and one kind's the red dot when one is a received invitation (P06 ticket 92). At one place it is
// named by the place alone, so that it stays while things come and go; over several places, by its first member, and a
// press brings its members into view. Its card lists them, each with its first line that is not where, and ★ on a
// Favorite Event's row.
function groupCard({ members: cards, position, kinds, total, opens }: MarkGroup): CardView {
  const members: Member[] = cards.flatMap((card) =>
    card.mark.type === 'place' ? [{ card, kind: card.mark.place }] : [],
  );
  const place = placeName(members);
  const starred = members.some(
    ({ card }) => card.event?.favorite === true || (card.mark.type === 'place' && card.mark.starred === true),
  );
  const star = starred ? { starred } : {};
  const asking = members.some(({ card }) => card.mark.type === 'place' && card.mark.asks === true)
    ? { asks: true }
    : {};
  const alone = kinds.length === 1 ? (kinds[0] ?? null) : null;
  const subLabel =
    alone === null
      ? kinds
          .map((kind) => `${KIND_WORDS[kind].chip} ${members.filter((one) => one.kind === kind).length}개`)
          .join(' · ')
      : `${KIND_WORDS[alone].alone} ${total}개`;
  const spread = opens === 'fit';
  return {
    id: spread ? `group:${cards[0]?.id ?? ''}` : placeGroupId(position),
    kind: 'place-group',
    mark: alone === null ? { type: 'group', kinds, ...star } : { type: 'place', place: alone, ...star, ...asking },
    marker: {
      name: `${subLabel} · ${place}${spread ? ' · 눌러서 확대' : ''}`,
      short: shortTitle(place),
      count: alone !== null || total > kinds.length ? total : 0,
      minutesOld: null,
    },
    subLabel,
    title: place,
    lines: [],
    primary: null,
    secondary: null,
    position,
    choices: members.map((member) => choiceOf(member)),
    ...(spread ? { cluster: cards.map((card) => card.position) } : {}),
  };
}

// The cards in the same order with each group of `markGroups` merged: the group's card comes where its first thing's
// would, and each thing's card stays, for a tab that opens it, within the group, so that it has no marker of its own.
// With no group, the same cards.
export function groupedCards(cards: readonly CardView[], groups: readonly MarkGroup[]): readonly CardView[] {
  if (groups.length === 0) {
    return cards;
  }
  const made = new Map<string, CardView>();
  for (const group of groups) {
    const whole = groupCard(group);
    for (const member of group.members) {
      made.set(member.id, whole);
    }
  }
  const shown = new Set<string>();
  return cards.flatMap((card): CardView[] => {
    const whole = made.get(card.id);
    if (whole === undefined) {
      return [card];
    }
    const within = { ...card, within: whole.id };
    const first = !shown.has(whole.id);
    shown.add(whole.id);
    return first ? [whole, within] : [within];
  });
}

// The cards with the marks that overlap at the zoom merged by the one rule.
export function mergedMarks(cards: readonly CardView[], zoom: number | null): readonly CardView[] {
  return groupedCards(cards, markGroups(cards, zoom));
}
