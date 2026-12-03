/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { LatLng } from '@/api/types';
import { MAX_ZOOM } from '@/map/campus';
import type { CardView, PlaceKind } from './adapter';
import { apart, middleOf, OVERLAP_POINTS } from './overlap';

// The one rule that merges the marks of the everyday map (P06-132): marks whose rounds overlap on the screen at the
// camera's zoom merge, whatever their coordinates and kinds. The same kind merges first, into that kind's mark with a
// count; then what still overlaps merges into one pill of its kinds.

// The kinds in the order a group draws and lists them.
export const PLACE_KINDS: readonly PlaceKind[] = [
  'official',
  'party',
  'quest',
  'class',
  'dining',
  'library',
  'shuttle',
];

export interface MarkGroup {
  members: readonly CardView[];
  position: LatLng;
  kinds: readonly PlaceKind[];
  total: number;
  // What a press does: `card` opens the one card with a tab for each thing, `fit` brings the members into view.
  opens: 'card' | 'fit';
}

interface Member {
  card: CardView;
  kind: PlaceKind;
}

interface Pile {
  members: Member[];
  position: LatLng;
}

// A thing that stands still at a place. People and vehicles move; a flag, whose words are what it says, and the
// numbered marks of an answer or a guide, which are drawn by their own layers, stand alone. So does a shuttle stop,
// its square at its own point (the owner, 2026-12-01), so that the bus on the map is only ever a vehicle. So does an
// activated 파티's, at every zoom, so that its green halo is never lost in a group (P06-209); there is one at most.
function memberOf(card: CardView): Member | null {
  const live = card.mark.type === 'place' && card.mark.live === true;
  const alone = card.kind === 'made-quest' || card.kind === 'shuttle-stop' || live;
  const still = card.glideMs === undefined && card.request === undefined && !alone;
  return card.mark.type === 'place' && still && card.within === undefined ? { card, kind: card.mark.place } : null;
}

function samePlace(one: LatLng, other: LatLng): boolean {
  return one.latitude === other.latitude && one.longitude === other.longitude;
}

// Two rounds overlap at a zoom; without a zoom only things at the same coordinates do.
function overlap(one: LatLng, other: LatLng, zoom: number | null): boolean {
  return samePlace(one, other) || (zoom !== null && apart(one, other, zoom) < OVERLAP_POINTS);
}

// Where a group stands: at its one place, or at the middle of its members, unless that is further than half a mark
// from every member, where it stands on the member nearest the middle.
function placeOf(members: readonly Member[], zoom: number | null): LatLng {
  const positions = members.map(({ card }) => card.position);
  const [first] = positions;
  if (first === undefined || positions.every((one) => samePlace(one, first))) {
    return first ?? { latitude: 0, longitude: 0 };
  }
  const middle = middleOf(positions);
  if (zoom === null) {
    return middle;
  }
  const away = (one: LatLng): number => apart(one, middle, zoom);
  const nearest = positions.reduce((best, one) => (away(one) < away(best) ? one : best), first);
  return away(nearest) > OVERLAP_POINTS / 2 ? nearest : middle;
}

// Greedy, in the marks' order: a pile joins the first pile it may join whose position its own overlaps.
function piled(piles: readonly Pile[], zoom: number | null, joins: (one: Pile, other: Pile) => boolean): Pile[] {
  const made: Pile[] = [];
  for (const pile of piles) {
    const near = made.find((one) => joins(one, pile) && overlap(one.position, pile.position, zoom));
    if (near === undefined) {
      made.push({ ...pile, members: [...pile.members] });
    } else {
      near.members.push(...pile.members);
    }
  }
  return made.map(({ members }) => ({ members, position: placeOf(members, zoom) }));
}

function pilesOf(members: readonly Member[], zoom: number | null): Pile[] {
  const single = members.map((member) => ({ members: [member], position: member.card.position }));
  const kindOf = ({ members: [first] }: Pile): PlaceKind | undefined => first?.kind;
  const byKind = piled(single, zoom, (one, other) => kindOf(one) === kindOf(other));
  return piled(byKind, zoom, () => true);
}

// Members that would still be one group at the closest zoom, or stand at one place, are opened by their card: a fit
// could not part them.
function opensOf(members: readonly Member[]): MarkGroup['opens'] {
  const [first] = members;
  if (first === undefined || members.every(({ card }) => samePlace(card.position, first.card.position))) {
    return 'card';
  }
  return pilesOf(members, MAX_ZOOM).length === 1 ? 'card' : 'fit';
}

// The groups of two or more things the cards make at the camera's zoom, in the order of their first members. The
// zoom is Kakao's, at which the world is 256 × 2^zoom points wide, so the screen's scale is in it. Without a zoom only
// things at the same coordinates merge.
export function markGroups(cards: readonly CardView[], zoom: number | null): MarkGroup[] {
  const members = cards.flatMap((card) => memberOf(card) ?? []);
  return pilesOf(members, zoom)
    .filter((pile) => pile.members.length > 1)
    .map((pile) => ({
      members: pile.members.map(({ card }) => card),
      position: pile.position,
      kinds: PLACE_KINDS.filter((kind) => pile.members.some((member) => member.kind === kind)),
      total: pile.members.length,
      opens: opensOf(pile.members),
    }));
}

// What a group is, for keying the cards made from it: they change only when a group does.
export function groupsKey(groups: readonly MarkGroup[]): string {
  return JSON.stringify(groups.map(({ members, position, opens }) => [members.map(({ id }) => id), position, opens]));
}

// Whether a group's things stand apart at a zoom, by the map's own piling (`pilesOf`: in their order, by kind first,
// each against a pile's first position), so that a press decides as the map draws (P06-169).
export function partsAt(things: readonly CardView[], zoom: number): boolean {
  const members = things.flatMap((card): Member[] =>
    card.mark.type === 'place' ? [{ card, kind: card.mark.place }] : [],
  );
  return pilesOf(members, zoom).length > 1;
}

// The step of the search for the zoom that parts a group.
const PART_STEP = 0.05;

// The closest zoom from `from` to the closest zoom of all at which a group's things part, in small steps; null when
// even the closest does not part them, as things at one place.
export function partingZoom(things: readonly CardView[], from: number): number | null {
  for (let zoom = from; zoom <= MAX_ZOOM; zoom += PART_STEP) {
    if (partsAt(things, zoom)) {
      return zoom;
    }
  }
  return partsAt(things, MAX_ZOOM) ? MAX_ZOOM : null;
}
