/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-07  Fable 5.1  prompted by fyoon46
 * 2026-10-09  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-22  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { kindTone, onKey } from '@/design-system';
import { type CardView, type GroupFace, invitationIdOf, type PlaceKind } from '@/features/map/adapter';
import { withGroupMarks } from '@/features/map/group-marks';
import { type InterestMark, markedLook } from '@/features/map/interest-marks';
import { requestLook } from '@/features/quests/room-request-flag';
import {
  IMAGE_MARGIN,
  type MapAvatar,
  type MapMarker,
  type MarkerForm,
  type MarkerImage,
  type MarkerLook,
  type Size,
  useMarkerImages,
  type ZoomDetail,
} from '@/map';
import { POSITION_EVERY_MS } from '@/position';
import type { AskingMark, ShownAskingMark } from './asking-layer';
import { groupPillBox } from '@/design-system/map-group-pin';

// What `<Map>` shows of the cards: the people and the shuttle's vehicles as Avatars, which glide, and the places as
// markers. Each has its card's id, so a press on it gives the id of the card to open.
export interface Things {
  markers: readonly MapMarker[];
  avatars: readonly MapAvatar[];
  // The marks that ask for the User's answer, for their halos over the map.
  asking: readonly ShownAskingMark[];
}

// Above the others of its list, the faces at 0, and the User's own Avatar under them (`pressableMe`), as in the frames.
export const SELECTED_ORDER = 2;
// Among markers a mark stands over a dot (P06-169): a shuttle stop's square lies under a pill or a round that covers it.
const MARK_ORDER = 1;
// An activated 파티's mark, which stands apart from every group, lies over the marks and groups near it (P06-209).
const LIVE_ORDER = 1.5;
const DOT_ORDER = 0;
// A flag, a Quest made from a Plan's or a booking party's with its room request out (P10 ticket 13): its two lines are
// what it says, so it is drawn among the Avatars, which the map draws above every marker, and above them.
export const FLAG_ORDER = SELECTED_ORDER + 1;

function isFlag({ kind, request }: CardView): boolean {
  return kind === 'made-quest' || request !== undefined;
}

const DETAILS: readonly ZoomDetail[] = ['overview', 'pins', 'names'];

// The form of every mark at a level (P06-169): the dot, 24, with the whole campus in view, else the pin, 32.
function formAt(detail: ZoomDetail): MarkerForm {
  return detail === 'overview' ? 'dot' : 'pin';
}

// A group (P06-132), with its count: the pill of its kinds, or one kind's own mark, the restaurant's and the study
// building's too. It has the star when a Favorite Event is among its things, and the red dot when a received
// invitation is.
function groupedLook({ mark, marker }: CardView, form: MarkerForm, selected: boolean, invited: boolean): MarkerLook {
  const count = marker.count > 0 ? { count: marker.count } : {};
  if (mark.type === 'group') {
    const badge = { ...(mark.starred === true ? { starred: true } : {}), ...(invited ? { asks: true } : {}) };
    return { kind: 'group', kinds: mark.kinds, form, ...count, selected, ...badge };
  }
  if (mark.type !== 'place' || mark.place === 'dining') {
    return { kind: 'restaurant', form, ...count, selected };
  }
  const badge = { ...(mark.starred === true ? { starred: true } : {}), ...(mark.asks === true ? { asks: true } : {}) };
  return { kind: mark.place, form, ...count, selected, ...badge };
}

// The pill of faces at one point (P06-176): three faces at most, the rest as "+N", small with the whole campus in
// view, as a face is.
const FACES_SHOWN = 3;

function facesLook(faces: readonly GroupFace[], far: boolean, selected: boolean): MarkerLook {
  return {
    kind: 'faces',
    faces: faces.slice(0, FACES_SHOWN).map(({ id, name, photo, presence, stale }) => ({
      id,
      name,
      photo,
      tone: presence ?? 'member',
      stale,
    })),
    more: Math.max(0, faces.length - FACES_SHOWN),
    small: far,
    selected,
  };
}

