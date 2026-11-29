/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, type ReactNode, useRef, useState } from 'react';
import { type LayoutChangeEvent, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

export interface TabPane {
  key: string;
  content: ReactNode;
}

interface TabPanesProps {
  panes: readonly TabPane[];
  // The chosen tab's key.
  shown: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

// The panes of a card's tabs (P06 ticket 72). Every pane is laid out, the chosen one in its place and the others
// hidden under it, so the panes keep the tallest one's height. What stands above them, and the card's top, stay in
// place whichever tab is chosen; a shorter pane leaves its room under itself.
export function TabPanes({ panes, shown, style, testID }: TabPanesProps): ReactElement {
  const heights = useRef(new Map<string, number>());
  const [tallest, setTallest] = useState(0);
  const measure =
    (key: string) =>
    ({ nativeEvent }: LayoutChangeEvent): void => {
      heights.current.set(key, nativeEvent.layout.height);
      setTallest(Math.max(...heights.current.values()));
    };
  return (
    <View style={[{ minHeight: tallest }, style]} testID={testID}>
      {panes.map(({ key, content }) =>
        key === shown ? (
          <View key={key} onLayout={measure(key)} testID={`tab-pane-${key}`}>
            {content}
          </View>
        ) : (
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            key={key}
            onLayout={measure(key)}
            pointerEvents="none"
            style={styles.hidden}
            testID={`tab-pane-${key}`}
          >
            {content}
          </View>
        ),
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  hidden: { position: 'absolute', top: 0, right: 0, left: 0, opacity: 0 },
});
