/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-22  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { View } from 'react-native';
import {
  ANSWER_SYMBOL_BOX,
  CAPSULE,
  color,
  type AnswerLabel,
  type AnswerSymbol,
  type LabelSide,
  MapAnswerMark,
  MapFacePill,
  MapGroupPin,
  MapMark,
  mapMark,
  MapPerson,
  MapPin,
  type MapPlaceKind,
  MapRestaurant,
  MapStop,
  type PersonTone,
} from '@/design-system';
import { countWords } from '@/design-system/map-mark-badges';
import { answerName } from './answer-look-name';
import type { Size } from './projection';

// How something on the map looks. One picture is made for each look and kept under the look's name, so two things
// that look the same share one, and the number of pictures is the number of names:
// - two for the User's own Avatar;
// - for each person, the two sizes in each tone the person was seen in, with and without a photo, with the green dot
//   of a Friend seen at the exact level or dimmed while the person's position was old, and each of them selected,
//   which only the one selected person ever asks for, or with the "+" of a Friend who can be added to the answer on
//   screen;
// - for each kind of place, the dot and the pin, each once for each count it shows, and each of them selected; an
//   official one also with a Favorite Event's star; from the "names" level, a 행사's, a 파티's and a 퀘스트's pin once
//   for each place, with its short name in its tag;
// - for each set of kinds that stand together at one place, the dot and the pin, and each of them selected, also
//   with the star or the red dot of an invitation among them;
// - the shuttle stop's square, and selected;
// - the same places and sets with the red dot of a mark newly posted or faded (`fresh`, `faded`);
// No other look holds a name or a label: a person's name is the map's own text under the marker (`text` of
// `MapMarker`).
//
// A name holds nothing that changes from one answer of the server to the next: a person is named by their id and by
// whether they have a photo, never by the photo's address, which is new with every answer. So a person whose name or
// photo changes keeps the picture made first until the app starts again.
//
// What a release of unused pictures (ticket 07) has to cover, since no picture is released while the app runs: the
// looks of a person who is no longer on the map or no longer a Friend, a person's looks in the tones and at the
// levels they are no longer in, the selected looks once nothing is selected, a pin's looks for the counts it no
// longer shows, and a person's pictures when their name or their photo changed, which are then made again.

// A dot is the look with the whole campus in view, 24, and a pin the look from closer, 32: one rule for every mark,
// whatever its kind and whatever it carries (P06-169).
export type MarkerForm = 'dot' | 'pin';

// An interest mark's: `fresh` carries the red dot and a halo, something newly posted for the User; `faded` is drawn faint, shown for want
// of anything the User watches.
interface InterestLook {
  fresh?: boolean;
  faded?: boolean;
}

export type MarkerLook =
  // The User's own Avatar. `small` is its look while the whole campus is in view: three quarters of its size.
  | { kind: 'me'; small?: boolean }
  // A person: a Friend in the status's colour, or a member of the User's Party in the tone `member`. The face round
  // with the person's letters or photo in it (P06-143). `small` is its look while the whole campus is in view.
  // `id` is the person's own, which names the look; `name` and `photo` are what is drawn. `stale` is dimmed: the
  // position is old. `addable` carries a "+": a press adds the Friend to the answer on screen. `faded` is dimmed: an
  // answer is up that the person is not in.
  | {
      kind: 'person';
      id: string;
      tone: PersonTone;
      small?: boolean;
      selected?: boolean;
      stale?: boolean;
      faded?: boolean;
      addable?: boolean;
      name: string;
      photo: string | null;
    }
  // A place, of each kind the design system has. `count`, 0 or left out, none. `muted` is translucent grey: a study
  // building none of whose spaces the User may use. `starred` draws the mark's icon as the filled star: a Favorite Event, or official events at one place of which one is. `label` is a 행사's,
  // a 파티's or a 퀘스트's short name in its tag. `fresh` and `faded` are an interest mark's (`InterestLook`). `asks`
  // carries a red dot: a received invitation, which waits for the User's answer (A04 ticket 22).
  | ({
      kind: MapPlaceKind;
      form: MarkerForm;
      count?: number;
      selected?: boolean;
      muted?: boolean;
      starred?: boolean;
      asks?: boolean;
      label?: string;
    } & InterestLook)
  // The Place of restaurants with menus today; with `count`, several merged (P06-132).
  | ({ kind: 'restaurant'; form: MarkerForm; count?: number; selected?: boolean } & InterestLook)
  // A shuttle stop on the route: its square at every level.
  | { kind: 'stop'; selected?: boolean }
  // Friends at exactly one point, as at one building they share only (P06-176): a pill of their faces, three at most,
  // and "+N" for the rest; `small` with the whole campus in view, as a face is.
  | {
      kind: 'faces';
      faces: readonly { id: string; name: string; photo: string | null; tone: PersonTone; stale: boolean }[];
      more: number;
      small?: boolean;
      selected?: boolean;
    }
  // A building pressed that holds no mark (P06-129): the navy dot of 14 with the chosen halo.
  | { kind: 'pressed' }
  // The two ends of a drawn way (P06-189): an open round at its start, a filled one at its end, the mark's dot of 14.
  | { kind: 'route-start' }
  | { kind: 'route-end' }
  // Things of several kinds at one place: a pill of a part for each kind, in the order given, on its centre (P06-96, P06-129).
  // `starred` draws the official part's star: a Favorite Event is among them. `asks` carries the red dot of a
  // received invitation among them. No name: the pill has none at any level. `count` is how many things it holds.
  | ({
      kind: 'group';
      kinds: readonly MapPlaceKind[];
      form: MarkerForm;
      count?: number;
      selected?: boolean;
      starred?: boolean;
      asks?: boolean;
    } & InterestLook)
  // A mark of an answer: its symbol and its label, words included, in one picture.
  | { kind: 'answer'; symbol: AnswerSymbol | null; label: AnswerLabel | null };

