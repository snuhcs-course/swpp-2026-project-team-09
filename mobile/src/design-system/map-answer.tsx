/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-14  Fable 5.2  prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-21  Opus 5.5   prompted by fyoon46
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { Text } from './scaled-text';
import { initials } from './avatar';
import { Icon, type IconName } from './icon';
import { MapPin } from './map-pin';
import {
  ANSWER_SYMBOL_BOX,
  CANDIDATE_ROUND,
  CAPSULE,
  CAPSULE_EDGE,
  GAP,
  markTone,
  MEAL_NUMBER,
  RING,
} from './map-answer-box';
import { MapAnswerLabel } from './map-answer-label';
import { RoundNumber } from './round-number';
import { color, kindTone, mapText, radius, shadow, space, text, type ToneKind } from './tokens';

export { ANSWER_SYMBOL_BOX, answerLabelBox, CAPSULE, MEAL_NUMBER } from './map-answer-box';

export type AnswerSymbol =
  | { type: 'me' }
  // `dashed`: the position comes from the Timetable. `exact`: a green dot at the face's lower right, the position
  // measured at the exact level. `badge`: a "?" (`waiting`) or a "✓" (`accepted`) at the face's upper right; the
  // caller says what it means.
  | { type: 'face'; name: string; dashed: boolean; badge?: FaceBadge; exact?: boolean }
  // `faded`: drawn pale. `meal`: a listed answer's place (P04 ticket 85): the pick solid with a white number, a
  // candidate soft with a rim and number in its kind's colour; left out, a candidate a small dot. `kind`: the kind
  // whose colour the pick and a candidate take (`kindTone`); left out, a study answer's with `study`, a meal's with
  // `meal`, else the app's navy.
  | {
      type: 'dot';
      role: 'pick' | 'candidate' | 'dropped' | 'next' | 'stop' | 'kept';
      number: number | null;
      faded?: boolean;
      meal?: boolean;
      kind?: ToneKind;
      // A 관정 booking's pick (P01 ticket 10): the round in the study colour with the study layer's book inside. With
      // `meal`, a study answer's place: the meal's round in the study colour, its number in place of the book.
      study?: boolean;
      // The icon a pick's round holds in place of a number: a step of several requests by its kind's (`kindTone`), as
      // a 관정 booking's round holds its book (P03 ticket 26). Left out, none.
      icon?: IconName;
    };

export type FaceBadge = 'waiting' | 'accepted';

export type LabelSide = 'above' | 'below' | 'left' | 'right';

// A way's flags.
type WayTone = 'leave' | 'late' | 'shuttle';

// A leg's minutes: the way there's or the way on's, whatever the mode.
export type LegTone = 'leg' | 'legOn';

export interface AnswerLabel {
  side: LabelSide;
  // `stop` is a shuttle stop's; `kept` a Quest already set's.
  // `leg` is a meal Plan's way there's minutes and `legOn` its way on's, by the shuttle too (P04 ticket 76).
  // `minutes` is a meal candidate's minutes, a capsule whose near end lies under its numbered round (P04 ticket 83).
  tone:
    'pick' | 'candidate' | 'dropped' | 'next' | 'person' | 'meeting' | 'stop' | 'kept' | 'minutes' | LegTone | WayTone;
  title: string;
  // A second line, under the title; a candidate's stands beside its title (its arrival time).
  line: string | null;
  // A candidate's line under its title and time: its dishes and price. Left out, none.
  sub?: string | null;
  // Words after the title in the pick's colour, as a meal pick's time ("11:00"), which marks a meal pick's label.
  // Left out, none.
  note?: string | null;
  // Words after the line that say what a press opens ("메뉴 ›"), in the link's colour. Left out, none.
  action?: string | null;
  // Drawn pale, as a candidate that does not fit or is far. Left out, not.
  faded?: boolean;
  // A meal answer's pick or candidate, menus or none: its edge and number badge in coral (P04 ticket 90). Left out, its
  // tone's own colours.
  meal?: boolean;
  // A 관정 booking's pick (P01 ticket 10): its edge in the study colour. With `meal`, a study answer's place (P10 ticket
  // 17): the meal's make-up in the study colour, the 공부공간 book before a pick's name. Left out, its tone's own colours.
  study?: boolean;
  // The kind whose colour a pick's or a candidate's edge and badge take (`kindTone`); left out, as a dot's `kind`.
  kind?: ToneKind;
  // A meal candidate's capsule says a clock time ("17:00"), drawn in gold as every clock time; left out, the walking
  // minutes in ink (P04 ticket 88).
  clock?: boolean;
  // A number badge before the title, when the mark's own dot is not drawn.
  number: number | null;
  // How much further than the gap a label at the left or the right stands from the symbol box, in points, so that it
  // shares an edge with the labels of neighbouring marks. Left out, none.
  shift?: number;
}

