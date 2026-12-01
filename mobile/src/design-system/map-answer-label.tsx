/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement, ReactNode } from 'react';
import { type StyleProp, StyleSheet, type TextStyle, View, type ViewStyle } from 'react-native';
import { Text, useFontScale } from './scaled-text';
import { Icon } from './icon';
import type { AnswerLabel } from './map-answer';
import { BADGE, GAP, LABEL_MAX, markTone, pickTimeMax, RING, SUB_MAX } from './map-answer-box';
import { RoundNumber } from './round-number';
import { color, kindTone, mapMark, mapText, radius, shadow, space, text, type ToneKind } from './tokens';

const WAY_FLAGS = new Set<AnswerLabel['tone']>(['leave', 'late', 'shuttle']);
// The chips on the map, 24 high in Bold 12 (P06-131): a way's flags, a leg's minutes and the meeting's.
const CHIPS = new Set<AnswerLabel['tone']>([...WAY_FLAGS, 'leg', 'legOn', 'meeting']);
// The 공부공간 layer's book before a study answer's pick's name (P10 ticket 17).
const STUDY_BOOK = 14;
// A meal candidate's number badge: its coral rim (P04 ticket 90).
const MEAL_BADGE_RIM = 1.5;

// A label's line: gold under a pick's title (grey where it is `quiet`), purple under a stop's, and a candidate's kept whole beside its name.
function lineStyle(tone: AnswerLabel['tone'], note: string | null, quiet: boolean): StyleProp<TextStyle> {
  return [
    styles.line,
    tone === 'pick' && note === null && !quiet && styles.pickLine,
    tone === 'stop' && styles.stopLine,
    tone === 'candidate' && styles.candidateLine,
  ];
}

// What a press on a mark opens, said at its title's end (`withOpenMarks`, a 파티's or a scene's pick).
const OPENS = ' ›';

// Words on one line, cut with "…" past the label's width, and what a press opens after them, which keeps its width
// (the user's phone, 2026-11-30: "[Alpha] 알고리즘 스터디 (백준 루…" lost its "›" with the words). One rule for every
// label: a title that ends with "›" and a line with its `action` ("메뉴 ›").
function CutRow(props: {
  words: ReactNode;
  opens: string | null;
  style: StyleProp<TextStyle>;
  opensStyle?: StyleProp<TextStyle>;
}): ReactElement {
  const { words, opens, style, opensStyle } = props;
  if (opens === null) {
    return (
      <Text numberOfLines={1} style={style}>
        {words}
      </Text>
    );
  }
  return (
    <View style={styles.cutRow}>
      <Text numberOfLines={1} style={[style, styles.cut]}>
        {words}
      </Text>
      <Text style={[style, opensStyle, styles.kept]}>{` ${opens}`}</Text>
    </View>
  );
}

function titleStyle(tone: AnswerLabel['tone']): StyleProp<TextStyle> {
  return [
    tone === 'pick' ? styles.pickTitle : styles.title,
    tone === 'candidate' && styles.candidateTitle,
    tone === 'meeting' && styles.meetingTitle,
    tone === 'dropped' && styles.droppedTitle,
    tone === 'kept' && styles.keptTitle,
    WAY_FLAGS.has(tone) && styles.flagTitle,
    tone === 'late' && styles.lateTitle,
    tone === 'shuttle' && styles.shuttleTitle,
    LEG_TITLES[tone],
  ];
}

// A label's title and its line: a candidate's side by side, with its dishes under them (`sub`).
function LabelWords({
  tone,
  title,
  line,
  sub = null,
  note = null,
  action = null,
  quiet = false,
}: AnswerLabel): ReactElement {
  const candidate = tone === 'candidate';
  const opens = title.endsWith(OPENS);
  const titleWords = opens ? title.slice(0, -OPENS.length) : title;
  const head = (
    <>
      <CutRow
        opens={opens ? OPENS.trim() : null}
        style={titleStyle(tone)}
        words={
          <>
            {titleWords}
            {note === null ? null : <Text style={styles.note}>{` ${note}`}</Text>}
          </>
        }
      />
      {line === null ? null : (
        <CutRow opens={action} opensStyle={styles.action} style={lineStyle(tone, note, quiet)} words={line} />
      )}
    </>
  );
  if (!candidate) {
    return <View style={styles.words}>{head}</View>;
  }
  return (
    <View style={styles.words}>
      <View style={styles.inline}>{head}</View>
      {sub === null ? null : (
        <Text numberOfLines={1} style={styles.sub}>
          {sub}
        </Text>
      )}
    </View>
  );
}

// The kind whose colour a label's edge and badge take, as its mark's (`markTone`).
function labelTone({ kind, meal, study }: AnswerLabel): (typeof kindTone)[ToneKind] {
  return kindTone[markTone({ kind, meal, study })];
}

// A label's number before its title, when the mark's own dot is not drawn, in its kind's colour: solid for a pick, and
// a listed answer's candidate soft in a rim, as its round (P04 ticket 90).
function NumberBadge({ label, number }: { label: AnswerLabel; number: number }): ReactElement {
  const { tone, meal = false } = label;
  const { ink, soft } = labelTone(label);
  const round = meal && tone !== 'pick';
  return (
    <View
      style={[
        styles.badge,
        round ? [styles.roundBadge, { borderColor: ink, backgroundColor: soft }] : { backgroundColor: ink },
      ]}
    >
      <RoundNumber
        inside={round ? BADGE - 2 * MEAL_BADGE_RIM : BADGE}
        number={number}
        style={[styles.number, round && { color: ink }]}
      />
    </View>
  );
}