// A card's look at a level of detail, by one rule for every mark (P06-169): with the whole campus in view the dot, 24,
// and closer the pin, 32, whatever its kind and whatever it carries (a count, the star of a Favorite Event, the red
// dot of a received invitation). A person is the face round, at the same two sizes, dimmed while their position is
// old. From the "names" level a 행사, a 파티 and a 퀘스트 have their short name in their tag. A shuttle stop is its
// square at every level. A study building none of whose spaces the User may use is grey. Marks merged by the one rule
// (`mark-groups.ts`) are a group: one kind's mark or the pill, with its count (`groupedLook`). A Quest made from a Plan
// is its flag at every level: the dot in the Quest colour with its two lines above it, as an answer draws its pick,
// and so is a booking party whose room request is out (P10 ticket 13).
function lookOf(card: CardView, detail: ZoomDetail, selected: boolean, groupAsks = false): MarkerLook {
  const { kind, mark, marker, muted, flag, request } = card;
  if (request !== undefined) {
    return requestLook(request);
  }
  const form = formAt(detail);
  const named = detail === 'names' ? { label: marker.short } : {};
  if (kind === 'made-quest') {
    const { title, line } = flag ?? { title: marker.name, line: null };
    const label = { side: 'above', tone: 'pick', title, line, number: null } as const;
    return { kind: 'answer', symbol: { type: 'dot', role: 'pick', number: null }, label };
  }
  if (mark.type === 'faces') {
    return facesLook(mark.faces, form === 'dot', selected);
  }
  if (kind === 'place-group' || mark.type === 'group') {
    return groupedLook(card, form, selected, groupAsks);
  }
  if (mark.type === 'person') {
    const { id, name, photo, presence, stale } = mark;
    return { kind: 'person', id, tone: presence ?? 'member', small: form === 'dot', selected, stale, name, photo };
  }
  if (kind === 'shuttle-stop') {
    return { kind: 'stop', selected };
  }
  if (mark.place === 'dining') {
    return { kind: 'restaurant', form, selected };
  }
  const badge = {
    ...(mark.starred === true ? { starred: true } : {}),
    ...(mark.asks === true ? { asks: true } : {}),
    ...(mark.live === true ? { live: true } : {}),
    ...(muted === true ? { muted } : {}),
  };
  const count = marker.count > 0 ? { count: marker.count } : {};
  const label = mark.place === 'library' || mark.place === 'shuttle' ? {} : named;
  return { kind: mark.place, form, ...count, selected, ...badge, ...label };
}

// Every look the cards have at any level, unselected: asked for when the cards come, so that a change of level
// never hands a native map an image whose picture is still to be made. A selected look is made when it is asked.
function everyLook(cards: readonly CardView[], marks: Marks, groups: ReadonlySet<string>): MarkerLook[] {
  return cards.flatMap((card) =>
    DETAILS.map((detail) => markedLook(lookOf(card, detail, false, groups.has(card.id)), marks.get(card.id))),
  );
}

type Marks = ReadonlyMap<string, InterestMark>;
const NO_MARKS: Marks = new Map();

function asks({ kind, mark, choices }: CardView): boolean {
  // A place whose things take in a received invitation asks as the invitation's own mark did (P06 ticket 92).
  if (kind === 'place-group') {
    return choices?.some(({ id }) => invitationIdOf(id) !== null) === true;
  }
  return kind === 'invitation' && mark.type === 'place' && mark.asks === true;
}

const INK: Partial<Record<PlaceKind, string>> = {
  official: kindTone.event.ink,
  party: kindTone.party.ink,
  quest: kindTone.time.ink,
};

function inkOf({ mark }: CardView): string {
  return (mark.type === 'place' ? INK[mark.place] : undefined) ?? kindTone.party.ink;
}

function orderOf(card: CardView, selected: boolean): number {
  if (selected) {
    return SELECTED_ORDER;
  }
  if (card.kind === 'shuttle-stop') {
    return DOT_ORDER;
  }
  return card.mark.type === 'place' && card.mark.live === true ? LIVE_ORDER : MARK_ORDER;
}

// The marks with a halo (A04 ticket 22): those that wait for the User's answer, the received invitations marked at a
// place or among a pill's things, in their kind's colour. A mark newly posted for the User keeps its red dot without a
// halo (2026-11-30). An answered invitation is no longer such, so the halo goes with the dot.
export function askingMarks(cards: readonly CardView[]): AskingMark[] {
  return cards
    .filter((card) => card.within === undefined && asks(card))
    .map((card) => ({ id: card.id, position: card.position, ink: inkOf(card) }));
}

// The marks of activated 파티 (P06-209): the asking halo's breath in the 활성 파티 pill's green, chosen or not. A
// 파티 merged into a group's pill has none: the pill is no one 파티's.
export function liveMarks(cards: readonly CardView[]): AskingMark[] {
  return cards
    .filter(({ within, mark }) => within === undefined && mark.type === 'place' && mark.live === true)
    .map((card) => ({ id: card.id, position: card.position, ink: onKey.live, live: true }));
}

