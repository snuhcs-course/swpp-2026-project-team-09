/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement, ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color, font, Glass, Icon, Overlay, radius, size, space } from '@/design-system';
import { useBackToClose } from '@/hooks/use-back-to-close';
import { ANSWER_TOP, listsTop } from '../layout';
import { useCoverMap } from '../map-cover';

const CLOSE = 40;

// The panel's title and ✕.
export function PanelHead({ title, onClose }: { title: string; onClose: () => void }): ReactElement {
  return (
    <View style={styles.head}>
      <Text accessibilityRole="header" style={styles.headWords}>
        {title}
      </Text>
      <Pressable
        accessibilityLabel="닫기"
        accessibilityRole="button"
        hitSlop={(size.touchMin - CLOSE) / 2}
        onPress={onClose}
        style={styles.close}
      >
        <Icon color={color.inkMuted} name="x" size={22} />
      </Pressable>
    </View>
  );
}

interface TutorialPanelProps {
  open: boolean;
  // The panel's name, such as "새내기 가이드": with `onScrimPress`, the dim is read as "{label} 닫기".
  label: string;
  // Android's back button.
  onClose: () => void;
  // A tap on the dim around the panel; left out, the dim takes the tap and does nothing.
  onScrimPress?: () => void;
  children: ReactNode;
}

// The 새내기 가이드's list and a quest's window: a glass panel at the top of the map, in the place of the AI answer's
// time bar (`listsTop`, `ANSWER_TOP`; P06 ticket 76), over a light dim that leaves the map in sight. While it is open,
// the map's floating parts and the tab bar give way (`useCoverMap`, as the friend panel and the Quest list do), so that
// only the map shows through its glass. Its content scrolls when it is higher than the room it has.
export function TutorialPanel({
  open,
  label,
  onClose,
  onScrimPress,
  children,
}: TutorialPanelProps): ReactElement | null {
  const insets = useSafeAreaInsets();
  useBackToClose(open, onClose);
  useCoverMap(open);
  if (!open) {
    return null;
  }
  return (
    <Overlay>
      <View style={styles.layer}>
        {onScrimPress === undefined ? (
          <View style={styles.scrim} />
        ) : (
          <Pressable
            accessibilityLabel={`${label} 닫기`}
            accessibilityRole="button"
            onPress={onScrimPress}
            style={styles.scrim}
          />
        )}
        <View
          style={[styles.room, { top: insets.top + listsTop(insets.top), bottom: insets.bottom + space[3] }]}
          testID="tutorial-panel-room"
        >
          <Glass accessibilityLabel={label} accessibilityViewIsModal level="panel" style={styles.panel}>
            {children}
          </Glass>
        </View>
      </View>
    </Overlay>
  );
}

const styles = StyleSheet.create({
  layer: { ...StyleSheet.absoluteFill },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: color.scrimLight },
  // Where the panel stands, at its top: touches beside it go to the dim.
  room: { position: 'absolute', right: ANSWER_TOP.side, left: ANSWER_TOP.side, pointerEvents: 'box-none' },
  panel: { flexShrink: 1, maxHeight: '100%', overflow: 'hidden', borderRadius: radius.xl },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingTop: 10,
    paddingRight: space[2],
    paddingLeft: space[4],
  },
  // A sheet's title, as the design system's bottom sheets have it.
  headWords: { flex: 1, fontFamily: font.bold, fontSize: 21, lineHeight: 29, letterSpacing: -0.3, color: color.ink },
  close: { alignItems: 'center', justifyContent: 'center', width: CLOSE, height: CLOSE, borderRadius: radius.md },
});
