/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useRef, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useBackToClose } from '@/hooks/use-back-to-close';
import { Text } from './scaled-text';
import { IconButton, TAB_BAR_ROW } from './app-bar';
import { useInsets } from './insets';
import { Overlay } from './overlay';
import { color, font, radius, shadow, size, space } from './tokens';

export interface MoreMenuItem {
  label: string;
  onPress: () => void;
  // A row that removes or leaves, in the danger colour.
  danger?: boolean;
  testID?: string;
}

interface MoreMenuProps {
  items: readonly MoreMenuItem[];
  // What a screen reader says of the ⋮ button.
  label?: string;
  testID?: string;
}

// Where the menu's top right corner stands, under the button.
interface Anchor {
  top: number;
  right: number;
}

const MENU_WIDTH = 168;

function MenuRows({
  anchor,
  items,
  onClose,
  testID,
}: {
  anchor: Anchor;
  items: readonly MoreMenuItem[];
  onClose: () => void;
  testID: string;
}): ReactElement {
  return (
    <View
      accessibilityRole="menu"
      style={[styles.menu, { top: anchor.top, left: Math.max(space[2], anchor.right - MENU_WIDTH) }]}
      testID={`${testID}-rows`}
    >
      {items.map((item, index) => (
        <Pressable
          accessibilityLabel={item.label}
          accessibilityRole="menuitem"
          key={item.label}
          onPress={() => {
            onClose();
            item.onPress();
          }}
          style={({ pressed }) => [styles.row, index > 0 && styles.lined, pressed && styles.pressed]}
          testID={item.testID}
        >
          <Text style={[styles.words, item.danger === true && styles.danger]}>{item.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

// A ⋮ button whose press opens a small menu of rows under it, at the screen's right (P06 ticket 198): a screen's
// actions that are not its one main button, such as the room's 수정하기 and 삭제하기. A press outside it or Android's
// back closes it; a row closes it before it acts. No rows, no button.
export function MoreMenu({ items, label = '더보기', testID = 'more-menu' }: MoreMenuProps): ReactElement | null {
  const button = useRef<View>(null);
  const { width: screenWidth } = useWindowDimensions();
  const { top } = useInsets();
  const [anchor, setAnchor] = useState<Anchor | null>(null);
  const close = (): void => {
    setAnchor(null);
  };
  useBackToClose(anchor !== null, close, { edge: false });
  if (items.length === 0) {
    return null;
  }
  // Under an app bar's right end until the button is measured.
  const open = (): void => {
    setAnchor({ top: top + TAB_BAR_ROW.height, right: screenWidth - space[3] });
    button.current?.measureInWindow((x, y, width, height) => {
      if (width > 0) {
        setAnchor({ top: y + height, right: x + width });
      }
    });
  };
  return (
    <View collapsable={false} ref={button} testID={testID}>
      <IconButton icon="more" label={label} onPress={open} />
      {anchor === null ? null : (
        <Overlay>
          <Pressable
            accessibilityLabel="메뉴 닫기"
            onPress={close}
            style={StyleSheet.absoluteFill}
            testID={`${testID}-outside`}
          />
          <MenuRows anchor={anchor} items={items} onClose={close} testID={testID} />
        </Overlay>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  menu: {
    position: 'absolute',
    width: MENU_WIDTH,
    overflow: 'hidden',
    borderRadius: radius.md,
    backgroundColor: color.surface,
    boxShadow: shadow.float,
  },
  row: { justifyContent: 'center', minHeight: size.touchMin, paddingHorizontal: space[4] },
  lined: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.border },
  pressed: { backgroundColor: color.surfaceSunken },
  words: { fontFamily: font.medium, fontSize: 15, lineHeight: 22, color: color.ink },
  danger: { color: color.danger },
});
