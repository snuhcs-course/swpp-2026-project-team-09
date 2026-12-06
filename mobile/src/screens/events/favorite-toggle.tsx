/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-18  Fable 5.2  prompted by AhnJinYoung
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type { ReactElement, RefObject } from 'react';
import { Pressable, type StyleProp, StyleSheet, type View, type ViewStyle } from 'react-native';
import { color, Icon } from '@/design-system';
import { useFavorite } from '@/features/events/use-favorite';

export const FAVORITE_LABEL = '즐겨찾기';

// The ☆ of a Global Event's card: filled in the official colour while the User starred it. It changes at once, and
// back with a toast when the main server did not take the change. Its touch area is the map card's X's. `style`
// places it, such as margins that keep its touch area from widening the row it sits in. An event the User's list does
// not hold, such as an ended event in an old chat answer, has none.
// Beside a title, the ☆ stands level with its first line: `besideLine` is that line's height, and the touch area,
// taller than the line, reaches as far above it as below, so that the star's centre is the line's.
export function FavoriteToggle({
  eventId,
  besideLine,
  style,
  anchor,
}: {
  eventId: string;
  besideLine?: number;
  style?: StyleProp<ViewStyle>;
  // The Tour anchor the 행사 tab's own tour lights it by (P09 ticket 09).
  anchor?: { ref: RefObject<View | null>; onLayout: () => void };
}): ReactElement | null {
  const { held, on, turn } = useFavorite(eventId);
  if (!held) {
    return null;
  }
  return (
    <Pressable
      {...anchor}
      accessibilityLabel={FAVORITE_LABEL}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      hitSlop={HIT_SLOP}
      onPress={() => {
        turn(!on);
      }}
      style={[styles.toggle, besideLine === undefined ? null : levelWith(besideLine), style]}
      testID={`favorite-${eventId}`}
    >
      <Icon color={on ? color.snuBlue : color.inkMuted} filled={on} name="star" size={STAR_SIZE} />
    </Pressable>
  );
}

// As the map card's X: the frame's 44, and the room around it.
const SIZE = 44;
const STAR_SIZE = 20;
const HIT_SLOP = 2;

function levelWith(lineHeight: number): ViewStyle {
  const reach = (lineHeight - SIZE) / 2;
  return { marginTop: reach, marginBottom: reach };
}

const styles = StyleSheet.create({
  toggle: { alignItems: 'center', justifyContent: 'center', width: SIZE, height: SIZE },
});
