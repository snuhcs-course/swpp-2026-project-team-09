/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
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
import { GuideBubble } from './guide-bubble';
import { GuidePanel, type GuideShown } from './guide-panel';
import { useGuidePositions } from './guide-places';
import type { TutorialFlow } from './use-tutorial-flow';
import { WebLinks } from './web-links';

// A quest's guide on the map, in place of its sheet (the canvas's `MainTutorialCard1`–`6`, `MainTutorialMeal` and
// `MainTut*` boards): the bar at the top, the bubble under it, and the panel of steps at the bottom. The map behind
// draws the guide's places (`use-guide-map.ts`).

const BAR_BUTTON = 40;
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

// ← to the list, the quest's icon, "새내기 튜토리얼 · {category} · n/N" over its title, which takes a second line when
// it needs one, the chosen kind's chip, 🌐 and ✕.
function Bar({ flow, quest, guide, view, tone, kicker }: Shown & { kicker: string }): ReactElement {
  const kind = kindOf(guide, view.kind);
  return (
    <Glass level="panel" style={styles.bar}>
      <BarButton icon="chevronLeft" label="튜토리얼 목록으로" onPress={flow.backToList} />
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
  useBackToClose(guide !== undefined, flow.closeGuide);
  if (view === null || quest === undefined || guide === undefined || tutorial === undefined) {
    return null;
  }
  const shown: Shown = { flow, quest, guide, view, tone: tutorialCategoryTone };
  const step = stepAt(guide, view)?.step;
  const spot = step?.spots?.[view.spot];
  const place = spot === undefined ? step?.place : spot.place;
  return (
    <View style={styles.overlay}>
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
    paddingTop: space[2],
    paddingHorizontal: space[3],
    paddingBottom: space[4],
    pointerEvents: 'box-none',
  },
  fill: { flex: 1, pointerEvents: 'none' },
  bar: {
    zIndex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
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
  barWords: { flex: 1 },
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