const DIRECTION: Record<LabelSide, ViewStyle['flexDirection']> = {
  right: 'row',
  left: 'row-reverse',
  below: 'column',
  above: 'column-reverse',
};

function partOf(testID: string | undefined, part: string): string | undefined {
  return testID === undefined ? undefined : `${testID}:${part}`;
}

type DotSymbol = Extract<AnswerSymbol, { type: 'dot' }>;

// A listed answer's other candidate (P04 ticket 85): a soft ground in a rim, and a number, in its kind's colour. The
// rim is its outside edge, with no white ring or shadow around it: the round and its number take that room (P04 ticket
// 91).
function MealCandidate({
  number,
  kind,
  testID,
}: {
  number: number | null;
  kind: ToneKind;
  testID?: string;
}): ReactElement {
  const { ink, soft } = kindTone[kind];
  return (
    <View style={[styles.mealCandidate, { borderColor: ink, backgroundColor: soft }]} testID={testID}>
      {number === null ? null : (
        <RoundNumber inside={MEAL_INSIDE} number={number} style={[styles.mealNumber, { color: ink }]} />
      )}
    </View>
  );
}

// The size of a dot that may hold a number, by its role.
const PICK_DOT = 30;
const DOT_SIZES: Partial<Record<DotSymbol['role'], number>> = { pick: PICK_DOT, candidate: CANDIDATE_ROUND };
// The inside of a meal candidate's coral round: its size less its coral rim.
const MEAL_RIM = 1.5;
const MEAL_INSIDE = CANDIDATE_ROUND - 2 * MEAL_RIM;

// The icon inside a pick's round: the study layer's book of a 관정 booking, as the layer's own marks draw it, or a
// step's kind's icon.
const STUDY_BOOK = 16;

function Dot(symbol: DotSymbol & { testID?: string }): ReactElement {
  const { role, number, meal = false, study = false, icon, testID } = symbol;
  const kind = markTone(symbol);
  if (meal && role === 'candidate') {
    return <MealCandidate kind={kind} number={number} testID={testID} />;
  }
  const inside = (DOT_SIZES[role] ?? CANDIDATE_ROUND) - 2 * RING;
  const studyPick = study && role === 'pick';
  // A 관정 booking's pick holds the study layer's book, as a step's round holds its kind's icon.
  const glyph = icon ?? (studyPick && !meal ? 'bookOpen' : undefined);
  const ground = role === 'pick' || role === 'candidate' ? { backgroundColor: kindTone[kind].ink } : null;
  return (
    <View style={[styles.dot, styles[role], ground]} testID={testID}>
      {glyph === undefined ? null : (
        // Its test id beside its round's: "m:dot" → "m:book" for the study layer's book, "m:icon" for another.
        <View testID={testID?.replace(/:dot$/u, glyph === 'bookOpen' ? ':book' : ':icon')}>
          <Icon color={color.onPrimary} name={glyph} size={STUDY_BOOK} />
        </View>
      )}
      {number === null ? null : (
        <RoundNumber inside={inside} number={number} style={role === 'pick' ? styles.pickNumber : styles.number} />
      )}
    </View>
  );
}

