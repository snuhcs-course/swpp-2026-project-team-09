/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { color, font, Icon, space, StepRound, type StepStand } from '@/design-system';
import { type PointOnMap, pointOnMap } from '@/features/places/point-on-map';
import { eventNoteOf, SET_THE_TIME } from '@/features/quests/event-step';
import { ownTitle, type PlanStepView, stepLine } from '@/features/quests/room-adapter';
import { PlaceWords } from '../place-map/place-on-map-sheet';

// One row of a Quest's `일정`, the one part every list of steps draws (P06 ticket 180): the room, 파티 만들기 and the
// 모집글. Its look may be swapped here alone.

function standOf({ next, over }: PlanStepView): StepStand {
  if (over) {
    return 'over';
  }
  return next ? 'now' : 'ahead';
}

export interface StepRowProps {
  step: PlanStepView;
  number: number;
  questTitle: string;
  // Set when the row takes a press: the step's sheet, or the event's detail for the step that follows it.
  onPress: (() => void) | null;
  // A place picked on the map opens it on a small map (P06 ticket 27); null leaves it plain words. The event's step,
  // whose press opens the event with its place, keeps its place as words: one row, one chevron (the user's phone,
  // 2026-12-02).
  onPlace: ((point: PointOnMap) => void) | null;
  // The grey words of a step not set yet, "시간과 장소를 정해 주세요", in place of its line.
  hint?: string;
  // The press sets the event's step's time (P06 ticket 214), which is underlined.
  editsTime?: boolean;
}

// The event's step's line (P06 ticket 214): its time, "시간을 정해 주세요" in the required red while its event gives only
// the day, underlined where the press sets it, then its place, in the event's blue.
function EventLine({ step, editsTime }: Pick<StepRowProps, 'step' | 'editsTime'>): ReactElement {
  const { needsTime } = eventNoteOf(step.subQuest);
  const [time = '', ...place] = stepLine(needsTime ? { ...step, time: SET_THE_TIME } : step).split(' · ');
  return (
    <Text style={[styles.line, styles.link]}>
      <Text style={[needsTime && styles.need, editsTime === true && styles.underline]}>{time}</Text>
      {` · ${place.join(' · ')}`}
    </Text>
  );
}

// The step's grey line, its place pressable when it was picked on the map; the event's step in the event's blue.
function StepLine({ step, onPlace, editsTime }: Pick<StepRowProps, 'step' | 'onPlace' | 'editsTime'>): ReactElement {
  const { subQuest, time, place } = step;
  const event = subQuest.attending;
  const point = place === '' ? null : pointOnMap(subQuest.place);
  if (point === null || onPlace === null) {
    return event ? <EventLine editsTime={editsTime} step={step} /> : <Text style={styles.line}>{stepLine(step)}</Text>;
  }
  return (
    <PlaceWords onOpen={onPlace} point={point}>
      {(link) => <Text style={[styles.line, (link || event) && styles.link]}>{stepLine({ time, place })}</Text>}
    </PlaceWords>
  );
}

// A numbered row: the step's name, then one grey line "17:00–18:30 · 제2공학관". A name that only repeats the Quest's
// title is left out, and the line takes its place. The round's look says whether it is next or behind.
export function StepRow({ step, number, onPress, onPlace, hint, editsTime }: StepRowProps): ReactElement {
  const name = ownTitle(step);
  const event = step.subQuest.attending;
  const words = (
    <>
      <StepRound number={number} stand={standOf(step)} />
      <View style={[styles.words, step.over && styles.over]}>
        {hint === undefined ? (
          <>
            {name === null ? null : <Text style={styles.name}>{name}</Text>}
            <StepLine editsTime={editsTime} onPlace={event && onPress !== null ? null : onPlace} step={step} />
          </>
        ) : (
          <Text style={styles.hint}>{hint}</Text>
        )}
        {event ? <Text style={styles.caption}>{eventNoteOf(step.subQuest).note}</Text> : null}
      </View>
    </>
  );
  if (onPress === null) {
    return (
      <View style={styles.step} testID="plan-step">
        {words}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityHint={editsTime === true ? '시간 바꾸기' : event ? '행사 자세히 보기' : '일정 수정'}
      accessibilityLabel={`${String(number)} ${hint ?? name ?? ''} ${hint === undefined ? stepLine(step) : ''}`
        .replaceAll(/\s+/gu, ' ')
        .trim()}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.step, pressed && styles.pressed]}
      testID="plan-step"
    >
      {words}
      <Icon color={color.inkSubtle} name="chevronRight" size={16} />
    </Pressable>
  );
}

// The small line over the steps of a later day, kept for a Quest made over several days.
export function DayLine({ words }: { words: string }): ReactElement {
  return (
    <Text style={styles.day} testID="plan-day">
      {words}
    </Text>
  );
}

const styles = StyleSheet.create({
  step: { flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: 56, paddingVertical: space[2] },
  pressed: { opacity: 0.6 },
  over: { opacity: 0.55 },
  words: { flex: 1, gap: 2 },
  name: { fontFamily: font.semiBold, fontSize: 15, lineHeight: 22, color: color.ink },
  hint: { fontFamily: font.regular, fontSize: 15, lineHeight: 22, color: color.inkSubtle },
  line: { fontFamily: font.regular, fontSize: 13, lineHeight: 18, color: color.inkMuted },
  // A place picked on the map, which opens it, and the event's step, in the 행사 line's blue (P06 ticket 27).
  link: { color: color.blue600 },
  underline: { textDecorationLine: 'underline' },
  need: { fontFamily: font.semiBold, color: color.danger },
  caption: { fontFamily: font.regular, fontSize: 12, lineHeight: 16, color: color.inkFaint },
  day: { paddingTop: space[2], fontFamily: font.semiBold, fontSize: 12, lineHeight: 16, color: color.inkMuted },
});
