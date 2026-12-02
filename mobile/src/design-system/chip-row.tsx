/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-22  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-25  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-26  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useId, useState } from 'react';
import { Pressable, ScrollView, type ScrollViewProps, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Text } from './scaled-text';
import { color, eventText, radius, size, space } from './tokens';

export interface RowChip<Key extends string> {
  key: Key;
  label: string;
  // Left out, the chip shows its label alone, as 찾기's boards do.
  count?: number;
}

interface ChipRowProps<Key extends string> {
  chips: readonly RowChip<Key>[];
  selected: Key;
  onSelect: (key: Key) => void;
  // Hides a chip whose count is 0, unless it is the selected one.
  hideEmpty?: boolean;
  // The colour of the ground the row lies on, which its end fades into: white unless the screen says otherwise, as
  // the 파티 tab's grey does.
  ground?: string;
  // The chosen chip's colours, a kind's ink on its soft ground, as the 새내기 가이드's are its rose: left out, navy on
  // light blue.
  tone?: { ink: string; soft: string };
}

// A row of filters that scrolls sideways, each with its count, "전체 12", "위치 켜짐 10", or without one. The filters are
// words, the chosen one bold in navy on light blue, as the 행사 tab draws its own, or in a kind's colours (`tone`); a
// bare `Chip` stays the pill that picks things.
export function ChipRow<Key extends string>({
  chips,
  selected,
  onSelect,
  hideEmpty = false,
  ground = color.surface,
  tone = NAVY,
}: ChipRowProps<Key>): ReactElement {
  const shown = hideEmpty ? chips.filter(({ key, count }) => count !== 0 || key === selected) : chips;
  const { more, watch } = useMorePast();
  return (
    <View>
      <ScrollView
        contentContainerStyle={styles.row}
        horizontal
        {...watch}
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={false}
        style={styles.scroll}
        testID="chip-row"
      >
        {shown.map(({ key, label, count }) => {
          const chosen = key === selected;
          const words = count === undefined ? label : `${label} ${String(count)}`;
          return (
            <Pressable
              accessibilityLabel={words}
              accessibilityRole="button"
              accessibilityState={{ selected: chosen }}
              hitSlop={HIT_SLOP}
              key={key}
              onPress={() => {
                onSelect(key);
              }}
              style={({ pressed }) => [styles.tab, chosen && { backgroundColor: tone.soft }, pressed && styles.pressed]}
            >
              <Text numberOfLines={1} style={chosen ? [styles.chosenWords, { color: tone.ink }] : styles.words}>
                {words}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
      {more ? <RightFade ground={ground} /> : null}
    </View>
  );
}

interface Extent {
  view: number;
  content: number;
  offset: number;
}

// Whether more of the row lies past its right edge, from the scroller's size, its content's and how far it is
// scrolled; and the handlers that tell it.
function useMorePast(): {
  more: boolean;
  watch: Pick<ScrollViewProps, 'onLayout' | 'onContentSizeChange' | 'onScroll'>;
} {
  const [extent, setExtent] = useState<Extent>({ view: 0, content: 0, offset: 0 });
  return {
    more: extent.content - extent.view - extent.offset > 1,
    watch: {
      onLayout: ({ nativeEvent }) => {
        setExtent((now) => ({ ...now, view: nativeEvent.layout.width }));
      },
      onContentSizeChange: (content) => {
        setExtent((now) => ({ ...now, content }));
      },
      onScroll: ({ nativeEvent }) => {
        setExtent((now) => ({ ...now, offset: nativeEvent.contentOffset.x }));
      },
    },
  };
}

const FADE_WIDTH = space[8];

// A fade into the row's ground over its right edge while more tabs lie past it, so that a tab cut there reads as one
// to scroll to (P06 ticket 91, the 새내기 가이드's categories).
function RightFade({ ground }: { ground: string }): ReactElement {
  // Unique on the page, and only letters, digits, `_` and `-`, as an SVG `url(#…)` needs.
  const id = `chip-fade${useId().replaceAll(/[^\w-]/gu, '')}`;
  return (
    <Svg height="100%" pointerEvents="none" style={styles.fade} testID="chip-row-fade" width={FADE_WIDTH}>
      <Defs>
        <LinearGradient id={id} x1="1" x2="0" y1="0" y2="0">
          <Stop offset="0" stopColor={ground} stopOpacity={1} />
          <Stop offset="1" stopColor={ground} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Rect fill={`url(#${id})`} height="100%" width={FADE_WIDTH} />
    </Svg>
  );
}

const NAVY = { ink: color.snuBlue, soft: color.blue100 };

// A tab is drawn 40 high, as the 행사 tab's are; its touch area reaches the design system's 48 within the row.
const TAB_HEIGHT = space[10];
const SLOP = (size.touchMin - TAB_HEIGHT) / 2;
const HIT_SLOP = { top: SLOP, bottom: SLOP };
const ROW_PADDING = 10;

const styles = StyleSheet.create({
  // The room above and below the tabs is padding on the scroller itself: Android does not size a sideways scroller to
  // its content's minHeight, so the row would touch what is above it. The row is 60 high, as the 행사 tab's. It never
  // shrinks: a long list under it overflows the column, and a scroll view shrinks by default, so the chips and the
  // list rose a few points with 전체 and not with a filter that left one row.
  scroll: { flexGrow: 0, flexShrink: 0, paddingVertical: ROW_PADDING },
  row: { alignItems: 'center', gap: space[1], paddingHorizontal: space[5] },
  tab: { justifyContent: 'center', height: TAB_HEIGHT, paddingHorizontal: space[4], borderRadius: radius.md },
  pressed: { opacity: 0.6 },
  fade: { position: 'absolute', top: 0, right: 0, bottom: 0 },
  words: { ...eventText.filter, color: color.inkMuted },
  chosenWords: eventText.filterChosen,
});
