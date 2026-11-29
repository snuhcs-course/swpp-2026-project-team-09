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
 ******************************************************************************/

import { kindTone, MAP_MARK_ROOM } from '@/design-system';
import { type CardView, invitationIdOf, type PlaceKind } from '@/features/map/adapter';
import { withClusterMarks } from '@/features/map/event-merges';
import { type InterestMark, markedLook } from '@/features/map/interest-marks';
import { requestLook } from '@/features/quests/room-request-flag';
import {
  IMAGE_MARGIN,
  type MapAvatar,
  type MapMarker,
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
// A flag, a Quest made from a Plan's or a booking party's with its room request out (P10 ticket 13): its two lines are
// what it says, so it is drawn among the Avatars, which the map draws above every marker, and above them.
export const FLAG_ORDER = SELECTED_ORDER + 1;

function isFlag({ kind, request }: CardView): boolean {
  return kind === 'made-quest' || request !== undefined;
}

const DETAILS: readonly ZoomDetail[] = ['overview', 'pins', 'names'];

// A group's pill: a dot from far away, unless it has the star or the red dot of an invitation among its things.
function groupLook(
  mark: Extract<CardView['mark'], { type: 'group' }>,
  far: boolean,
  selected: boolean,
  invited: boolean,
): MarkerLook {
  const starred = mark.starred === true;
  const badge = { ...(starred ? { starred } : {}), ...(invited ? { asks: true } : {}) };
  return { kind: 'group', kinds: mark.kinds, form: far && !starred && !invited ? 'dot' : 'pin', selected, ...badge };
}

// A card's look at a level of detail. A person is the frames' teardrop at every level, small while the whole campus is
// in view, dimmed while their position is old, and with a green dot for a Friend seen at the exact level. A place is a
// dot there, a pin with its count closer, and from the "names" level a 행사, a 파티 and a 퀘스트 have their short name
// in their tag; a restaurant, a study building and the shuttle's stops and vehicles look
// the same at every level: a stop a dot and a vehicle a pin, so that a vehicle standing at its stop is seen, and stops
// at one place stay a dot. A study building none of whose spaces the User may use is grey, and study pins merged at the
// overview level are their cluster. Things of several kinds at one place are a group's pill, with no name, and with the
// red dot and the halo when a received invitation is among them (`groupAsks`). A Favorite Event,
// and a place one of whose events is one, is a pin with the star at every level, so that the star is seen with the
// whole campus in view. Events' pins merged at the overview level are an official pin with how many they are, and the
// star when one is. A Quest made from a Plan is its flag at every level: the dot in the Quest colour with its two
// lines above it, as an answer draws its pick, and so is a booking party whose room request is out (P10 ticket 13).
function lookOf(
  { kind, mark, marker, muted, flag, request }: CardView,
  detail: ZoomDetail,
  selected: boolean,
  groupAsks = false,
): MarkerLook {
  if (request !== undefined) {
    return requestLook(request);
  }
  const far = detail === 'overview';
  const named = detail === 'names' ? { label: marker.short } : {};
  if (kind === 'made-quest') {
    const { title, line } = flag ?? { title: marker.name, line: null };
    const label = { side: 'above', tone: 'pick', title, line, number: null } as const;
    return { kind: 'answer', symbol: { type: 'dot', role: 'pick', number: null }, label };
  }
  if (kind === 'study-cluster') {
    return { kind: 'study-cluster', count: marker.count, selected };
  }
  if (mark.type === 'person') {
    const { id, name, photo, presence, stale } = mark;
    const dot = mark.exact === true ? { exact: true } : {};
    return { kind: 'person', id, tone: presence ?? 'member', small: far, selected, stale, ...dot, name, photo };
  }
  const starred = mark.starred === true;
  if (mark.type === 'group') {
    return groupLook(mark, far, selected, groupAsks);
  }
  if (kind === 'event-cluster') {
    return { kind: mark.place, form: 'pin', count: marker.count, selected, ...(starred ? { starred } : {}) };
  }
  if (mark.place === 'dining') {
    return { kind: 'restaurant', selected };
  }
  if (mark.place === 'library') {
    return { kind: 'library', form: 'pin', selected, ...(muted === true ? { muted } : {}) };
  }
  if (mark.place === 'shuttle') {
    return { kind: 'shuttle', form: kind === 'shuttle-vehicle' ? 'pin' : 'dot', selected };
  }
  if (starred || mark.asks === true) {
    const badge = { ...(starred ? { starred } : {}), ...(mark.asks === true ? { asks: true } : {}) };
    return { kind: mark.place, form: 'pin', count: marker.count, selected, ...badge, ...named };
  }
  return far
    ? { kind: mark.place, form: 'dot', selected }
    : { kind: mark.place, form: 'pin', count: marker.count, selected, ...named };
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

// The words under a person's Avatar from the "names" level of detail: the full name, and for an old position its age,
// "김민준 · 3분 전". A place has none under it: a 행사's, a 파티's or a 퀘스트's short name is in its tag.
function wordsOf({ mark, marker }: CardView, detail: ZoomDetail): string | undefined {
  if (detail !== 'names' || mark.type !== 'person') {
    return undefined;
  }
  return marker.minutesOld === null ? mark.name : `${mark.name} · ${marker.minutesOld}분 전`;
}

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

// A group's or merged events' mark keeps its dot from far away, without a halo.
function merged({ kind, mark }: CardView): boolean {
  return kind === 'event-cluster' || mark.type === 'group';
}

// The marks with a halo (A04 ticket 22): the received invitations marked at a place, and the marks newly posted for the
// User, in their kind's colour, but from far away no group's or merged events'. An answered invitation and an opened
// mark are no longer such, so the halo goes with the dot.
export function askingMarks(
  cards: readonly CardView[],
  marks: Marks = NO_MARKS,
  detail: ZoomDetail = 'pins',
): AskingMark[] {
  return cards
    .filter((card) => card.within === undefined)
    .filter((card) => asks(card) || (marks.get(card.id)?.look === 'fresh' && !(detail === 'overview' && merged(card))))
    .map((card) => ({ id: card.id, position: card.position, ink: inkOf(card) }));
}

// A group's pill stands on its tail, so its halo lies around the pill alone, lifted from the place by the tail and half
// the pill (P06-96). The pill's size follows from its kinds, its level and whether it is selected.
function pillHalo(
  card: CardView,
  detail: ZoomDetail,
  selected: boolean,
  asking: boolean,
): (Size & { lift: number }) | null {
  if (card.mark.type !== 'group') {
    return null;
  }
  const far = detail === 'overview' && card.mark.starred !== true && !asking;
  const { width, height, tail } = groupPillBox(card.mark.kinds.length, { far, selected });
  return { width, height, lift: tail + height / 2 };
}

// The places whose pill stands for a received invitation among their things, which carries its red dot.
function askingGroups(cards: readonly CardView[]): ReadonlySet<string> {
  return new Set(cards.filter((card) => card.kind === 'place-group' && asks(card)).map(({ id }) => id));
}

// The box a mark's look is drawn in: its picture less the clear room around the look and the dot's room. Null until
// the picture is made.
export function markBox({ width, height }: MarkerImage): Size | null {
  const room = 2 * (IMAGE_MARGIN + MAP_MARK_ROOM);
  return width > 0 && height > 0 ? { width: width - room, height: height - room } : null;
}

interface Drawn {
  pictures: ReadonlyMap<string, MarkerImage>;
  groups: ReadonlySet<string>;
  isSelected: (card: CardView) => boolean;
}

// The marks with a halo, each with the box its halo lies around: a group's pill from its size, any other from its
// picture once it is made.
function shownAsking(cards: readonly CardView[], marks: Marks, detail: ZoomDetail, drawn: Drawn): ShownAskingMark[] {
  const byId = new Map(cards.map((card) => [card.id, card]));
  return askingMarks(cards, marks, detail).flatMap((mark) => {
    const card = byId.get(mark.id);
    const pill = card === undefined ? null : pillHalo(card, detail, drawn.isSelected(card), drawn.groups.has(card.id));
    if (pill !== null) {
      const { lift, ...box } = pill;
      return [{ ...mark, box, lift }];
    }
    const picture = drawn.pictures.get(mark.id);
    const box = picture === undefined ? null : markBox(picture);
    return box === null ? [] : [{ ...mark, box }];
  });
}

// Turns the cards into what the map shows at a level of detail. A person has their full name under them from the
// "names" level, in the map's own text, and a Friend seen at the exact level a green dot. The selected one is drawn
// selected and above the others. A thing within a place has no marker: the place's stands for it, and is selected while
// the thing is, as a made Quest's flag for its Quest. A card that stands for an
// interest mark (`marks`, by card id) has the mark's name and its "!" or fade. A received invitation is marked at its
// next step's place with a red dot and a halo (A04 ticket 22); one without a place has none.
export function useThings(
  all: readonly CardView[],
  detail: ZoomDetail,
  selectedId: string | null,
  given: Marks = NO_MARKS,
): Things {
  const cards = all.filter((card) => card.kind !== 'invitation' || asks(card));
  const marks = withClusterMarks(cards, given);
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
        text: wordsOf(card, detail),
        order: isSelected(card) ? SELECTED_ORDER : 0,
      };
      if (card.mark.type === 'person' || card.glideMs !== undefined) {
        avatars.push({ ...thing, glideMs: card.glideMs ?? POSITION_EVERY_MS });
      } else if (isFlag(card)) {
        avatars.push({ ...thing, order: FLAG_ORDER, glideMs: 0 });
      } else {
        markers.push(thing);
      }
    }
  }
  const pictures = new Map(markers.map(({ id, image }) => [id, image]));
  const asking = shownAsking(cards, marks, detail, { pictures, groups, isSelected });
  return { markers, avatars, asking };
}
