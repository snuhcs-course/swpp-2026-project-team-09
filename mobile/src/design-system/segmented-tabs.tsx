/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Icon, type IconName } from './icon';
import { Text } from './scaled-text';
import { RoundGlyph } from './round-number';
import { color, font, radius, space } from './tokens';

export interface Segment<Key extends string> {
  key: Key;
  label: string;
  // A count after the name, such as the 2 of "내 파티 2". Without it, or at 0, none.
  count?: number;
  // The count in red, for what waits for an answer: "초대 1".
  alert?: boolean;
  // A small icon before the name, in its own colour: a kind's, as a place's card draws its things.
  icon?: { name: IconName; tint: string };
  // What a screen reader says, where the name is cut: the whole name.
  accessibilityLabel?: string;
}

interface SegmentedTabsProps<Key extends string> {
  segments: readonly Segment<Key>[];
  selected: Key;
  onSelect: (key: Key) => void;
  // How many tabs share the row's width. More of them scroll sideways, each that wide, the row's end faded.
  fit?: number;
}

// One tab: its icon, its name and its count; the selected one in navy, underlined.
function Tab<Key extends string>({
  segment,
  current,
  width,
  onSelect,
}: {
  segment: Segment<Key>;
  current: boolean;
  width: number | null;
  onSelect: (key: Key) => void;
}): ReactElement {
  const { key, label, count, alert = false, icon, accessibilityLabel } = segment;
  const counted = count !== undefined && count > 0;
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="tab"
      accessibilityState={{ selected: current }}
      onPress={() => {
        onSelect(key);
      }}
      style={[styles.tab, width !== null && { flex: 0, width }]}
    >
      {icon === undefined ? null : <Icon color={icon.tint} name={icon.name} size={16} />}
      <Text numberOfLines={1} style={[styles.label, icon !== undefined && styles.shrink, current && styles.current]}>
        {label}
      </Text>
      {counted ? (
        <RoundGlyph height={COUNT} style={[styles.count, current && styles.countCurrent, alert && styles.countAlert]}>
          {count}
        </RoundGlyph>
      ) : null}
      {current ? <View style={styles.underline} /> : null}
    </Pressable>
  );
}

// The row's faded end, over the tabs that scroll: strips of the ground, each less see-through.
const FADE = [0.25, 0.5, 0.75, 1];

// The tabs under an app bar, as the `Party` frame draws them: the selected one in navy, underlined.
export function SegmentedTabs<Key extends string>({
  segments,
  selected,
  onSelect,
  fit,
}: SegmentedTabsProps<Key>): ReactElement {
  const [rowWidth, setRowWidth] = useState(0);
  const scrolls = fit !== undefined && segments.length > fit;
  const width = scrolls && rowWidth > 0 ? rowWidth / fit : null;
  const scroller = useRef<ScrollView>(null);
  const index = segments.findIndex(({ key }) => key === selected);
  // A tab chosen from elsewhere, such as the fourth thing of a place opened from a list, scrolls into view.
  useEffect(() => {
    if (width !== null && index > 0) {
      scroller.current?.scrollTo({ x: (index - 1) * width, animated: true });
    }
  }, [index, width]);
  const tabs = segments.map((segment) => (
    <Tab current={segment.key === selected} key={segment.key} onSelect={onSelect} segment={segment} width={width} />
  ));
  if (!scrolls) {
    return (
      <View accessibilityRole="tablist" style={styles.row}>
        {tabs}
      </View>
    );
  }
  return (
    <View
      accessibilityRole="tablist"
      onLayout={({ nativeEvent }) => {
        setRowWidth(nativeEvent.layout.width);
      }}
      style={styles.scrollRow}
    >
      <ScrollView horizontal ref={scroller} showsHorizontalScrollIndicator={false} testID="tabs-scroll">
        {tabs}
      </ScrollView>
      <View pointerEvents="none" style={styles.fade} testID="tabs-fade">
        {FADE.map((opacity) => (
          <View key={opacity} style={[styles.strip, { opacity }]} />
        ))}
      </View>
    </View>
  );
}

const COUNT = 20;

const styles = StyleSheet.create({
  row: { flexDirection: 'row', paddingHorizontal: space[3], backgroundColor: color.surface },
  scrollRow: { flexDirection: 'row', backgroundColor: color.surface },
  fade: { position: 'absolute', top: 0, right: 0, bottom: 0, flexDirection: 'row' },
  strip: { width: 6, backgroundColor: color.surface },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 48,
    paddingHorizontal: space[1],
  },
  shrink: { flexShrink: 1 },
  label: { fontFamily: font.medium, fontSize: 15, lineHeight: 22, color: color.inkMuted },
  current: { fontFamily: font.bold, color: color.snuBlue },
  count: {
    minWidth: COUNT,
    height: COUNT,
    paddingHorizontal: 6,
    borderRadius: radius.full,
    overflow: 'hidden',
    fontFamily: font.bold,
    fontSize: 11,
    color: color.inkMuted,
    backgroundColor: color.surfaceSunken,
  },
  countCurrent: { color: color.snuBlue, backgroundColor: color.blue100 },
  countAlert: { color: color.onPrimary, backgroundColor: color.danger },
  underline: { position: 'absolute', right: 0, bottom: 0, left: 0, height: 3, backgroundColor: color.snuBlue },
});
