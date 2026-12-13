/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by TaeHyun79
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { dismissKeyboard } from '@/hooks/use-keyboard-height';
import { Text } from '@/design-system/scaled-text';
import { now } from '@/clock';
import { color, font, Icon, type IconName } from '@/design-system';
import type { FormEvent } from '@/features/party/making';
import { questDayWords } from '@/features/quests/plan-days';
import { withoutDay } from '@/features/party/quest-day';
import { DaySheet } from '../../day-sheet';
import type { FormState } from './use-form-state';

// The form's two rows above its `일정` (P06 ticket 180): `관련 행사` and `날짜`, each once for the Quest, as a Quest is for
// one event and on one day. A row is the 파티 설정 rows' shape: the icon, the name, and the value with "›".

interface RowProps {
  icon: IconName;
  label: string;
  // The value, or null for the grey 고르기.
  words: string | null;
  // Null when the row takes no press: the value is kept, as the edited Quest's event or an event's day.
  onPress: (() => void) | null;
  testID: string;
}

function Row({ icon, label, words, onPress, testID }: RowProps): ReactElement {
  const shown = words ?? '고르기';
  const body = (
    <>
      <Icon color={color.ink} name={icon} size={ICON} />
      <Text style={styles.label}>{label}</Text>
      <Text numberOfLines={1} style={[styles.value, words === null && styles.unset]}>
        {shown}
      </Text>
      {onPress === null ? null : <Icon color={color.inkSubtle} name="chevronRight" size={16} />}
    </>
  );
  if (onPress === null) {
    return (
      <View accessibilityLabel={`${label} ${shown}`} accessible style={styles.row} testID={testID}>
        {body}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityLabel={`${label} ${shown}`}
      accessibilityRole="button"
      onPress={() => {
        // The keyboard goes first, so that the sheet is never behind it.
        dismissKeyboard();
        onPress();
      }}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      testID={testID}
    >
      {body}
    </Pressable>
  );
}

// 날짜's 지우기 for a new Quest (P06 ticket 192): the day and the times on it go.
export function clearDay(change: FormState['change']): () => void {
  return () => {
    change(withoutDay);
  };
}

interface EventDayRowsProps {
  event: FormEvent | null;
  // The edited Quest's own event, which the main server cannot change.
  eventLocked: boolean;
  onChooseEvent: () => void;
  day: string | null;
  onDay: (dayAt: string) => void;
  // An edited Quest with no timed step: a Quest has no day without a time (the owner, 2026-12-02), so 날짜 미정 takes
  // no press, and the room's 일정 sets a time.
  undated?: boolean;
  // 날짜's 지우기, for a new Quest; null where the day stays.
  onClearDay: (() => void) | null;
}

// `관련 행사`, which opens the picker, and `날짜`, which opens the day sheet; with an event the day is the event's.
export function EventDayRows(props: EventDayRowsProps): ReactElement {
  const { event, eventLocked, onChooseEvent, day, onDay, undated = false, onClearDay } = props;
  const [picking, setPicking] = useState(false);
  return (
    <View style={styles.rows} testID="plan-box">
      <Row
        icon="calendar"
        label="관련 행사"
        onPress={eventLocked ? null : onChooseEvent}
        testID="event-row"
        words={event?.title ?? null}
      />
      <Row
        icon="clock"
        label="날짜"
        onPress={
          event === null && !undated
            ? () => {
                setPicking(true);
              }
            : null
        }
        testID="day-row"
        words={undated ? '미정' : day === null ? null : questDayWords(day, now())}
      />
      <DaySheet
        {...(onClearDay === null ? {} : { onClear: onClearDay })}
        onClose={() => {
          setPicking(false);
        }}
        onPick={onDay}
        open={picking}
        value={day}
      />
    </View>
  );
}

const ICON = 18;

const styles = StyleSheet.create({
  rows: { borderTopWidth: 1, borderBottomWidth: 1, borderColor: color.border },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52 },
  pressed: { opacity: 0.6 },
  label: { fontFamily: font.medium, fontSize: 15, lineHeight: 22, color: color.ink },
  value: {
    flex: 1,
    minWidth: 0,
    textAlign: 'right',
    fontFamily: font.medium,
    fontSize: 14,
    lineHeight: 20,
    color: color.inkMuted,
  },
  unset: { fontFamily: font.regular, color: color.inkSubtle },
});
