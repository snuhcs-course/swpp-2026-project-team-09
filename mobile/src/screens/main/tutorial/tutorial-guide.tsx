/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { LatLng } from '@/api/types';
import {
  color,
  font,
  Glass,
  Icon,
  iconOrFlag,
  type IconName,
  radius,
  size,
  space,
  tutorialCategoryTone,
} from '@/design-system';
import { kindOf, stepAt } from '@/features/tutorial/guide';
import { kickerOf } from '@/features/tutorial/rules';
import { useBackToClose } from '@/hooks/use-back-to-close';
import { ANSWER_TOP, listsTop } from '../layout';
import { GuideBubble } from './guide-bubble';
import { GuidePanel, type GuideShown } from './guide-panel';
import { useGuidePositions } from './guide-places';
import type { TutorialFlow } from './use-tutorial-flow';
import { WebLinks } from './web-links';

// A quest's guide on the map, in place of its window (the canvas's `MainTutorialCard1`–`6`, `MainTutorialMeal` and
// `MainTut*` boards): the bar at the top, in the place of the AI answer's time bar (P06 ticket 76), the bubble under it,
// and the steps' tabs at the bottom. The map behind draws the guide's places (`use-guide-map.ts`).

const BAR_BUTTON = 36;
const TILE = 34;
const BAR = 52;

export interface GuideActions {
  // 길찾기: the walking route to the place.
  onRoute: (place: { title: string; position: LatLng }) => void;
  // 어시스턴트에게 부탁: the guide closes and the chat opens with the words sent.
  onAsk: (words: string) => void;
}

type Shown = GuideShown;

function BarButton({ label, icon, onPress }: { label: string; icon: IconName; onPress: () => void }): ReactElement {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      hitSlop={(size.touchMin - BAR_BUTTON) / 2}
      onPress={onPress}
      style={styles.barButton}
    >
      <Icon color={icon === 'x' ? color.inkMuted : color.ink} name={icon} size={icon === 'x' ? 20 : 22} />
    </Pressable>
  );
}

// ‹ to the list, the quest's icon, "새내기 가이드 · {category}" over its title, which takes a second line when it needs
// one, the chosen kind's chip, 🌐 and ✕.
function Bar({ flow, quest, guide, view, tone, kicker }: Shown & { kicker: string }): ReactElement {
  const kind = kindOf(guide, view.kind);
  return (
    <Glass level="panel" style={styles.bar}>
      <BarButton icon="chevronLeft" label="새내기 가이드 목록으로" onPress={flow.backToList} />
      <View style={[styles.tile, { backgroundColor: tone.soft }]}>
        <Icon color={tone.ink} name={iconOrFlag(quest.icon)} size={20} />
      </View>
      <View style={styles.barWords}>
        <Text style={styles.barKicker}>{kicker}</Text>
        <Text style={styles.barTitle}>{quest.title}</Text>
      </View>
      {kind === null ? null : (
        <Pressable
          accessibilityLabel={`${kind.label} · 종류 다시 고르기`}
          accessibilityRole="button"
          onPress={() => {
            flow.chooseKind(null);
          }}
          style={[styles.kindChip, { backgroundColor: tone.soft }]}
        >
          <Icon color={tone.ink} name={iconOrFlag(kind.icon)} size={14} />
          <Text style={[styles.kindWords, { color: tone.ink }]}>{kind.label}</Text>
        </Pressable>
      )}
      <WebLinks links={quest.links} />
      <BarButton icon="x" label="닫기" onPress={flow.closeGuide} />
    </Glass>
  );
}

export function TutorialGuideOverlay({
  flow,
  onRoute,
  onAsk,
}: { flow: TutorialFlow } & GuideActions): ReactElement | null {
  const { guide: view, tutorial } = flow;
  const quest = view === null ? undefined : tutorial?.quests.find(({ key }) => key === view.key);
  const guide = quest?.guide;
  const positions = useGuidePositions(view !== null);
  const insets = useSafeAreaInsets();
  useBackToClose(guide !== undefined, flow.backToList);
  if (view === null || quest === undefined || guide === undefined || tutorial === undefined) {
    return null;
  }
  const shown: Shown = { flow, quest, guide, view, tone: tutorialCategoryTone };
  const step = stepAt(guide, view)?.step;
  const spot = step?.spots?.[view.spot];
  const place = spot === undefined ? step?.place : spot.place;
  return (
    <View
      style={[styles.overlay, { paddingTop: listsTop(insets.top), paddingBottom: Math.max(insets.bottom, space[6]) }]}
      testID="tutorial-guide"
    >
      <Bar {...shown} kicker={kickerOf(tutorial, quest)} />
      <GuideBubble
        guide={guide}
        onAsk={(words) => {
          flow.closeGuide();
          onAsk(words);
        }}
        onKind={flow.chooseKind}
        onRoute={() => {
          const position = place === undefined ? null : positions(place);
          if (position !== null) {
            onRoute({ title: spot?.name ?? step?.name ?? quest.title, position });
          }
        }}
        onSpot={flow.pickSpot}
        position={view}
        tone={shown.tone}
      />
      <View style={styles.fill} />
      <GuidePanel {...shown} />
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    gap: 10,
    paddingHorizontal: ANSWER_TOP.side,
    pointerEvents: 'box-none',
  },
  fill: { flex: 1, pointerEvents: 'none' },
  bar: {
    zIndex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    // Small, so that a title beside a kind's chip takes two lines, not three, at a width of 390.
    gap: space[1],
    minHeight: BAR,
    padding: 6,
    borderRadius: 20,
  },
  barButton: {
    alignItems: 'center',
    justifyContent: 'center',
    width: BAR_BUTTON,
    height: BAR_BUTTON,
    borderRadius: radius.md,
  },
  tile: { alignItems: 'center', justifyContent: 'center', width: TILE, height: TILE, borderRadius: 10 },
  barWords: { flex: 1, marginLeft: space[1] },
  barKicker: { fontFamily: font.bold, fontSize: 11, lineHeight: 14, letterSpacing: 0.1, color: color.inkMuted },
  barTitle: { fontFamily: font.bold, fontSize: 16, lineHeight: 21, color: color.ink },
  kindChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
    height: 30,
    paddingHorizontal: 10,
    borderRadius: radius.full,
  },
  kindWords: { fontFamily: font.bold, fontSize: 12, lineHeight: 16 },
});
