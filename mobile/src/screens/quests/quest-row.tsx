/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { color, FADED, Icon, ListRow, QuestRound, questTone, radius, text } from '@/design-system';
import { type QuestRowView, UNTIMED } from '@/features/quests/adapter';

const CIRCLE = 28;
const CIRCLE_SLOP = 10;

// The circle at a row's end (P06 ticket 190): empty, and filled with ✓ once the Quest is done; a press turns it.
function DoneCircle({ done, title, onPress }: { done: boolean; title: string; onPress: () => void }): ReactElement {
  return (
    <Pressable
      accessibilityLabel={`${title} 완료`}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: done }}
      hitSlop={CIRCLE_SLOP}
      onPress={onPress}
      style={[styles.circle, done ? styles.circleDone : styles.circleEmpty]}
      testID="done-circle"
    >
      {done ? <Icon color={color.onPrimary} name="check" size={16} /> : null}
    </Pressable>
  );
}

interface QuestRowProps {
  row: QuestRowView;
  // What the circle shows: the Quest's mark of done, or what was just pressed.
  done: boolean;
  onPress: () => void;
  // A press on the circle. A class has none, and keeps the circle's room empty so that the times stand in one column.
  onDone: (() => void) | null;
}

// A Quest's row of the Quest list: its round, kind, title and place, then its start and the circle of done (P06 ticket
// 190). A row marked done is dimmed but for its circle. A Quest whose time is not set says no time: its group's title
// says it. A booking party whose room request is out says the request in its line instead of its place and no time
// (P10 ticket 13).
export function QuestRow({ row, done, onPress, onDone }: QuestRowProps): ReactElement {
  const request = row.reopens === true;
  const line = request ? (row.requestLine ?? row.meta) : row.place;
  const time = request || row.time === UNTIMED ? '' : row.time;
  return (
    <ListRow
      faded={done}
      kicker={{ words: row.label, color: questTone[row.tone].kicker }}
      label={[row.label, row.title, line, time].filter((part) => part !== '').join(' · ')}
      large
      leading={<QuestRound tone={row.tone} />}
      lines={line === '' ? [] : [line]}
      onPress={onPress}
      title={row.title}
      trailing={
        <View style={styles.end}>
          {time === '' ? null : <Text style={[styles.time, done && styles.faded]}>{time}</Text>}
          {onDone === null ? (
            <View style={styles.circle} testID="done-circle-room" />
          ) : (
            <DoneCircle done={done} onPress={onDone} title={row.title} />
          )}
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  end: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  time: { ...text.label, color: color.ink },
  faded: { opacity: FADED },
  circle: { alignItems: 'center', justifyContent: 'center', width: CIRCLE, height: CIRCLE, borderRadius: radius.full },
  circleEmpty: { borderWidth: 2, borderColor: color.inkSubtle },
  circleDone: { backgroundColor: color.inkSubtle },
});
