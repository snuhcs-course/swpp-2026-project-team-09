/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Icon, type IconName } from './icon';
import { Text } from './scaled-text';
import { color, font, radius, space } from './tokens';

// The words of a box's line: the time, the place, the members or the event, in the regular weight. A 파티's 모집글 and
// room and the 행사 detail sheet draw them alike (P06 ticket 166); a card's are a step smaller.
export const infoText = {
  words: { fontFamily: font.regular, fontSize: 15, lineHeight: 22 },
  small: { fontFamily: font.regular, fontSize: 14, lineHeight: 20 },
} as const;

interface InfoLineProps {
  icon: IconName;
  children: string;
  // The lines it may take before "…"; left out, as many as it needs.
  lines?: number;
  // The event of a 파티 for one, in ink and a step darker than a card's muted lines. Blue only with `link`, where the
  // line opens the event (`EventLine`); a card takes the press itself, so its event line is not blue.
  event?: boolean;
  // A card's smaller, muted words, or the 모집글's.
  small?: boolean;
  // A line whose press opens something, in blue: a place picked on the map (P06 ticket 27), or the event's line.
  link?: boolean;
  // What the line is, such as "언제": a screen reader reads "언제, 내일 10:00". A link is read by its button.
  name?: string;
}

const SMALL_DROP = 2;
const DROP = 3;

// A line after its icon: the time, the place, the members, or the event. Blue only for a line that opens something.
export function InfoLine({
  icon,
  children,
  lines,
  event = false,
  small = false,
  link = false,
  name,
}: InfoLineProps): ReactElement {
  const ink = link ? color.blue600 : event || !small ? color.ink : color.inkMuted;
  const named = name !== undefined && !link;
  return (
    <View
      accessibilityLabel={named ? `${name}, ${children}` : undefined}
      accessible={named ? true : undefined}
      style={styles.line}
      testID={event ? 'event-line' : undefined}
    >
      <View style={small ? styles.smallIcon : styles.icon}>
        <Icon color={link ? color.blue600 : event ? color.ink : color.inkMuted} name={icon} size={16} />
      </View>
      <Text numberOfLines={lines} style={[small ? styles.smallWords : styles.words, { color: ink }]}>
        {children}
      </Text>
    </View>
  );
}

// The grey box of the time, the place and the rest, each an `InfoLine`.
export function InfoBox({ children }: { children: ReactNode }): ReactElement {
  return <View style={styles.box}>{children}</View>;
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  smallIcon: { paddingTop: SMALL_DROP },
  icon: { paddingTop: DROP },
  smallWords: { ...infoText.small, flexShrink: 1 },
  words: { ...infoText.words, flexShrink: 1 },
  box: {
    gap: space[2],
    paddingVertical: 14,
    paddingHorizontal: space[4],
    borderRadius: radius.lg,
    backgroundColor: color.surfaceSubtle,
  },
});