// A group's pill sits on its centre as every place's mark (P06-129), so its halo lies around the pill. The pill's size
// follows from its kinds, whether it is selected, and the level's form (P06-169): far, 24 high, with the whole campus
// in view.
function pillHalo(card: CardView, selected: boolean, far: boolean): Size | null {
  if (card.mark.type !== 'group') {
    return null;
  }
  return groupPillBox(card.mark.kinds.length, { far, selected });
}

// The places whose pill stands for a received invitation among their things, which carries its red dot.
function askingGroups(cards: readonly CardView[]): ReadonlySet<string> {
  return new Set(cards.filter((card) => card.kind === 'place-group' && asks(card)).map(({ id }) => id));
}

// The box a mark's look is drawn in: its picture less the clear room around the look. Null until the picture is made.
export function markBox({ width, height }: MarkerImage): Size | null {
  const room = 2 * IMAGE_MARGIN;
  return width > 0 && height > 0 ? { width: width - room, height: height - room } : null;
}

interface Drawn {
  pictures: ReadonlyMap<string, MarkerImage>;
  isSelected: (card: CardView) => boolean;
  far: boolean;
}

// The marks with a halo, each with the box its halo lies around: a group's pill from its size, any other from its
// picture once it is made.
function shownAsking(cards: readonly CardView[], drawn: Drawn): ShownAskingMark[] {
  const byId = new Map(cards.map((card) => [card.id, card]));
  return [...askingMarks(cards), ...liveMarks(cards)].flatMap((mark) => {
    const card = byId.get(mark.id);
    const pill = card === undefined ? null : pillHalo(card, drawn.isSelected(card), drawn.far);
    if (pill !== null) {
      return [{ ...mark, box: pill }];
    }
    const picture = drawn.pictures.get(mark.id);
    const box = picture === undefined ? null : markBox(picture);
    return box === null ? [] : [{ ...mark, box }];
  });
}

// Turns the cards into what the map shows at a level of detail. No words stand under a person, as none stand under a
// place: who it is, and how old the position is, the card says (P06-176). The selected one is drawn
// selected and above the others. A thing within a place has no marker: the place's stands for it, and is selected while
// the thing is, as a made Quest's flag for its Quest. A card that stands for an
// interest mark (`marks`, by card id) has the mark's name and its red dot or fade. A received invitation is marked at its
// next step's place with a red dot and a halo (A04 ticket 22); one without a place has none.
export function useThings(
  all: readonly CardView[],
  detail: ZoomDetail,
  selectedId: string | null,
  given: Marks = NO_MARKS,
): Things {
  const cards = all.filter((card) => card.kind !== 'invitation' || asks(card));
  const marks = withGroupMarks(cards, given);
  const selectedWithin = cards.find(({ id }) => id === selectedId)?.within ?? selectedId;
  const isSelected = (card: CardView): boolean => card.id === selectedId || card.id === selectedWithin;
  const groups = askingGroups(cards);
  const shown = cards.map((card) =>
    markedLook(lookOf(card, detail, isSelected(card), groups.has(card.id)), marks.get(card.id)),
  );
  const images = useMarkerImages([...shown, ...everyLook(cards, marks, groups)]);
  const markers: MapMarker[] = [];
  const avatars: MapAvatar[] = [];
  for (const [index, card] of cards.entries()) {
    const image = images[index];
    if (image !== undefined && card.within === undefined) {
      const thing: MapMarker = {
        id: card.id,
        name: marks.get(card.id)?.name ?? card.marker.name,
        position: card.position,
        image,
        order: orderOf(card, isSelected(card)),
      };
      if (card.mark.type === 'person' || card.mark.type === 'faces' || card.glideMs !== undefined) {
        avatars.push({ ...thing, glideMs: card.glideMs ?? POSITION_EVERY_MS });
      } else if (isFlag(card)) {
        avatars.push({ ...thing, order: FLAG_ORDER, glideMs: 0 });
      } else {
        markers.push(thing);
      }
    }
  }
  const pictures = new Map(markers.map(({ id, image }) => [id, image]));
  const asking = shownAsking(cards, { pictures, isSelected, far: formAt(detail) === 'dot' });
  return { markers, avatars, asking };
}
