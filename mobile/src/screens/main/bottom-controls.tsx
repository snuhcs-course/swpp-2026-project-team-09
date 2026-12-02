/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-17  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-18  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { color, onKey, radius, shadow, size } from '@/design-system';
import type { ActivePartyView } from '@/features/parties/adapter';
import { useActiveParty } from '@/features/parties/use-active-party';
import { BUTTON_ROW, MAP_CHIP, MAP_CHIP_WORDS } from './layout';

interface ButtonProps<Shown> {
  view: Shown;
  onPress: () => void;
}

interface BottomControlsProps {
  cardOpen: boolean;
  // "활성 파티": the room of the User's Party's Quest.
  onActiveParty: () => void;
}

// "활성 파티 · 응답 대기": the Party the User is in now, with the dot that says it is live and how many of its members
// share their position, on one line as wide as its words, in the measures of the "이어서" chip over it (P06-201).
function ActivePartyButton({ view, onPress }: ButtonProps<ActivePartyView>): ReactElement {
  return (
    <Pressable
      accessibilityLabel={`활성 파티 ${view.title} 열기`}
      accessibilityRole="button"
      hitSlop={(size.touchMin - MAP_CHIP.height) / 2}
      onPress={onPress}
      style={({ pressed }) => [styles.party, pressed && styles.partyPressed]}
      testID="active-party"
    >
      <View style={styles.live} />
      <Text numberOfLines={1} style={styles.partyTitle}>
        {`활성 파티 · ${view.line}`}
      </Text>
    </Pressable>
  );
}

// The row of buttons above the AI input (`MapBottom`): "활성 파티", shown only while the User is in a Party, which
// opens its room. The 편의기능 button at the row's right is `LayerControls`. While a card is open the row is not shown,
// as in the frame.
export function BottomControls({ cardOpen, onActiveParty }: BottomControlsProps): ReactElement | null {
  const party = useActiveParty();
  if (cardOpen || party === null) {
    return null;
  }
  return (
    <View style={styles.row}>
      <ActivePartyButton onPress={onActiveParty} view={party} />
    </View>
  );
}

const LIVE = 6;
const WORDS_GAP = 6;

const styles = StyleSheet.create({
  row: {
    position: 'absolute',
    right: BUTTON_ROW.right,
    bottom: BUTTON_ROW.bottom,
    left: BUTTON_ROW.left,
    flexDirection: 'row',
    alignItems: 'center',
    gap: BUTTON_ROW.gap,
    height: BUTTON_ROW.height,
    pointerEvents: 'box-none',
  },
  party: {
    flexDirection: 'row',
    flexShrink: 0,
    alignItems: 'center',
    gap: WORDS_GAP,
    ...MAP_CHIP,
    backgroundColor: color.snuBlue,
    boxShadow: shadow.floatKey,
  },
  partyPressed: { backgroundColor: color.snuBluePressed },
  live: {
    width: LIVE,
    height: LIVE,
    borderRadius: radius.full,
    backgroundColor: onKey.live,
    boxShadow: `0 0 0 2px ${onKey.liveRing}`,
  },
  partyTitle: { ...MAP_CHIP_WORDS, color: color.onPrimary },
});