// Not named `Symbol`: that would hide the global the React Compiler's output calls, and the mark would not render.
function MarkSymbol({ symbol, testID }: { symbol: AnswerSymbol; testID?: string }): ReactElement {
  if (symbol.type === 'me') {
    return <MapPin kind="me" />;
  }
  if (symbol.type === 'face') {
    return (
      <>
        <View
          style={[styles.face, { borderStyle: symbol.dashed ? 'dashed' : 'solid' }]}
          testID={partOf(testID, 'face')}
        >
          <Text style={styles.letters}>{initials(symbol.name)}</Text>
        </View>
        {symbol.exact === true ? <View style={styles.exact} testID={partOf(testID, 'exact')} /> : null}
        {symbol.badge === undefined ? null : (
          <View style={[styles.faceBadge, styles[symbol.badge]]} testID={partOf(testID, 'badge')}>
            <Text style={styles.number}>{symbol.badge === 'waiting' ? '?' : '✓'}</Text>
          </View>
        )}
      </>
    );
  }
  return <Dot {...symbol} testID={partOf(testID, 'dot')} />;
}

// A meal candidate's minutes (P04 ticket 83): a white capsule whose near end is room for the candidate's numbered round.
// Beside its own round (`number` null) it is a picture of its own under the round, so that the two read as one capsule
// and the round's picture is the one made ahead; it runs to its side of the round. A candidate without a round of its
// own, at a spot another mark holds, carries its round inside, beside the spot, or the round alone when its minutes
// give way (no `title`).
function MinutesCapsule({ label, testID }: { label: AnswerLabel; testID?: string }): ReactElement {
  const { number, side, title, faded = false, clock = false, study, kind } = label;
  const round =
    number === null ? null : (
      <MealCandidate kind={markTone({ kind, meal: true, study })} number={number} testID={partOf(testID, 'dot')} />
    );
  if (round !== null && title === '') {
    return <View testID={testID}>{round}</View>;
  }
  const left = side === 'left';
  return (
    <View
      style={[styles.capsule, left ? styles.capsuleLeft : styles.capsuleRight, faded && styles.faded]}
      testID={testID}
    >
      <View style={[styles.roundRoom, left ? styles.roomLeft : styles.roomRight]}>{round}</View>
      <Text numberOfLines={1} style={[styles.minutes, clock && styles.clock]} testID={partOf(testID, 'minutes')}>
        {title}
      </Text>
    </View>
  );
}

// A label at a side of the symbol box: a meal candidate's capsule holding its round, or any other label.
function SideLabel({ label, testID }: { label: AnswerLabel; testID?: string }): ReactElement {
  return label.tone === 'minutes' ? (
    <MinutesCapsule label={label} testID={testID} />
  ) : (
    <MapAnswerLabel label={label} testID={testID} />
  );
}

// A mark of an answer on the map, as one picture: a symbol box of 36 by 36, which may be empty, and a label at one
// side of it. Its anchor is the centre of the symbol box, so that a label never covers its own point. A meal
// candidate's minutes are a capsule alone (`MinutesCapsule`).
export function MapAnswerMark({
  symbol,
  label,
  testID,
}: {
  symbol: AnswerSymbol | null;
  label: AnswerLabel | null;
  testID?: string;
}): ReactElement {
  if (symbol === null && label?.tone === 'minutes' && label.number === null) {
    return <MinutesCapsule label={label} testID={testID} />;
  }
  return (
    <View
      style={[
        styles.mark,
        { flexDirection: DIRECTION[label?.side ?? 'right'] },
        (label?.faded === true || (symbol?.type === 'dot' && symbol.faded === true)) && styles.faded,
      ]}
      testID={testID}
    >
      <View style={styles.box} testID={partOf(testID, 'symbol')}>
        {symbol === null ? null : <MarkSymbol symbol={symbol} testID={testID} />}
      </View>
      {label === null ? null : <SideLabel label={label} testID={partOf(testID, 'label')} />}
    </View>
  );
}

