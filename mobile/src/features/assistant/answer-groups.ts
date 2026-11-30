/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-23  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { KeptQuest, MapScene } from '@/api/assistant-types';
import type { FlagRole } from '@/api/scene-roles';
import type { LatLng } from '@/api/types';
import {
  type AnswerLabel,
  type AnswerSymbol,
  color,
  type FaceBadge,
  initials,
  type LabelSide,
  type ToneKind,
} from '@/design-system';
import type { Unplaced } from './answer-labels';
import type { Standing } from './invited-friends';
import { keptTagOf } from './set-quest';

// The groups in the order their labels take sides, which is also the order of their symbols at one point but for the
// flags, which have none. `kept` is a Quest already set (P04 ticket 20): at a candidate's place the candidate's dot
// is drawn, and the point carries both labels.
export type Group = 'flag' | 'pick' | 'leg' | 'person' | 'next' | 'stop' | 'kept' | 'candidate' | 'dropped';

// A meal Plan's legs' minutes take their sides last but for the places dropped, so that they give way to every other
// label: they move along their line, or are left out.
export const SIDE_ORDER: Group[] = ['flag', 'pick', 'person', 'next', 'stop', 'kept', 'candidate', 'leg', 'dropped'];
export const SYMBOL_ORDER: Group[] = ['person', 'pick', 'next', 'stop', 'candidate', 'kept', 'dropped'];
export const DRAW_ORDER: Group[] = ['pick', 'person', 'flag', 'leg', 'next', 'stop', 'kept', 'candidate', 'dropped'];
// A shuttle stop is the way's own: the camera keeps the stop to walk to in view. So is a Quest already set (P04 ticket
// 20): the camera keeps it in view, and a Friend's face near it gives way, so that its words are whole.
export const OWN = new Set<Group>(['person', 'pick', 'next', 'stop', 'flag', 'leg', 'kept']);

export const SIDES: Record<Group, LabelSide[]> = {
  flag: ['above', 'below', 'right', 'left'],
  pick: ['below', 'above'],
  leg: ['right', 'left', 'above', 'below'],
  person: ['right', 'left'],
  next: ['left', 'below', 'right', 'above'],
  stop: ['left', 'right', 'below', 'above'],
  kept: ['right', 'left', 'above', 'below'],
  candidate: ['left', 'right', 'below', 'above'],
  dropped: ['left', 'right', 'below', 'above'],
};

export const ROUTE_STYLES = {
  me: { color: color.snuBlue, width: 5 },
  friend: { color: color.friend, width: 4 },
  next: { color: color.borderStrong, width: 3 },
  shuttle: { color: color.svcShuttle, width: 4 },
  alt: { color: color.inkSubtle, width: 2 },
} as const;

// A meal Plan's legs (P04 ticket 76): which leg by weight, the way there a dark thin line and the way on a pale band
// twice as wide under it; which mode by hue, walking blue and the shuttle's ride purple.
export const LEG_STYLES = {
  walkThere: ROUTE_STYLES.me,
  walkOn: { color: color.routeOn, width: 10 },
  rideThere: { color: color.svcShuttle, width: 5 },
  rideOn: { color: color.routeShuttleOn, width: 10 },
} as const;

// A place's flag away from the pick keeps the pick's tone; a flag at the area's edge towards a place outside it (관정)
// is a next place's.
export const FLAG_TONES: Record<FlagRole, AnswerLabel['tone']> = {
  place: 'pick',
  meeting: 'meeting',
  leave: 'leave',
  late: 'late',
  shuttle: 'shuttle',
  away: 'next',
};