// The label of an answer's mark (`MapAnswerMark`): its words in a tag beside the symbol box.
export function MapAnswerLabel({ label, testID }: { label: AnswerLabel; testID?: string }): ReactElement {
  const { side, tone, line, number, shift, sub = null, note = null, meal = false, study = false } = label;
  const fontScale = useFontScale();
  // A study answer's place: the meal's make-up in the study colour (P10 ticket 17).
  const studyPlace = meal && study;
  // A pick's and a candidate's edge in their kind's colour (`kindTone`).
  const edge = tone === 'pick' || tone === 'candidate' ? { borderColor: labelTone(label).ink } : null;
  return (
    <View
      style={[
        styles.label,
        ((line !== null && tone !== 'candidate') || sub !== null) && styles.twoLines,
        tone === 'pick' && styles.pickLabel,
        tone === 'candidate' && styles.candidateLabel,
        tone === 'kept' && styles.keptLabel,
        (sub !== null || tone === 'pick') && styles.subLabel,
        tone === 'pick' && note !== null && { maxWidth: pickTimeMax(fontScale) },
        edge,
        CHIPS.has(tone) && styles.chip,
        tone === 'meeting' && styles.meetingLabel,
        tone === 'late' && styles.lateLabel,
        tone === 'shuttle' && styles.shuttleLabel,
        LEG_LABELS[tone],
        shift !== undefined && (side === 'left' ? { marginRight: shift } : { marginLeft: shift }),
      ]}
      testID={testID}
    >
      {number === null ? null : <NumberBadge label={label} number={number} />}
      {studyPlace && tone === 'pick' ? (
        <View testID={testID === undefined ? undefined : `${testID}:book`}>
          <Icon color={kindTone.study.ink} name={kindTone.study.icon} size={STUDY_BOOK} />
        </View>
      ) : null}
      <LabelWords {...label} />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
    width: BADGE,
    height: BADGE,
    borderRadius: radius.full,
  },
  label: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
    maxWidth: LABEL_MAX,
    paddingVertical: GAP,
    paddingHorizontal: space[2],
    borderRadius: radius.full,
    backgroundColor: color.surface,
    boxShadow: shadow.mapName,
  },
  twoLines: { paddingVertical: space[1], borderRadius: radius.md },
  pickLabel: { borderWidth: RING },
  // Another candidate (boards 20 and 21): its number, its name, and its time on one line, in a tag that reads as one
  // to press.
  candidateLabel: { borderWidth: 1.5 },
  inline: { flexDirection: 'row', alignItems: 'baseline', gap: space[1] },
  // A long name gives way and is cut; the time beside it keeps its width inside the tag, where it ran past the tag's
  // edge and showed cut there ("18:", the user's phone, 2026-11-30).
  candidateTitle: { flexShrink: 1, fontFamily: mapText.smallTitle.fontFamily },
  candidateLine: { flexShrink: 0 },
  // A Quest already set (P04 ticket 20): grey, apart from the candidates, with no number.
  keptLabel: { borderWidth: 1.5, borderColor: color.inkMuted },
  keptTitle: { fontFamily: mapText.smallTitle.fontFamily, color: color.inkMuted },
  sub: { ...mapText.rowLine, color: color.inkMuted },
  subLabel: { maxWidth: SUB_MAX },
  chip: { minHeight: mapMark.chip.height },
  meetingLabel: { backgroundColor: color.ink },
  lateLabel: { backgroundColor: color.dangerSoft },
  shuttleLabel: { backgroundColor: color.svcShuttleSoft },
  words: { flexShrink: 1 },
  cutRow: { flexDirection: 'row', alignItems: 'baseline', flexShrink: 1 },
  cut: { flexShrink: 1 },
  kept: { flexShrink: 0 },
  title: { ...mapText.rowLine, color: color.ink },
  pickTitle: { ...mapText.buttonTitle, color: color.ink },
  meetingTitle: { fontFamily: mapText.smallTitle.fontFamily, color: color.onPrimary },
  droppedTitle: { color: color.inkMuted },
  flagTitle: { fontFamily: mapText.smallTitle.fontFamily, color: color.ink },
  lateTitle: { color: color.danger },
  shuttleTitle: { color: color.svcShuttle },
  note: { color: color.quest },
  line: { ...mapText.rowLine, color: color.inkMuted },
  pickLine: { color: color.quest },
  stopLine: { color: color.svcShuttle },
  // A listed answer's candidate's name tag (P04 ticket 90): its number as the candidate's soft round.
  roundBadge: { borderWidth: MEAL_BADGE_RIM },
  number: { ...text.micro, fontFamily: mapText.smallTitle.fontFamily, letterSpacing: 0, color: color.onPrimary },
  action: { fontFamily: mapText.smallTitle.fontFamily, color: color.snuBlue },
  // A meal Plan's leg's minutes (P04 ticket 76), the whole leg's time: the way there dark with white words and the way
  // on pale with dark words, by the shuttle too. The shuttle's purple stays on its ride and its stops, so that a pill
  // does not read as the ride's minutes alone.
  legLabel: { paddingHorizontal: space[1], backgroundColor: color.snuBlue },
  legOnLabel: { paddingHorizontal: space[1], backgroundColor: color.blue100 },
  legTitle: { fontFamily: mapText.smallTitle.fontFamily, color: color.onPrimary },
  legOnTitle: { fontFamily: mapText.smallTitle.fontFamily, color: color.snuBlue },
});

const LEG_LABELS: Partial<Record<AnswerLabel['tone'], ViewStyle>> = {
  leg: styles.legLabel,
  legOn: styles.legOnLabel,
};

const LEG_TITLES: Partial<Record<AnswerLabel['tone'], TextStyle>> = {
  leg: styles.legTitle,
  legOn: styles.legOnTitle,
};