const CANDIDATE_DOT = CANDIDATE_ROUND;
const SMALL_DOT = 14;
const NEXT_SQUARE = 18;
const FACE_BADGE = 14;
const EXACT_DOT = 11;

const styles = StyleSheet.create({
  mark: { alignSelf: 'flex-start', alignItems: 'center', gap: GAP },
  faded: { opacity: 0.45 },
  box: { alignItems: 'center', justifyContent: 'center', width: ANSWER_SYMBOL_BOX, height: ANSWER_SYMBOL_BOX },
  face: {
    alignItems: 'center',
    justifyContent: 'center',
    width: ANSWER_SYMBOL_BOX,
    height: ANSWER_SYMBOL_BOX,
    borderRadius: radius.full,
    borderWidth: RING,
    borderColor: color.friend,
    backgroundColor: color.friendSoft,
    boxShadow: shadow.dot,
  },
  letters: { ...mapText.smallTitle, color: color.ink },
  dot: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: RING,
    borderColor: color.surface,
    boxShadow: shadow.dot,
  },
  pick: { width: PICK_DOT, height: PICK_DOT },
  candidate: { width: CANDIDATE_DOT, height: CANDIDATE_DOT },
  dropped: { width: SMALL_DOT, height: SMALL_DOT, backgroundColor: kindTone.dropped.soft },
  next: { width: NEXT_SQUARE, height: NEXT_SQUARE, borderRadius: radius.sm, backgroundColor: color.snuBlue },
  stop: { width: SMALL_DOT, height: SMALL_DOT, backgroundColor: color.svcShuttle },
  kept: { width: SMALL_DOT, height: SMALL_DOT, backgroundColor: color.inkMuted },
  faceBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    width: FACE_BADGE,
    height: FACE_BADGE,
    borderRadius: radius.full,
  },
  exact: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: EXACT_DOT,
    height: EXACT_DOT,
    borderRadius: radius.full,
    borderWidth: RING,
    borderColor: color.surface,
    backgroundColor: color.live,
  },
  waiting: { backgroundColor: color.inkMuted },
  accepted: { backgroundColor: color.friend },
  pickNumber: { ...mapText.smallTitle, color: color.onPrimary },
  mealCandidate: {
    alignItems: 'center',
    justifyContent: 'center',
    width: CANDIDATE_ROUND,
    height: CANDIDATE_ROUND,
    borderRadius: radius.full,
    borderWidth: MEAL_RIM,
  },
  mealNumber: { fontFamily: mapText.smallTitle.fontFamily, fontSize: MEAL_NUMBER },
  capsule: {
    alignSelf: 'flex-start',
    alignItems: 'center',
    minHeight: CAPSULE,
    borderRadius: radius.full,
    borderWidth: CAPSULE_EDGE,
    borderColor: color.border,
    backgroundColor: color.surface,
    boxShadow: shadow.mapName,
  },
  capsuleRight: { flexDirection: 'row', paddingRight: space[2] },
  capsuleLeft: { flexDirection: 'row-reverse', paddingLeft: space[2] },
  // The near end, under the round or holding it, and the gap before the words.
  roundRoom: { width: CAPSULE - CAPSULE_EDGE + space[1] },
  roomRight: { alignItems: 'flex-start', paddingLeft: (CAPSULE - CANDIDATE_DOT) / 2 - CAPSULE_EDGE },
  roomLeft: { alignItems: 'flex-end', paddingRight: (CAPSULE - CANDIDATE_DOT) / 2 - CAPSULE_EDGE },
  minutes: { ...mapText.smallTitle, color: color.ink },
  clock: { color: color.quest },
  number: { ...text.micro, fontFamily: mapText.smallTitle.fontFamily, letterSpacing: 0, color: color.onPrimary },
});