// A mark of a scene before its label is placed (`answer-marks.ts`).
export interface Draft {
  id: string;
  name: string;
  position: LatLng;
  planId: string | null;
  group: Group;
  symbol: AnswerSymbol | null;
  tone: AnswerLabel['tone'];
  // Null for a mark that takes no label.
  title: string | null;
  line: string | null;
  // A candidate's dishes and price under its title and time; left out, none.
  sub?: string | null;
  // A meal pick's time after its title, and "메뉴 ›" after its line; left out, none.
  note?: string | null;
  action?: string | null;
  // A meal candidate that does not fit or is far, drawn pale; left out, not.
  faded?: boolean;
  // A listed answer's pick or candidate, a meal answer's menus or none: its label's number a round, as its list's (P04
  // ticket 90); left out, not.
  listed?: boolean;
  // The kind whose colour a pick or a candidate takes, its answer's (`kindTone`); left out, as its marks say.
  toneKind?: ToneKind;
  // A 관정 booking's pick: its label in the study colour (P01 ticket 10); left out, not.
  study?: boolean;
  // A meal candidate's title is a clock time, not walking minutes (P04 ticket 88); left out, not.
  clock?: boolean;
  // The number a pick or a candidate carries in its label when its dot is not drawn.
  number: number | null;
  // The sides its label may take in place of its group's; left out, its group's.
  sides?: LabelSide[];
  // A meal candidate's round's name while its minutes stand in a capsule beside it (P04 ticket 83): its number and place
  // ("후보 4 · 3식당"), the capsule taking the whole `name`, so that the whole is said once. Left out, `name`.
  roundName?: string;
  // Lines its label keeps clear of, as a meal Plan's legs; left out, none.
  clearOf?: readonly (readonly LatLng[])[];
  // Places one label may stand at: of the drafts with the same `either`, only the first whose label is placed is drawn.
  either?: string;
  // A label never left out, as the pick's; left out, not.
  always?: boolean;
  // A label that may stand over a Friend's face, which then gives way; left out, not.
  overFaces?: boolean;
}

// Words without the name they start with, which the mark says already.
export function restOf(name: string, words: string): string {
  const lead = `${name} · `;
  return words.startsWith(lead) ? words.slice(lead.length) : words;
}

// A shuttle stop: its name as the title, and the rest of its tag, such as the shuttle's time, as the line.
export function stopDraft({ place, tag }: MapScene['places'][number]): Draft {
  const { label, latitude, longitude } = place;
  return {
    id: `answer:stop:${place.placeId}`,
    name: tag ?? label,
    position: { latitude, longitude },
    planId: null,
    group: 'stop',
    symbol: { type: 'dot', role: 'stop', number: null },
    tone: 'stop',
    title: label,
    line: tag === null || tag === label ? null : restOf(label, tag),
    number: null,
  };
}

// The destination, whose side the camera keeps when not every point fits: the pick, or for a way, which has none, its
// next item.
export function destinationOf(marks: readonly { group: Group; position: LatLng }[]): LatLng | null {
  const destination = marks.find(({ group }) => group === 'pick') ?? marks.find(({ group }) => group === 'next');
  return destination?.position ?? null;
}

// A Quest already set, at its place apart from the candidates: grey, with no number, and no press. None without a point.
export function keptDrafts(kept: KeptQuest | null | undefined): Draft[] {
  const point = kept?.point ?? null;
  if (kept === null || kept === undefined || point === null) {
    return [];
  }
  const tag = keptTagOf(kept);
  return [
    {
      id: 'answer:kept',
      name: tag,
      position: { latitude: point.latitude, longitude: point.longitude },
      planId: null,
      group: 'kept',
      symbol: { type: 'dot', role: 'kept', number: null },
      tone: 'kept',
      title: tag,
      line: null,
      number: null,
    },
  ];
}

// The titles of the marks that open something at a press end with "›": every mark of a Lookup (`true`, P04 ticket 22),
// or a Plan's pick alone, whose press opens its flag's card (`'pick'`, ticket 14, boards 10 and 12).
// A pick or a candidate in the colour of its kind (`kindTone`), its dot and its label, as its answer's place or a step
// of its kind; left out, as its marks say. Any other mark keeps its own colour.
export function inKind(draft: Draft, toneKind: ToneKind | undefined): Draft {
  if (toneKind === undefined || (draft.group !== 'pick' && draft.group !== 'candidate')) {
    return draft;
  }
  const symbol = draft.symbol?.type === 'dot' ? { ...draft.symbol, kind: toneKind } : draft.symbol;
  return { ...draft, symbol, toneKind };
}

export function withOpenMarks(opens: boolean | 'pick', drafts: Draft[]): Draft[] {
  if (opens === false) {
    return drafts;
  }
  const marked: Draft[] = [];
  for (const draft of drafts) {
    const open = opens === true || draft.group === 'pick';
    marked.push(draft.title === null || !open ? draft : { ...draft, title: `${draft.title} ›` });
  }
  return marked;
}

