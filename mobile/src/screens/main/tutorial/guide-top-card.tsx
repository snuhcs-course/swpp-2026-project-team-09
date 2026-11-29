/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, type ReactNode, useMemo } from 'react';
import { type LayoutChangeEvent, Pressable, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { space } from '@/design-system';
import { ANSWER_TOP } from '../layout';
import { barTop } from '../answer/time-bar';
import { STRIP_SLOP } from '../answer/time-card-grip';
import { CARD_FACE, GripLine, STRIP_TOP } from '../answer/time-card-strip';

// A drag on the grip this far up folds the card, this far down opens it.
const FLICK = 16;

interface GuideTopCardProps {
  // What the grip folds and opens, read with 접기 or 펼치기: "새내기 가이드", or the quest's title.
  label: string;
  folded: boolean;
  onFold: (folded: boolean) => void;
  onHeight?: (height: number) => void;
  children: ReactNode;
}

// The 새내기 가이드's top card (the user's choice of 2026-11-30, P06 ticket 87): where the User is, in the place, face
// and grip strip of the answer frame's time card (`time-bar.tsx`, `time-card-strip.tsx`). Its grip folds it to one
// line and opens it again, by a press or a drag up or down, as the time card's grip tucks that card.
export function GuideTopCard({ label, folded, onFold, onHeight, children }: GuideTopCardProps): ReactElement {
  const { top } = useSafeAreaInsets();
  const pan = useMemo(
    () =>
      Gesture.Pan()
        .runOnJS(true)
        .onEnd(({ translationY }) => {
          if (translationY < -FLICK) {
            onFold(true);
          } else if (translationY > FLICK) {
            onFold(false);
          }
        }),
    [onFold],
  );
  return (
    <View
      onLayout={({ nativeEvent }: LayoutChangeEvent) => {
        onHeight?.(nativeEvent.layout.height);
      }}
      style={[styles.place, { top: barTop(top) }]}
      testID="guide-top-card"
    >
      <View style={styles.face}>
        {children}
        <GestureDetector gesture={pan}>
          <Pressable
            accessibilityLabel={`${label} ${folded ? '펼치기' : '접기'}`}
            accessibilityRole="button"
            accessibilityState={{ expanded: !folded }}
            hitSlop={STRIP_SLOP}
            onPress={() => {
              onFold(!folded);
            }}
            style={styles.strip}
            testID="guide-top-grip"
          >
            <GripLine />
          </Pressable>
        </GestureDetector>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  place: { position: 'absolute', right: ANSWER_TOP.side, left: ANSWER_TOP.side },
  face: { paddingTop: space[2], paddingHorizontal: space[2], ...CARD_FACE },
  // The time card's strip: the card's whole width at its bottom, the grip's line in its middle.
  strip: { alignItems: 'center', marginTop: STRIP_TOP, marginHorizontal: -space[2], paddingVertical: space[2] },
});
