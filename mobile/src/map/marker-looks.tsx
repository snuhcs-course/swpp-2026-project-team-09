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
 ******************************************************************************/

import type { ReactElement } from 'react';
import {
  ANSWER_SYMBOL_BOX,
  CAPSULE,
  type AnswerLabel,
  type AnswerSymbol,
  type IconName,
  type LabelSide,
  MapAnswerMark,
  MapDot,
  MapGroupDot,
  MapGroupPin,
  MapIconGroupPin,
  MapMarkBadge,
  MapPerson,
  MapPin,
  type MapPlaceKind,
  MapRestaurant,
  MapStudyCluster,
  MapTutorialStep,
  type PersonTone,
  type TutorialStepShape,
} from '@/design-system';
import { answerName } from './answer-look-name';
import type { Size } from './projection';

// How something on the map looks. One picture is made for each look and kept under the look's name, so two things
// that look the same share one, and the number of pictures is the number of names:
// - two for the User's own Avatar;
// - for each person, the two sizes in each tone the person was seen in, with and without a photo, with the green dot
//   of a Friend seen at the exact level or dimmed while the person's position was old, and each of them selected,
//   which only the one selected person ever asks for, or with the "+" of a Friend who can be added to the answer on
//   screen;
// - for each kind of place, the dot and the pin, the pin once for each count it shows, and each of them selected;
//   an official pin also with a Favorite Event's star; from the "names" level, a 행사's, a 파티's and a 퀘스트's pin
//   once for each place, with its short name in its tag;
// - for each set of kinds that stand together at one place, the dot and the pin, and each of them selected; the pin
//   also with the star or the red dot of an invitation among them;
// - the same places and sets with the red dot of a mark newly posted or faded (`fresh`, `faded`);
// - one for each shape, colour and number of a guide's places.
// - one for each set of the 새내기 가이드 list's items merged into a pill.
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

// A dot is the look from far away, a pin the look from close.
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
  // A person: a Friend in the status's colour, or a member of the User's Party in the tone `member`. The frames'
  // teardrop with the person's letters or photo in it. `small` is its look while the whole campus is in view.
  // `id` is the person's own, which names the look; `name` and `photo` are what is drawn. `stale` is dimmed: the
  // position is old. `addable` carries a "+": a press adds the Friend to the answer on screen. `exact` carries a green
  // dot: a Friend seen at the exact level. `faded` is faint: an answer is up that the person is not in.
  | {
      kind: 'person';
      id: string;
      tone: PersonTone;
      small?: boolean;
      selected?: boolean;
      stale?: boolean;
      faded?: boolean;
      addable?: boolean;
      exact?: boolean;
      name: string;
      photo: string | null;
    }
  // A place, of each kind the design system has. `count` is drawn on a pin, never on a dot; 0 or left out, none.
  // `muted` is translucent grey: a study building none of whose spaces the User may use. `starred` draws a pin's
  // icon as the filled star: a Favorite Event, or official events at one place of which one is. `label` is a 행사's,
  // a 파티's or a 퀘스트's short name in its tag. `fresh` and `faded` are an interest mark's (`InterestLook`). `asks`
  // carries a red "!": a received invitation, which waits for the User's answer (A04 ticket 22).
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
  // Study pins merged while the whole campus is in view, with how many they are.
  | { kind: 'study-cluster'; count: number; selected?: boolean }
  // The Place of restaurants with menus today, at every level of detail.
  | { kind: 'restaurant'; selected?: boolean }
  // Things of several kinds at one place: a pill of a part for each kind, in the order given, on a white tail (P06-96).
  // `starred` draws the official part's star on a pin: a Favorite Event is among them. `asks` carries the red dot of a
  // received invitation among them. No name: the pill has none at any level.
  | ({
      kind: 'group';
      kinds: readonly MapPlaceKind[];
      form: MarkerForm;
      selected?: boolean;
      starred?: boolean;
      asks?: boolean;
    } & InterestLook)
  // Items of the 새내기 가이드's list whose marks would overlap (P06 ticket 119): the group's pill, every part in `ink`
  // with an item's icon. `name` is what a screen reader says.
  | { kind: 'iconGroup'; icons: readonly IconName[]; ink: string; name: string }
  // A place of a tutorial quest's guide, in its category's colour `ink`, with its step's number.
  // `faded`: drawn pale, while the step shown has no place (P06 ticket 122).
  | { kind: 'tutorialStep'; shape: TutorialStepShape; ink: string; words?: string; faded?: boolean }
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
  if (look.kind === 'tutorialStep') {
    return `tutorialStep:${JSON.stringify([look.shape, look.ink, look.words ?? '', ...(look.faded === true ? ['faded'] : [])])}`;
  }
  if (look.kind === 'answer') {
    return answerName(look.symbol, look.label);
  }
  if (look.kind === 'iconGroup') {
    return `iconGroup:${JSON.stringify([look.icons, look.ink, look.name])}`;
  }
  const selected = look.selected === true && 'selected';
  if (look.kind === 'restaurant') {
    return parts('restaurant', selected);
  }
  if (look.kind === 'group') {
    return parts(
      'group',
      look.kinds.join('+'),
      look.form,
      look.starred === true && 'starred',
      look.asks === true && 'asks',
      selected,
      ...interestParts(look),
    );
  }
  if (look.kind === 'study-cluster') {
    return parts('study-cluster', String(look.count), selected);
  }
  if (look.kind === 'person') {
    const photo = look.photo !== null && 'photo';
    const exact = look.exact === true && 'exact';
    const stale = look.stale === true && 'stale';
    const faded = look.faded === true && 'faded';
    const addable = look.addable === true && 'addable';
    const size = look.small === true ? 'small' : 'full';
    return parts('person', size, look.tone, look.id, photo, exact, stale, faded, selected, addable);
  }
  return placeName(look, selected);
}

