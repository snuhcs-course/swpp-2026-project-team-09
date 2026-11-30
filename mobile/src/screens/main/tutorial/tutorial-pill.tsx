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
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { color, font, Glass, Icon, radius, size, space, tutorialTone } from '@/design-system';
import { TUTORIAL_START } from '../layout';
import type { TutorialFlow } from './use-tutorial-flow';
import { showsPill } from '@/features/tutorial/rules';
import type { GuideSwitch } from '../layers';

// Where the 새내기 가이드 is turned on again, said once its chip's ✕ turned it off (P06 tickets 94, 124 and 148).
export const PILL_AWAY = '편의기능에서 다시 켤 수 있어요';

// The 편의기능 stack's 가이드 tile: the guide's layer, on while the chip is, one switch with the chip's ✕ (P06 ticket 148).
export function guideSwitchOf(flow: TutorialFlow): GuideSwitch {
  const on = showsPill(flow.tutorial);
  return { on, busy: flow.hiding, onPress: on ? flow.hidePill : flow.showPill };
}

const ROUND = 32;
const LINE = 20;
const HIDE = 36;
const SLOP = (size.touchMin - TUTORIAL_START.height) / 2;

// "새내기 가이드 ›" at the bottom left, above the row of buttons or in its place, while the guide's layer is on: a glass
// pill over the map with the compass on its round, which opens the list, and after a line its ✕, which turns the
// layer off on the account, as the 편의기능 stack's 가이드 tile does, saying in one line that the tile turns it on
// again (P06 tickets 76, 94, 124 and 148).
// Whether it shows is the main screen's (`showsPill`, and no card, chat or guide open).
export function TutorialPill({
  bottom,
  flow: { openList, hidePill, hiding },
}: {
  bottom: number;
  flow: Pick<TutorialFlow, 'openList' | 'hidePill' | 'hiding'>;
}): ReactElement {
  return (
    <View style={[styles.place, { bottom }]}>
      <Glass level="panel" style={styles.pill}>
        <Pressable
          accessibilityLabel="새내기 가이드 열기"
          accessibilityRole="button"
          hitSlop={{ top: SLOP, bottom: SLOP }}
          onPress={openList}
          style={({ pressed }) => [styles.open, pressed && styles.pressed]}
        >
          <View style={styles.round}>
            <Icon color={tutorialTone.ink} name="compass" size={16} />
          </View>
          <Text style={styles.words}>새내기 가이드</Text>
          <Icon color={color.inkFaint} name="chevronRight" size={14} />
        </Pressable>
        <View style={styles.line} />
        <Pressable
          accessibilityLabel="새내기 가이드 숨기기"
          accessibilityRole="button"
          accessibilityState={{ disabled: hiding, busy: hiding }}
          disabled={hiding}
          hitSlop={{ top: SLOP, right: size.touchMin - HIDE, bottom: SLOP }}
          onPress={hidePill}
          style={({ pressed }) => [styles.hide, pressed && styles.pressed]}
        >
          <Icon color={color.inkFaint} name="x" size={16} />
        </Pressable>
      </Glass>
    </View>
  );
}

const styles = StyleSheet.create({
  place: { position: 'absolute', left: TUTORIAL_START.left },
  pressed: { opacity: 0.6 },
  pill: { flexDirection: 'row', alignItems: 'center', height: TUTORIAL_START.height, borderRadius: radius.full },
  open: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    height: '100%',
    paddingRight: 14,
    paddingLeft: 6,
  },
  round: {
    alignItems: 'center',
    justifyContent: 'center',
    width: ROUND,
    height: ROUND,
    borderRadius: radius.full,
    backgroundColor: tutorialTone.round,
  },
  words: { fontFamily: font.bold, fontSize: 14, lineHeight: 20, color: tutorialTone.words },
  line: { width: 1, height: LINE, backgroundColor: color.border },
  hide: { alignItems: 'center', justifyContent: 'center', width: HIDE, height: '100%' },
});