function parts(...names: (string | false)[]): string {
  return names.filter((name) => name !== false).join(':');
}

// The look's name: the key its picture is kept under. Two looks that draw the same picture have the same name.
export function lookName(look: MarkerLook): string {
  if (look.kind === 'me') {
    return look.small === true ? 'me:small' : 'me';
  }
  if (look.kind === 'pressed' || look.kind === 'route-start' || look.kind === 'route-end') {
    return look.kind;
  }
  if (look.kind === 'answer') {
    return answerName(look.symbol, look.label);
  }
  const selected = look.selected === true && 'selected';
  if (look.kind === 'restaurant') {
    return parts('restaurant', look.form, counted(look.count), selected, ...interestParts(look));
  }
  if (look.kind === 'stop') {
    return parts('stop', selected);
  }
  if (look.kind === 'faces') {
    return parts(
      'faces',
      look.faces
        .map(({ id, tone, photo, stale }) => `${id}.${tone}${photo === null ? '' : '.photo'}${stale ? '.stale' : ''}`)
        .join('+'),
      look.more > 0 && `more${String(look.more)}`,
      look.small === true && 'small',
      look.selected === true && 'selected',
    );
  }
  if (look.kind === 'group') {
    return parts(
      'group',
      look.kinds.join('+'),
      look.form,
      counted(look.count),
      look.starred === true && 'starred',
      look.asks === true && 'asks',
      selected,
      ...interestParts(look),
    );
  }
  if (look.kind === 'person') {
    const photo = look.photo !== null && 'photo';
    const stale = look.stale === true && 'stale';
    const faded = look.faded === true && 'faded';
    const addable = look.addable === true && 'addable';
    const size = look.small === true ? 'small' : 'full';
    return parts('person', size, look.tone, look.id, photo, stale, faded, selected, addable);
  }
  return placeName(look, selected);
}

// A count as it is drawn, "9+" above 9, so that every count past it is one picture.
function counted(count: number | undefined): string | false {
  return (count ?? 0) > 0 && countWords(count ?? 0);
}

// The name of a single place's look.
function placeName(look: Extract<MarkerLook, { kind: MapPlaceKind }>, selected: string | false): string {
  return parts(
    look.kind,
    look.form,
    counted(look.count),
    look.muted === true && 'muted',
    look.starred === true && 'starred',
    look.asks === true && 'asks',
    selected,
    ...interestParts(look),
    labelPart(look.label),
  );
}

// A tag's words, last and quoted, since they may hold the separator of `parts`.
function labelPart(label: string | undefined): string | false {
  return label !== undefined && `label=${JSON.stringify(label)}`;
}

// Named only when set, so that every name without a mark stays as it was.
function interestParts({ fresh, faded }: InterestLook): (string | false)[] {
  return [fresh === true && 'fresh', faded === true && 'faded'];
}

// Whether a place's or a group's look carries the red dot: something newly posted for the User, or a received
// invitation waiting for the User's answer.
function dotOf(look: Extract<MarkerLook, { form: MarkerForm }>): boolean {
  return look.fresh === true || ('asks' in look && look.asks === true);
}

// A faded mark is dimmed as every dimmed mark is (P06-129).
function withInterest(look: Extract<MarkerLook, { form: MarkerForm }>, view: ReactElement): ReactElement {
  return look.faded === true ? <View style={{ alignSelf: 'flex-start', opacity: mapMark.dimmed }}>{view}</View> : view;
}

