/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-11-25  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import {
  Children,
  createContext,
  Fragment,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useContext,
} from 'react';
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import { Text } from './scaled-text';
import { cardStyles } from './card';
import { Icon, type IconName } from './icon';
import { Trailing } from './trailing';
import { color, font, radius, space } from './tokens';

interface RoundIconProps {
  icon: IconName;
  // The round's fill and the icon's colour: white on a kind's colour, or a colour on its tinted ground.
  fill: string;
  ink: string;
}

// An icon in a round of 40, at the start of a row in place of an Avatar.
export function RoundIcon({ icon, fill, ink }: RoundIconProps): ReactElement {
  return (
    <View style={[styles.round, { backgroundColor: fill }]}>
      <Icon color={ink} name={icon} size={18} />
    </View>
  );
}

interface ListRowProps {
  // An Avatar of 40 or a `RoundIcon`.
  leading: ReactNode;
  title: string;
  // Beside the title, smaller: a Friend's department.
  aside?: string;
  // Over the title in a kind's colour: "강의", "공개 파티".
  kicker?: { words: string; color: string };
  // One or two lines under the title.
  lines?: readonly string[];
  // At the end: a button, or a value with a chevron.
  trailing?: ReactNode;
  // A row of 72 with its title in 16, as a Quest's on the whole screen; otherwise 64 with lines and 56 without.
  large?: boolean;
  // The last row of a list or a card, whose edge ends it: no line under it. In a `RowCard` the card draws the lines.
  last?: boolean;
  // Makes the whole row a button, read by this label.
  onPress?: () => void;
  label?: string;
  // Dims what it is and its words, but not the end: a Quest marked done on the Quest list (P06 ticket 190).
  faded?: boolean;
}

type WordsProps = Pick<ListRowProps, 'title' | 'aside' | 'kicker' | 'lines' | 'large'>;

function Words({ title, aside, kicker, lines = [], large = false }: WordsProps): ReactElement {
  return (
    <View style={styles.words}>
      {kicker === undefined ? null : (
        <Text numberOfLines={1} style={[styles.kicker, { color: kicker.color }]}>
          {kicker.words}
        </Text>
      )}
      <View style={styles.titleLine}>
        <Text numberOfLines={1} style={large ? styles.titleLarge : styles.title}>
          {title}
        </Text>
        {aside === undefined ? null : (
          <Text numberOfLines={1} style={styles.aside}>
            {aside}
          </Text>
        )}
      </View>
      {lines.map((line) => (
        <Text key={line} numberOfLines={1} style={styles.line}>
          {line}
        </Text>
      ))}
    </View>
  );
}

// Whether the row is in a `RowCard`.
const InCard = createContext(false);

// A card of rows (P06 ticket 64): the rows run to its edges, so that a press greys the whole row and its corners are
// the card's, and the card draws a line between two rows and none under the last.
export function RowCard({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }): ReactElement {
  return (
    <View style={[cardStyles.card, styles.rowCard, style]} testID="row-card">
      <InCard.Provider value>
        {Children.toArray(children).map((row, index) => (
          <Fragment key={isValidElement(row) && row.key !== null ? row.key : index}>
            {index === 0 ? null : <View style={styles.between} testID="row-card-line" />}
            {row}
          </Fragment>
        ))}
      </InCard.Provider>
    </View>
  );
}

// One row of a list: what it is at the start, its words, and what it offers at the end, over a line of 1.
export function ListRow(props: ListRowProps): ReactElement {
  const { leading, trailing, last = false, onPress, label, faded = false, ...words } = props;
  const inCard = useContext(InCard);
  const minHeight = words.large === true ? 72 : (words.lines ?? []).length > 0 ? 64 : 56;
  const edge = inCard ? styles.inCard : !last && styles.divider;
  const content = (
    <>
      {faded ? (
        <View style={[styles.row, styles.faded]}>
          {leading}
          <Words {...words} />
        </View>
      ) : (
        <>
          {leading}
          <Words {...words} />
        </>
      )}
      {trailing === undefined || trailing === null ? null : <Trailing>{trailing}</Trailing>}
    </>
  );
  if (onPress === undefined) {
    return (
      <View style={[styles.row, edge, { minHeight }]} testID="list-row">
        {content}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.row, edge, { minHeight }, pressed && styles.pressed]}
      testID="list-row"
    >
      {content}
    </Pressable>
  );
}

// A group's name over its rows: "위치 켜짐 · 10", "오늘 · 10월 1일 (수)".
export function SectionHeader({ children }: { children: string }): ReactElement {
  return (
    <Text accessibilityRole="header" style={styles.header}>
      {children}
    </Text>
  );
}

const ROUND = 40;
// How much of a faded row shows.
export const FADED = 0.42;

const styles = StyleSheet.create({
  round: { alignItems: 'center', justifyContent: 'center', width: ROUND, height: ROUND, borderRadius: radius.full },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  faded: { flex: 1, opacity: FADED },
  divider: { borderBottomWidth: 1, borderBottomColor: color.border },
  inCard: { paddingHorizontal: space[4] },
  rowCard: { paddingHorizontal: 0, paddingVertical: 0, overflow: 'hidden' },
  between: { height: 1, marginHorizontal: space[4], backgroundColor: color.border },
  pressed: { backgroundColor: color.surfaceSubtle },
  words: { flex: 1, gap: 1 },
  kicker: { fontFamily: font.bold, fontSize: 11, lineHeight: 14, letterSpacing: 0.11 },
  titleLine: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  title: { flexShrink: 1, fontFamily: font.semiBold, fontSize: 15, lineHeight: 22, color: color.ink },
  titleLarge: { flexShrink: 1, fontFamily: font.semiBold, fontSize: 16, lineHeight: 22, color: color.ink },
  aside: { flexShrink: 1, fontFamily: font.medium, fontSize: 12, lineHeight: 16, color: color.inkMuted },
  line: { fontFamily: font.regular, fontSize: 13, lineHeight: 18, color: color.inkMuted },
  header: {
    paddingTop: space[3],
    paddingBottom: space[1],
    fontFamily: font.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: color.inkMuted,
  },
});
