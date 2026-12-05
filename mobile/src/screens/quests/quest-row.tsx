/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { color, FADED, Icon, ListRow, QuestRound, questTone, radius, text } from '@/design-system';
import { type QuestRowView, UNTIMED } from '@/features/quests/adapter';
import { TourAnchor } from '@/features/tour/anchors';

const CIRCLE = 28;
const CIRCLE_SLOP = 10;

function ignore(): void {
  // A ✓ that nobody here may take back.
}

// The circle at a row's end (P06 ticket 190): empty, and filled with ✓ once the Quest is done; a press turns it. A ✓
// nobody here may take back, one ended by time or the Leader's for everyone on a member's phone, looks the same and
// does nothing.
function DoneCircle({
  done,
  title,
  onPress,
}: {
  done: boolean;
  title: string;
  onPress: (() => void) | null;
}): ReactElement {
  return (
    <Pressable
      accessibilityLabel={`${title} 완료`}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: done, disabled: onPress === null }}
      hitSlop={CIRCLE_SLOP}
      // A fixed ✓ still takes the press, so that it does not open the row under it.
      onPress={onPress ?? ignore}
      style={[styles.circle, done ? styles.circleDone : styles.circleEmpty]}
      testID="done-circle"
    >
      {done ? <Icon color={color.onPrimary} name="check" size={16} /> : null}
    </Pressable>
  );
}

interface QuestRowProps {
  row: QuestRowView;
  // Done, ended or marked: the row is dimmed but for its circle.
  done: boolean;
  // What the circle shows: the Quest's mark, or what was just pressed, which shows for a beat before the row moves.
  checked: boolean;
  onPress: () => void;
  // A press on the circle, or `fixed` for a ✓ that does nothing on a press. A class has none (`null`), and keeps the
  // circle's room empty so that the times stand in one column.
  onDone: (() => void) | 'fixed' | null;
  // The row the Tour lights (P09): its circle is the Tour's next thing to press.
  lit?: boolean;
}

// The circle the Tour lights on its row, whose press the Tour makes for the User (P09).
function LitCircle({
  lit,
  onPress,
  children,
}: {
  lit: boolean;
  onPress: (() => void) | null;
  children: ReactElement;
}): ReactElement {
  return lit && onPress !== null ? (
    <TourAnchor name="quests.done" press={onPress}>
      {children}
    </TourAnchor>
  ) : (
    children
  );
}

// A Quest's row of the Quest list: its round, kind, title and place, then its start and the circle of done (P06 ticket
// 190). A row marked done is dimmed but for its circle. A Quest whose time is not set says no time: its group's title
// says it. A booking party whose room request is out says the request in its line instead of its place and no time
// (P10 ticket 13).
export function QuestRow({ row, done, checked, onPress, onDone, lit = false }: QuestRowProps): ReactElement {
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
            <LitCircle lit={lit} onPress={onDone === 'fixed' ? null : onDone}>
              <DoneCircle done={checked} onPress={onDone === 'fixed' ? null : onDone} title={row.title} />
            </LitCircle>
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
