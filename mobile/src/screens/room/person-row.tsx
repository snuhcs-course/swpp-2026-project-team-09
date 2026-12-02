/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-16  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by TaeHyun79
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement, ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { Avatar, color, font, Icon, radius, space, Trailing } from '@/design-system';

// A row of the room's people: a face with the Leader's crown, the name with another mark, a line, and the row's
// buttons. A line parts it, and what stands below it, from the next row.

export interface PersonRowProps {
  name: string;
  department: string;
  line: string | null;
  lineInk?: string;
  leader?: boolean;
  // Beside the name, such as `전에 내보낸 멤버`.
  mark?: string;
  // Their 한마디, one line under the name (P06 ticket 90).
  note?: ReactNode;
  dimmed?: boolean;
  // The list's last row, with no line under it.
  last?: boolean;
  onPress?: () => void;
  // Under the row, at its full width.
  below?: ReactNode;
  // In place of the person's face, as the empty seat's dashed round.
  face?: ReactNode;
  // What a screen reader says of a row that takes a press, in place of its name and line.
  label?: string;
  testID?: string;
  children?: ReactNode;
}

function Face({ name, leader, dimmed }: { name: string; leader: boolean; dimmed: boolean }): ReactElement {
  return (
    <View style={[styles.face, dimmed && styles.dimmed]}>
      <Avatar name={name} />
      {leader ? (
        <View accessibilityLabel="파티장" accessible style={styles.crown}>
          <Icon color={color.onPrimary} name="crown" size={12} />
        </View>
      ) : null}
    </View>
  );
}

type WordsProps = Pick<PersonRowProps, 'name' | 'department' | 'line' | 'lineInk' | 'mark'> & {
  note: ReactNode;
  face: ReactNode;
};

function PersonWords({ name, department, line, lineInk, mark, note, face }: WordsProps): ReactElement {
  return (
    <>
      {face}
      <View style={styles.words}>
        <View style={styles.nameLine}>
          <Text style={styles.name}>{name}</Text>
          {mark === undefined ? null : <Text style={styles.markPill}>{mark}</Text>}
          <Text style={styles.department}>{department}</Text>
        </View>
        {line === null ? null : <Text style={[styles.line, { color: lineInk ?? color.inkMuted }]}>{line}</Text>}
        {note}
      </View>
    </>
  );
}

export function PersonRow({
  name,
  department,
  line,
  lineInk,
  leader = false,
  mark,
  note = null,
  dimmed = false,
  last = false,
  onPress,
  below = null,
  face,
  label,
  testID = 'person-row',
  children,
}: PersonRowProps): ReactElement {
  const words = (
    <PersonWords
      {...{ name, department, line, lineInk, mark, note }}
      face={face ?? <Face dimmed={dimmed} leader={leader} name={name} />}
    />
  );
  return (
    <View style={[styles.box, last && styles.lastBox]} testID={testID}>
      <View style={[styles.row, below === null ? styles.alone : styles.overBelow]}>
        {onPress === undefined ? (
          <View style={styles.person}>{words}</View>
        ) : (
          <Pressable
            accessibilityLabel={label ?? `${name}${leader ? ' · 파티장' : ''}${line === null ? '' : ` · ${line}`}`}
            accessibilityRole="button"
            hitSlop={below === null ? undefined : OVER_BELOW}
            onPress={onPress}
            style={[styles.person, below === null && styles.alone]}
          >
            {words}
          </Pressable>
        )}
        {children === undefined || children === null ? null : <Trailing>{children}</Trailing>}
      </View>
      {below === null ? null : <View style={styles.below}>{below}</View>}
    </View>
  );
}

const CROWN = 20;
// The room of a row over what stands below it, in place of its height.
const OVER_BELOW = { top: 10, bottom: 6 };

const styles = StyleSheet.create({
  box: { borderBottomWidth: 1, borderBottomColor: color.border },
  lastBox: { borderBottomWidth: 0 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  person: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space[3] },
  alone: { minHeight: 56, paddingVertical: space[2] },
  overBelow: { paddingTop: OVER_BELOW.top, paddingBottom: OVER_BELOW.bottom },
  below: { paddingBottom: space[3] },
  face: { borderRadius: radius.full },
  dimmed: { opacity: 0.6 },
  crown: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    alignItems: 'center',
    justifyContent: 'center',
    width: CROWN,
    height: CROWN,
    borderWidth: 2,
    borderColor: color.surface,
    borderRadius: radius.full,
    backgroundColor: '#E8A400',
  },
  words: { flex: 1, minWidth: 0 },
  nameLine: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  name: { fontFamily: font.semiBold, fontSize: 15, lineHeight: 22, color: color.ink },
  markPill: {
    paddingHorizontal: 6,
    borderRadius: radius.full,
    overflow: 'hidden',
    backgroundColor: color.surfaceSubtle,
    fontFamily: font.bold,
    fontSize: 11,
    lineHeight: 18,
    color: color.inkMuted,
  },
  department: { fontFamily: font.medium, fontSize: 12, lineHeight: 16, color: color.inkMuted },
  line: { fontFamily: font.medium, fontSize: 13, lineHeight: 18 },
});
