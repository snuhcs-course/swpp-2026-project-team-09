/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { color, Icon, radius, size, space, text, glassPanel } from '@/design-system';
import type { CardContext } from '@/features/assistant/card-context';
import { useMotionAllowed } from '@/hooks/use-reduce-motion';
import { KindSquare } from './kind-square';

const CHIP_HEIGHT = 34;
const SLOP = (size.touchMin - CHIP_HEIGHT) / 2;

// The card attached as the chat's context, over the input like an attached file (P06 ticket 85): its kind's square,
// its name, and ✕. A press on the body puts the keyboard down and opens the card again; ✕ drops it. It fades in and
// out with the app's motion.
export function ContextChip({
  context,
  onOpen,
  onDrop,
}: {
  context: Pick<CardContext, 'kind' | 'name'>;
  onOpen: () => void;
  onDrop: () => void;
}): ReactElement {
  const motion = useMotionAllowed();
  return (
    <Animated.View
      entering={motion ? FadeIn.duration(180) : undefined}
      exiting={motion ? FadeOut.duration(140) : undefined}
      style={styles.row}
      testID="context-chip"
    >
      <View style={styles.chip}>
        <Pressable
          accessibilityLabel={`${context.name}, 카드 다시 보기`}
          accessibilityRole="button"
          hitSlop={SLOP}
          onPress={onOpen}
          style={({ pressed }) => [styles.body, pressed && styles.pressed]}
        >
          <KindSquare kind={context.kind} />
          <Text numberOfLines={1} style={styles.name}>
            {context.name}
          </Text>
        </Pressable>
        <Pressable
          accessibilityLabel={`${context.name} 떼기`}
          accessibilityRole="button"
          hitSlop={SLOP}
          onPress={onDrop}
          style={({ pressed }) => [styles.drop, pressed && styles.pressed]}
        >
          <Icon color={color.inkMuted} name="x" size={14} />
        </Pressable>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  chip: {
    ...glassPanel,
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: '100%',
    height: CHIP_HEIGHT,
    paddingLeft: space[2],
    borderRadius: radius.full,
  },
  body: { flexDirection: 'row', alignItems: 'center', flexShrink: 1, gap: space[2] },
  name: { ...text.label, flexShrink: 1, color: color.ink },
  drop: { alignItems: 'center', justifyContent: 'center', width: CHIP_HEIGHT, height: CHIP_HEIGHT },
  pressed: { opacity: 0.6 },
});
