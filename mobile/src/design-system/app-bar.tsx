/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement, ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from './scaled-text';
import { useInsets } from './insets';
import { Icon, type IconName } from './icon';
import { color, font, size, space, text } from './tokens';

interface IconButtonProps {
  icon: IconName;
  // What a screen reader says, such as "닫기".
  label: string;
  onPress: () => void;
  // For a button that turns something on and off: on, its icon is filled in navy, as a Favorite Event's ★ is, and a
  // screen reader hears it selected.
  on?: boolean;
}

// An icon alone in a touch area of 48, as on an app bar.
export function IconButton({ icon, label, onPress, on }: IconButtonProps): ReactElement {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={on === undefined ? undefined : { selected: on }}
      onPress={onPress}
      style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
    >
      <Icon color={on === true ? color.snuBlue : color.ink} filled={on === true} name={icon} size={22} />
    </Pressable>
  );
}

// A tab's row, under the phone's inset: 50 high with 4 of it on top, so a title 32 high sits 7 above the line. A bar
// that takes a tab bar's place, such as 행사's search, takes this row too.
export const TAB_BAR_ROW = { height: 50, paddingTop: space[1] } as const;

const LEAVE = {
  back: { icon: 'chevronLeft', label: '뒤로' },
  close: { icon: 'x', label: '닫기' },
} as const;

interface AppBarProps {
  title: string;
  // A number after the title, such as the 12 of "퀘스트 12".
  count?: number;
  // Muted words after a tab's title in its row, such as 오늘's date "12월 1일 화요일" (A04 ticket 10).
  aside?: string;
  // A sub-screen's way out at the left: "뒤로" with a chevron for a screen pushed from the right, "닫기" with ✕ for
  // one that came up from the bottom or a panel. Without it the bar is a tab's.
  leave?: { kind: 'back' | 'close'; onPress: () => void };
  // The bar is a tab's even with a way out, which then stands last at the right, where a tab has its buttons: the 메뉴
  // screen's (A04 ticket 19).
  leaveAtEnd?: boolean;
  // At the right: buttons, such as "+ 만들기" or the bell.
  actions?: ReactNode;
  // The line under the bar. A panel whose header runs into its content has none.
  line?: boolean;
  // No white ground: the bar of a see-through panel, such as the glass friend panel.
  clear?: boolean;
}

// The bar at the top of a screen, under the phone's status bar, in the frames' two forms, both in the tab's row. A tab's
// has its title in 25/700 from 20 at the left; a sub-screen's has the way out in 48 at the left and its title in 20/700.
export function AppBar(props: AppBarProps): ReactElement {
  const { title, count, aside, leave, leaveAtEnd = false, actions, line = true, clear = false } = props;
  const { top } = useInsets();
  const tab = leave === undefined || leaveAtEnd;
  const way =
    leave === undefined ? null : (
      <IconButton icon={LEAVE[leave.kind].icon} label={LEAVE[leave.kind].label} onPress={leave.onPress} />
    );
  return (
    <View style={[!clear && styles.bar, { paddingTop: top }, line && styles.lined]} testID="app-bar">
      <View style={[styles.row, tab ? styles.tab : styles.sub]}>
        {tab ? null : way}
        <Text
          accessibilityRole="header"
          numberOfLines={1}
          style={[tab ? styles.tabTitle : styles.subTitle, aside !== undefined && styles.fit]}
        >
          {title}
          {count === undefined ? null : <Text style={styles.count}>{` ${count}`}</Text>}
        </Text>
        {aside === undefined ? null : (
          <Text numberOfLines={1} style={styles.aside}>
            {aside}
          </Text>
        )}
        {actions}
        {tab ? way : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: color.surface },
  lined: { borderBottomWidth: 1, borderBottomColor: color.border },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[1] },
  tab: { ...TAB_BAR_ROW, paddingRight: space[2], paddingLeft: space[5] },
  // As high as a tab's, so that a screen pushed over the tabs keeps their bar's height (P06 ticket 64).
  sub: { ...TAB_BAR_ROW, paddingRight: space[3], paddingLeft: space[1] },
  // Larger than `text.titleLg`, which other screens share (P06 ticket 17).
  tabTitle: { flex: 1, fontFamily: font.bold, fontSize: 25, lineHeight: 32, letterSpacing: -0.4, color: color.ink },
  // The frames' sub-screen title: between the two titles of the design system.
  subTitle: { flex: 1, fontFamily: font.bold, fontSize: 20, lineHeight: 28, letterSpacing: -0.3, color: color.ink },
  // With words after it, the title is as wide as it reads, and the words take the rest of the row.
  fit: { flex: 0, flexShrink: 0, marginRight: space[1] },
  aside: { ...text.label, flex: 1, paddingTop: 4, fontFamily: font.medium, color: color.inkMuted },
  count: { fontFamily: font.medium, color: color.inkMuted },
  iconButton: {
    alignItems: 'center',
    justifyContent: 'center',
    width: size.touchMin,
    height: size.touchMin,
    borderRadius: size.touchMin / 2,
  },
  pressed: { backgroundColor: color.surfaceSunken },
});
