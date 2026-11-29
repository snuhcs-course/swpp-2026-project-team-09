/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, type ReactNode, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import { EDGE_WIDTH, sidewaysSwipe, startsAtEdge, swipeStep, TAB_SWIPE } from './swipe-rule';

interface TabSwipeProps<Key extends string> {
  // The tabs in their order on the bar (`SegmentedTabs`), the one shown, and the move to another.
  tabs: readonly Key[];
  tab: Key;
  onTab: (tab: Key) => void;
  // The gesture's test id.
  testID: string;
  children: ReactNode;
}

// What a sideways swipe does under a bar of tabs: it moves to the next tab, to the left, or the previous, to the
// right, as a press on it does, and no further than the first and the last. A swipe from the left edge is the edge's
// back, and one up or down is the list's scroll. A sideways scroller inside takes its own swipe first. Every bar of
// `SegmentedTabs` swipes so: the 파티 tab's and the 메뉴 screen's meals (A04 ticket 18).
export function TabSwipe<Key extends string>({ tabs, tab, onTab, testID, children }: TabSwipeProps<Key>): ReactElement {
  const swipe = useMemo(
    () =>
      sidewaysSwipe(testID, TAB_SWIPE)
        .hitSlop({ left: -EDGE_WIDTH })
        .onEnd(({ absoluteX, translationX, velocityX }) => {
          if (startsAtEdge(absoluteX - translationX)) {
            return;
          }
          const next = tabs[tabs.indexOf(tab) + swipeStep(translationX, velocityX, TAB_SWIPE)];
          if (next !== undefined && next !== tab) {
            onTab(next);
          }
        }),
    [testID, tabs, tab, onTab],
  );
  return (
    <GestureDetector gesture={swipe}>
      <View collapsable={false} style={styles.swiped}>
        {children}
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  swiped: { flex: 1 },
});