// The words of a face's tag that the face does not show already: a face shows the everyday Avatar's letters, so the
// tag of a name they show whole leaves the name out, and is none when the name is all it says.
export function faceTitle(name: string, tag: string): string | null {
  if (initials(name) !== name) {
    return tag;
  }
  return tag === name ? null : restOf(name, tag);
}

// How many candidates stand at one point.
export function candidatesAt(here: readonly Draft[]): number {
  return here.filter(({ group }) => group === 'candidate').length;
}

const BADGES: Partial<Record<Standing['state'], FaceBadge>> = {
  invited: 'waiting',
  accepted: 'accepted',
  late: 'accepted',
};

type Face = Extract<AnswerSymbol, { type: 'face' }>;

export function faceOf(
  name: string,
  source: MapScene['people'][number]['source'],
  standing: Standing | undefined,
): Face {
  const badge = standing === undefined ? undefined : BADGES[standing.state];
  const face: Face = {
    type: 'face',
    name,
    dashed: source === 'timetable',
    ...(source === 'exact' ? { exact: true } : {}),
  };
  return badge === undefined ? face : { ...face, badge };
}

// A draft at the point of that index, its label without its side: a candidate carries its number in it, as the pick
// does when its dot is not drawn, so that a tag read alone says which candidate it is (the list of ticket 15 uses the
// same numbers). The pick's label is kept, the answer's main mark, and so is a held candidate's, whose tag is its own
// way to be pressed (`held`).
export function unplaced(
  draft: Draft,
  point: number,
  symbol: AnswerSymbol | null,
  held: boolean,
  meal = false,
): Unplaced {
  const { position, group, title, line, sub = null, note = null, action = null, faded = false, number } = draft;
  // A meal candidate without a round of its own carries its round in its minutes' capsule (P04 ticket 83).
  const tone = meal && group === 'candidate' && draft.tone === 'candidate' ? 'minutes' : draft.tone;
  const words =
    title === null
      ? null
      : {
          tone,
          title,
          line,
          ...(sub === null ? {} : { sub }),
          ...(note === null ? {} : { note }),
          ...(action === null ? {} : { action }),
          ...(faded ? { faded } : {}),
          ...(draft.listed === true ? { meal: true } : {}),
          ...(draft.toneKind === undefined ? {} : { kind: draft.toneKind }),
          ...(draft.study === true ? { study: true } : {}),
          ...(draft.clock === true ? { clock: true } : {}),
          // A number stands in the tag only where its mark's round is not drawn: a candidate's round carries its own
          // (the user's phone, 2026-11-30: "②" on the round and again in the tag).
          number: symbol === null ? number : null,
        };
  const { sides = SIDES[group], clearOf, either, always = false, overFaces = false } = draft;
  return {
    point,
    position,
    words,
    sides,
    kept: group === 'pick' || held || always,
    // A tag held at a point it shares gives way to the other labels (P04 ticket 51).
    ...(meal && held && group === 'candidate' ? { shrinks: true } : {}),
    // A meal pick's label keeps clear of the other rounds (P04 ticket 89).
    ...(meal && group === 'pick' ? { roundsFirst: true } : {}),
    ...(clearOf === undefined ? {} : { clearOf }),
    ...(either === undefined ? {} : { either }),
    ...(overFaces ? { overFaces } : {}),
  };
}

// A meal candidate's minutes beside its numbered round, as one capsule (P04 ticket 83): at the round's right, or at its
// left when the right has no room, never above or below it, and left out when neither side has room. Never kept, since
// the round says the candidate's number and takes its press.
export const CAPSULE_SIDES: LabelSide[] = ['right', 'left'];

export function unplacedMinutes(draft: Draft, point: number): Unplaced {
  const { position, title, faded = false, clock = false } = draft;
  const words =
    title === null
      ? null
      : {
          tone: 'minutes' as const,
          title,
          line: null,
          number: null,
          ...(faded ? { faded } : {}),
          ...(clock ? { clock } : {}),
        };
  return { point, position, words, sides: CAPSULE_SIDES };
}

export function eitherOrder(drafts: readonly Draft[], one: Draft, other: Draft): number {
  return one.either !== undefined && one.either === other.either ? drafts.indexOf(one) - drafts.indexOf(other) : 0;
}
