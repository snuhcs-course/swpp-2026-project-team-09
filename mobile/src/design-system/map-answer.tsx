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
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { Text } from './scaled-text';
import type { IconName } from './icon';
import { MapPin } from './map-pin';
import { ANSWER_SYMBOL_BOX, CAPSULE, CAPSULE_EDGE, GAP, markTone, RING } from './map-answer-box';
import { FaceSymbol, type FaceBadge } from './map-answer-face';
import { MapAnswerLabel } from './map-answer-label';
import { MapMark } from './map-mark';
import { color, kindTone, mapMark, mapText, radius, shadow, space, type ToneKind } from './tokens';

export { ANSWER_SYMBOL_BOX, answerLabelBox, CAPSULE, MEAL_NUMBER } from './map-answer-box';

export type AnswerSymbol =
  | { type: 'me' }
  // `dashed`: the position comes from the Timetable. `badge`: a "?" (`waiting`) or a "✓" (`accepted`) at the face's
  // upper right; the caller says what it means.
  | { type: 'face'; name: string; dashed: boolean; badge?: FaceBadge }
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

export type { FaceBadge } from './map-answer-face';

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
  // A pick's line in the muted grey, not the time's gold: a line that is not the pick's own time, as a guide's place's
  // hours or building (P06 ticket 145). Left out, not.
  quiet?: boolean;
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

// A candidate not chosen (P04 ticket 85, P06-131): the map mark's pale round of 24, a soft ground in a rim and a number
// in its kind's colour, for every kind of answer.
function CandidateRound({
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
    <MapMark
      ink={ink}
      number={number ?? undefined}
      part="dot"
      size="small"
      soft={soft}
      state="candidate"
      testID={testID}
    />
  );
}

// The ground of a small dot, by its role.
const SMALL_INK: Record<'dropped' | 'stop' | 'kept', string> = {
  dropped: kindTone.dropped.soft,
  stop: color.svcShuttle,
  kept: color.inkMuted,
};

// A numbered or small mark of an answer (P06-131), on the map mark: the chosen place filled at 32 with the halo, holding
// its number, a 관정 booking's study book or a step's kind's icon; a candidate pale at 24; a dropped place, a shuttle
// stop or a Quest already set a dot of 14; the next Class's square of 18.
function Dot(symbol: DotSymbol & { testID?: string }): ReactElement {
  const { role, number, meal = false, study = false, icon, testID } = symbol;
  const kind = markTone(symbol);
  if (role === 'candidate') {
    return <CandidateRound kind={kind} number={number} testID={testID} />;
  }
  if (role === 'next') {
    return <View style={styles.next} testID={partOf(testID, 'dot')} />;
  }
  if (role !== 'pick') {
    return <MapMark ink={SMALL_INK[role]} part="dot" size="dot" testID={testID} />;
  }
  // A 관정 booking's pick holds the study layer's book, as a step's round holds its kind's icon.
  const glyph = icon ?? (study && !meal ? 'bookOpen' : undefined);
  return (
    <MapMark
      glyph={glyph}
      glyphPart={glyph === 'bookOpen' ? 'book' : 'icon'}
      ink={kindTone[kind].ink}
      number={glyph === undefined ? (number ?? undefined) : undefined}
      part="dot"
      size="normal"
      state="chosen"
      testID={testID}
    />
  );
}

// Not named `Symbol`: that would hide the global the React Compiler's output calls, and the mark would not render.
function MarkSymbol({ symbol, testID }: { symbol: AnswerSymbol; testID?: string }): ReactElement {
  if (symbol.type === 'me') {
    return <MapPin kind="me" />;
  }
  if (symbol.type === 'face') {
    return <FaceSymbol {...symbol} testID={testID} />;
  }
  return <Dot {...symbol} testID={testID} />;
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
      <CandidateRound kind={markTone({ kind, meal: true, study })} number={number} testID={testID} />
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

// A mark of an answer on the map, as one picture: a symbol box of 32 by 32, which may be empty, and a label at one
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
        {symbol === null ? null : (
          // In the box's middle: the map mark keeps to its start, which would beat the box's centring.
          <View style={styles.held}>
            <MarkSymbol symbol={symbol} testID={testID} />
          </View>
        )}
      </View>
      {label === null ? null : <SideLabel label={label} testID={partOf(testID, 'label')} />}
    </View>
  );
}

const NEXT_SQUARE = 18;

const styles = StyleSheet.create({
  mark: { alignSelf: 'flex-start', alignItems: 'center', gap: GAP },
  faded: { opacity: mapMark.dimmed },
  box: { alignItems: 'center', justifyContent: 'center', width: ANSWER_SYMBOL_BOX, height: ANSWER_SYMBOL_BOX },
  held: { alignSelf: 'center' },
  next: {
    width: NEXT_SQUARE,
    height: NEXT_SQUARE,
    borderRadius: radius.sm,
    borderWidth: RING,
    borderColor: color.surface,
    backgroundColor: color.snuBlue,
    boxShadow: shadow.dot,
  },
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
  // The near end: the round fills it, over the capsule's edge, and the gap before the words.
  roundRoom: { width: CAPSULE - CAPSULE_EDGE + space[1], marginVertical: -CAPSULE_EDGE },
  roomRight: { alignItems: 'flex-start', marginLeft: -CAPSULE_EDGE },
  roomLeft: { alignItems: 'flex-end', marginRight: -CAPSULE_EDGE },
  minutes: { ...mapText.smallTitle, color: color.ink },
  clock: { color: color.quest },
});