// The name of a single place's look.
function placeName(look: Extract<MarkerLook, { kind: MapPlaceKind }>, selected: string | false): string {
  const count = look.form === 'pin' && (look.count ?? 0) > 0 && String(look.count);
  return parts(
    look.kind,
    look.form,
    count,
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

// A mark's red dot and fade around a place's or a group's view, which grows to hold the dot: below too for a look that
// sits on its middle, so that its middle stays the box's.
function withInterest(look: Extract<MarkerLook, { form: MarkerForm }>, view: ReactElement): ReactElement {
  const asks = 'asks' in look && look.asks === true;
  if (look.fresh !== true && look.faded !== true && !asks) {
    return view;
  }
  return (
    <MapMarkBadge
      asks={asks}
      counted={'count' in look && look.form === 'pin' && (look.count ?? 0) > 0}
      faded={look.faded}
      form={standsOnTip(look) ? 'pin' : 'dot'}
      fresh={look.fresh}
      named={'label' in look && look.label !== undefined}
    >
      {view}
    </MapMarkBadge>
  );
}

export function hasPhoto(look: MarkerLook): boolean {
  return look.kind === 'person' && look.photo !== null;
}

// The pins with a tail stand on their tip, the bottom of their view: a person's marker, a restaurant's, the tutorial's
// place, a group's pill, and a 공부공간's and the shuttle's pin. Everything else sits on its middle: a round thing, and
// the tags of a 행사, a 파티 and a 퀘스트.
export function standsOnTip(look: MarkerLook): boolean {
  if (look.kind === 'person' || look.kind === 'restaurant' || look.kind === 'group' || look.kind === 'iconGroup') {
    return true;
  }
  return (look.kind === 'library' || look.kind === 'shuttle') && look.form === 'pin';
}

// The point of a look's box that stands on its position, as shares of the box's width and height: the tip, the
// middle, or for an answer's look the centre of its symbol box, and for a meal candidate's minutes the centre of the
// capsule's near end, where the candidate's round stands (P04 ticket 83). A box not laid out yet stands on its middle.
export function anchorShare(look: MarkerLook, { width, height }: Size): { x: number; y: number } {
  if (look.kind !== 'answer' || look.label === null) {
    return { x: 0.5, y: standsOnTip(look) ? 1 : 0.5 };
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
        addable={look.addable}
        exact={look.exact}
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
    return <MapRestaurant selected={look.selected} />;
  }
  if (look.kind === 'tutorialStep') {
    return <MapTutorialStep faded={look.faded} ink={look.ink} shape={look.shape} words={look.words} />;
  }
  if (look.kind === 'answer') {
    return <MapAnswerMark label={look.label} symbol={look.symbol} testID={testID} />;
  }
  if (look.kind === 'group') {
    return look.form === 'dot' ? (
      <MapGroupDot kinds={look.kinds} selected={look.selected} />
    ) : (
      <MapGroupPin kinds={look.kinds} selected={look.selected} starred={look.starred} />
    );
  }
  if (look.kind === 'iconGroup') {
    return <MapIconGroupPin icons={look.icons} ink={look.ink} name={look.name} />;
  }
  if (look.kind === 'study-cluster') {
    return <MapStudyCluster count={look.count} selected={look.selected} />;
  }
  return look.form === 'dot' ? <MapDot kind={look.kind} selected={look.selected} /> : <PlacePin look={look} />;
}

// A place's pin, whose icon is the filled star for a Favorite Event.
function PlacePin({ look }: { look: Extract<MarkerLook, { kind: MapPlaceKind }> }): ReactElement {
  const { count, kind, label, muted, selected, starred } = look;
  const star = starred === true;
  return (
    <MapPin
      count={count}
      filled={star}
      icon={star ? 'star' : undefined}
      kind={kind}
      label={label}
      muted={muted}
      selected={selected}
    />
  );
}

// The design system's view of a look, with an interest mark's "!" or fade around a place's or a group's.
export function LookView(props: LookViewProps): ReactElement {
  const { look } = props;
  return 'form' in look ? withInterest(look, <PlainLookView {...props} />) : <PlainLookView {...props} />;
}
