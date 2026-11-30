/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-21  Opus 5.5   prompted by fyoon46
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import type { ReplyStep } from '@/api/assistant-types';
import { color, kindTone, radius, space, text } from '@/design-system';
import { RoundGlyph } from '@/design-system/round-number';
import { stepTone } from '@/features/assistant/answer-tone';

const BADGE = 20;

// HH:MM of a time in Korea with its offset, as the server sends it.
const clock = (at: string): string => at.slice(11, 16);

// "17:30–19:00", "19:04", or nothing.
export function stepTime({ startAt, endAt }: Pick<ReplyStep, 'startAt' | 'endAt'>): string | null {
  if (startAt === null) {
    return null;
  }
  return endAt === null ? clock(startAt) : `${clock(startAt)}–${clock(endAt)}`;
}

// What a step's second line says: why it was not done, else where its card is.
function noteOf(step: ReplyStep): string | null {
  if (step.status === 'not-done') {
    return step.reason ?? '하지 못했어요';
  }
  return step.shows?.kind === 'card' ? '예약 카드는 아래에 있어요' : null;
}

// A step's number is in its colour (`stepTone`): its kind's when it was done, as its answer on the map, grey when not.
function StepRow({ step, order }: { step: ReplyStep; order: number }): ReactElement {
  const time = stepTime(step);
  const done = step.status === 'shown';
  const note = noteOf(step);
  const from = step.from === null ? '' : ` · ${step.from.label}에서`;
  return (
    <View style={styles.row} testID={`reply-step-${order}`}>
      <View style={[styles.badge, { backgroundColor: kindTone[stepTone(step)].ink }]}>
        <RoundGlyph height={BADGE} style={styles.badgeText}>
          {order}
        </RoundGlyph>
      </View>
      <View style={styles.words}>
        <Text style={[styles.title, done ? null : styles.titleNot]}>
          {time === null ? '' : `${time} `}
          {step.title}
          {from}
        </Text>
        {note === null ? null : <Text style={done ? styles.note : styles.reason}>{note}</Text>}
      </View>
    </View>
  );
}

// The requests of a message that asked for several (P03), numbered in time order above the reply: each with its time,
// what it is and where it sets out from, and, for one that could not be done, why. The plan itself and the booking card
// stay where the card draws them.
// On the map (P04 ticket 09) the flags and the bar say the steps, and only why a step was not done stays, as one line
// each.
export function ReplySteps({
  steps,
  onMap = false,
}: {
  steps: readonly ReplyStep[];
  onMap?: boolean;
}): ReactElement | null {
  if (steps.length < 2) {
    return null;
  }
  if (onMap) {
    const reasons = steps.flatMap((step) => (step.status === 'not-done' ? [noteOf(step) ?? ''] : []));
    return reasons.length === 0 ? null : (
      <View style={styles.list} testID="steps-not-done">
        {reasons.map((reason) => (
          <Text key={reason} style={styles.reason}>
            {reason}
          </Text>
        ))}
      </View>
    );
  }
  return (
    <View style={styles.list} testID="reply-steps">
      {steps.map((step, index) => (
        // The steps have no id, and their order is their meaning.
        // oxlint-disable-next-line react/no-array-index-key
        <StepRow key={index} order={index + 1} step={step} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: space[2], paddingBottom: space[2], borderBottomWidth: 1, borderBottomColor: color.border },
  row: { flexDirection: 'row', gap: space[2], alignItems: 'flex-start' },
  badge: {
    width: BADGE,
    height: BADGE,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  badgeText: { ...text.caption, color: color.onPrimary },
  words: { flex: 1 },
  title: { ...text.label, color: color.ink },
  titleNot: { color: color.inkMuted },
  note: { ...text.caption, color: color.inkMuted },
  reason: { ...text.caption, color: color.warning },
});