export function hasPhoto(look: MarkerLook): boolean {
  return look.kind === 'person' && look.photo !== null;
}

// The point of a look's box that stands on its position, as shares of the box's width and height: the middle, as
// every mark sits on its centre (P06-143), or for an answer's look the centre of its symbol box, and for a meal candidate's minutes the centre of the
// capsule's near end, where the candidate's round stands (P04 ticket 83). A box not laid out yet stands on its middle.
export function anchorShare(look: MarkerLook, { width, height }: Size): { x: number; y: number } {
  if (look.kind !== 'answer' || look.label === null) {
    return { x: 0.5, y: 0.5 };
  }
  if (width <= 0 || height <= 0) {
    return { x: 0.5, y: 0.5 };
  }
  if (look.label.tone === 'minutes' && look.label.number === null) {
    const near = CAPSULE / 2 / width;
    return { x: look.label.side === 'left' ? 1 - near : near, y: 0.5 };
  }
  const centre = ANSWER_SYMBOL_BOX / 2;
  const shares: Record<LabelSide, { x: number; y: number }> = {
    right: { x: centre / width, y: 0.5 },
    left: { x: 1 - centre / width, y: 0.5 },
    below: { x: 0.5, y: centre / height },
    above: { x: 0.5, y: 1 - centre / height },
  };
  return shares[look.label.side];
}

interface LookViewProps {
  look: MarkerLook;
  onPhotoSettled?: () => void;
  // Names the parts of a person's look and of an answer's.
  testID?: string;
}

// The design system's view of a look.
function PlainLookView({ look, onPhotoSettled, testID }: LookViewProps): ReactElement {
  if (look.kind === 'me') {
    return <MapPin kind="me" small={look.small} />;
  }
  if (look.kind === 'person') {
    return (
      <MapPerson
        badge={look.addable === true ? 'add' : undefined}
        name={look.name}
        onPhotoSettled={onPhotoSettled}
        selected={look.selected}
        small={look.small}
        source={look.photo === null ? undefined : { uri: look.photo }}
        faded={look.faded}
        stale={look.stale}
        testID={testID}
        tone={look.tone}
      />
    );
  }
  if (look.kind === 'restaurant') {
    return <MapRestaurant count={look.count} dot={dotOf(look)} far={look.form === 'dot'} selected={look.selected} />;
  }
  if (look.kind === 'stop') {
    return <MapStop selected={look.selected} />;
  }
  if (look.kind === 'pressed') {
    return <MapMark ink={color.snuBlue} size="dot" state="chosen" testID={testID} />;
  }
  if (look.kind === 'route-start' || look.kind === 'route-end') {
    return <MapMark ink={color.snuBlue} outline={look.kind === 'route-start'} size="dot" testID={testID} />;
  }
  if (look.kind === 'answer') {
    return <MapAnswerMark label={look.label} symbol={look.symbol} testID={testID} />;
  }
  if (look.kind === 'group') {
    return <GroupView look={look} />;
  }
  if (look.kind === 'faces') {
    return (
      <MapFacePill
        faces={look.faces.map(({ name, photo, tone, stale }) => ({ name, tone, stale, photo }))}
        more={look.more}
        selected={look.selected}
        small={look.small}
      />
    );
  }
  return <PlacePin look={look} />;
}

// A group's pill with its count (P06-132), far or near as every mark.
function GroupView({ look }: { look: Extract<MarkerLook, { kind: 'group' }> }): ReactElement {
  const { count, form, kinds, selected, starred } = look;
  return (
    <MapGroupPin
      count={count}
      dot={dotOf(look)}
      far={form === 'dot'}
      kinds={kinds}
      selected={selected}
      starred={starred}
    />
  );
}

// A place's mark, far or near, whose icon is the filled star for a Favorite Event.
function PlacePin({ look }: { look: Extract<MarkerLook, { kind: MapPlaceKind }> }): ReactElement {
  const { count, form, kind, label, muted, selected, starred } = look;
  const star = starred === true;
  return (
    <MapPin
      count={count}
      dot={dotOf(look)}
      far={form === 'dot'}
      filled={star}
      icon={star ? 'star' : undefined}
      kind={kind}
      label={label}
      muted={muted}
      selected={selected}
    />
  );
}

// The design system's view of a look, a place's or a group's faded when an interest mark fades it.
export function LookView(props: LookViewProps): ReactElement {
  const { look } = props;
  return 'form' in look ? withInterest(look, <PlainLookView {...props} />) : <PlainLookView {...props} />;
}
