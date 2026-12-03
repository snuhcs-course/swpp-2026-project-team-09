/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-01  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-18  Opus 5.5   prompted by TaeHyun79
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import {
  color,
  Icon,
  MAP_CHIP_MARK,
  MAP_CHIP_SLOP_Y,
  MapChip,
  type MapChipLook,
  size,
  tutorialTone,
} from '@/design-system';
import { TUTORIAL_START } from '../layout';
import type { TutorialFlow } from './use-tutorial-flow';
import type { GuideSwitch } from '../layers';

// Where the 새내기 가이드 is turned on again, said once its chip's ✕ turned it off (P06 tickets 94, 124 and 164).
export const PILL_AWAY = '편의기능에서 다시 켤 수 있어요';

// The 편의기능 stack's 가이드 tile: the guide's layer, on while the chip is, one switch with the chip's ✕ (P06 ticket 164).
export function guideSwitchOf(flow: TutorialFlow): GuideSwitch {
  const on = flow.layerOn;
  return { on, busy: flow.hiding, onPress: on ? flow.hidePill : flow.showPill };
}

const HIDE = 32;

// Glass with the guide's rose line and compass, and its words in ink (P06-208).
const LOOK: MapChipLook = {
  ground: null,
  line: tutorialTone.round,
  words: tutorialTone.words,
  pressed: tutorialTone.round,
};

// "새내기 가이드 ›" at the bottom left, above the row of buttons or in its place, while the guide's layer is on: a map
// chip of glass with the compass, which opens the list, and after a line its ✕, which turns the layer off on the
// account, as the 편의기능 stack's 가이드 tile does, saying in one line that the tile turns it on again (P06 tickets 76,
// 94, 124 and 164, P06-208).
// Whether it shows is the main screen's (`showsPill`, and no card, chat or guide open).
export function TutorialPill({
  bottom,
  flow: { openList, hidePill, hiding },
}: {
  bottom: number;
  flow: Pick<TutorialFlow, 'openList' | 'hidePill' | 'hiding'>;
}): ReactElement {
  return (
    <MapChip
      accessibilityLabel="새내기 가이드 열기"
      end={
        <Pressable
          accessibilityLabel="새내기 가이드 숨기기"
          accessibilityRole="button"
          accessibilityState={{ disabled: hiding, busy: hiding }}
          disabled={hiding}
          hitSlop={{ top: MAP_CHIP_SLOP_Y, right: size.touchMin - HIDE, bottom: MAP_CHIP_SLOP_Y }}
          onPress={hidePill}
          style={({ pressed }) => [styles.hide, pressed && styles.pressed]}
        >
          <Icon color={color.inkFaint} name="x" size={MAP_CHIP_MARK} />
        </Pressable>
      }
      lead={{ icon: 'compass', color: tutorialTone.ink }}
      look={LOOK}
      more={{ color: color.inkFaint }}
      onPress={openList}
      place={[styles.place, { bottom }]}
      testID="tutorial-pill"
      words="새내기 가이드"
    />
  );
}

const styles = StyleSheet.create({
  place: { position: 'absolute', left: TUTORIAL_START.left },
  pressed: { opacity: 0.6 },
  hide: { alignItems: 'center', justifyContent: 'center', width: HIDE, height: '100%' },
});
