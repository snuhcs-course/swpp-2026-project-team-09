/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { LatLng } from '@/api/types';
import { type CardView, invitationIdOf } from './adapter';
import { PLACE_KINDS, placeGroupId } from './place-groups';

export type PlaceChoice = NonNullable<CardView['choices']>[number];

// What the open card draws of a place where several things stand: a tab for each thing, in the kinds' order, and the
// chosen one. `shown` is the thing whose card is drawn under the tabs.
export interface PlaceTabs {
  choices: readonly PlaceChoice[];
  chosen: string;
}

export interface ShownCard {
  shown: CardView | null;
  tabs: PlaceTabs | null;
}

// In the kinds' order, a received invitation last: its tab opens the invitation's own card, never the place's first.
function inKindOrder(choices: readonly PlaceChoice[]): PlaceChoice[] {
  const asks = ({ id }: PlaceChoice): boolean => invitationIdOf(id) !== null;
  const kept = PLACE_KINDS.flatMap((kind) => choices.filter((choice) => choice.kind === kind && !asks(choice)));
  // Faces at one point keep their own order (P06-176).
  const people = choices.filter(({ kind }) => kind === 'person');
  return [...kept, ...people, ...choices.filter((choice) => asks(choice))];
}

// The place's other things, a small round each in the card's head (P06 ticket 106): the chosen one is left out, the
// rest keep the kinds' order.
export function othersOf({ choices, chosen }: PlaceTabs): PlaceChoice[] {
  return choices.filter(({ id }) => id !== chosen);
}

// The thing a press on "+n" chooses: the one after the chosen in the place's order, going round, past the one whose own
// round shows (`shown`), so that each thing comes in turn.
export function nextOf({ choices, chosen }: PlaceTabs, shown: string | undefined): string | undefined {
  const at = choices.findIndex(({ id }) => id === chosen);
  const turn = [...choices.slice(at + 1), ...choices.slice(0, at)];
  return turn.find(({ id }) => id !== shown)?.id;
}

// The place's card opens on its first thing; a thing at a place with others opens on its own tab. In a group over
// several places (P06-132) the tabs are the thing's own place's alone, the others' being other buildings'.
export function shownCardOf(cards: readonly CardView[], selected: CardView | null): ShownCard {
  if (selected === null) {
    return { shown: null, tabs: null };
  }
  const group =
    selected.kind === 'place-group' ? selected : cards.find(({ id }) => id === selected.within && id !== selected.id);
  const all = group?.kind === 'place-group' && group.choices !== undefined ? inKindOrder(group.choices) : [];
  const here = (choice: PlaceChoice): boolean =>
    cards.some(({ id, position }) => id === choice.id && samePlace(position, selected.position));
  const choices = group?.cluster !== undefined && selected !== group ? all.filter((choice) => here(choice)) : all;
  const first = choices[0];
  if (first === undefined || choices.length < 2) {
    return { shown: selected, tabs: null };
  }
  const chosen = selected === group ? first.id : selected.id;
  return { shown: cards.find(({ id }) => id === chosen) ?? selected, tabs: { choices, chosen } };
}

function samePlace(one: LatLng, other: LatLng): boolean {
  return placeGroupId(one) === placeGroupId(other);
}

// The card a press on a building opens in place of the building's own (P06 ticket 92): the place's card where several
// things stand at the building's point, or its first thing in the kinds' order, so that every press on one place
// opens one card, also when the place's things are merged with a neighbour's at the camera's zoom (P06-132). A group
// over several places stands between them and is never found. Only a building with nothing there keeps its own card.
export function cardAtPlace(cards: readonly CardView[], place: LatLng): CardView | undefined {
  const key = placeGroupId(place);
  const own = cards.find((card) => card.id === key && card.within === undefined);
  if (own !== undefined) {
    return own;
  }
  const here = cards.flatMap((card): PlaceChoice[] =>
    card.kind !== 'place-group' && card.mark.type === 'place' && placeGroupId(card.position) === key
      ? [{ id: card.id, kind: card.mark.place, title: card.title, detail: '' }]
      : [],
  );
  const first = inKindOrder(here)[0];
  return cards.find(({ id }) => id === first?.id);
}

// The id a press selects: a place's card opens on its first thing, in the kinds' order, so that what is selected is
// always the thing whose card is drawn.
export function openingId(cards: readonly CardView[], id: string): string {
  const card = cards.find((one) => one.id === id);
  const first = card?.kind === 'place-group' && card.choices !== undefined ? inKindOrder(card.choices)[0] : undefined;
  return first === undefined || !cards.some((one) => one.id === first.id) ? id : first.id;
}
