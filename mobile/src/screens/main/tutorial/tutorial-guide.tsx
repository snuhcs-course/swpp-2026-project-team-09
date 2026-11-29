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
import type { LatLng } from '@/api/types';
import {
  Button,
  color,
  font,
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
import { GuideBody } from './guide-bubble';
import { type GuideShown, GuideSteps } from './guide-panel';
import { useGuidePositions } from './guide-places';
import type { TutorialFlow } from './use-tutorial-flow';
import { type GuideQuest, questMakingOf } from './use-guide-quest';
import { WebLinks } from './web-links';

// A quest's guide on the map, in place of its window (the canvas's `MainTutorialCard1`–`6`, `MainTutorialMeal` and
// `MainTut*` boards), in the answer frame's two cards (`guide-frame.tsx`, P06 ticket 94): its bar and its steps' tabs in
// the top card, what the step says in the frame's card. The map between them draws the guide's places
// (`use-guide-map.ts`).

const BAR_BUTTON = 36;
const TILE = 34;
const BAR = 52;

export interface GuideActions {
  // 길찾기: the walking route to the place.
  onRoute: (place: { title: string; position: LatLng }) => void;
  // AI로 예약 or AI로 반납: the guide closes and the chat opens with the words sent.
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
    <View style={styles.bar}>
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
    </View>
  );
}

// The guide on screen, with the quest it is of: null while none is open, or its quest has no guide.
export function useShownGuide(flow: TutorialFlow): Shown | null {
  const { guide: view, tutorial } = flow;
  const quest = view === null ? undefined : tutorial?.quests.find(({ key }) => key === view.key);
  const guide = quest?.guide;
  if (view === null || quest === undefined || guide === undefined) {
    return null;
  }
  return { flow, quest, guide, view, tone: tutorialCategoryTone };
}

// The quest's top card: its bar, and its steps' tabs unless it is folded to the bar alone.
export function GuideItemTop({ shown, folded }: { shown: Shown; folded: boolean }): ReactElement {
  const tutorial = shown.flow.tutorial;
  return (
    <>
      <Bar {...shown} kicker={tutorial === undefined ? '새내기 가이드' : kickerOf(tutorial, shown.quest)} />
      {folded ? null : <GuideSteps {...shown} />}
    </>
  );
}

// What the step shown says, in the frame's card: 길찾기 draws the way to its place, or the spot's; AI로 예약
// closes the guide and sends its words. Under it 퀘스트에 넣기 makes the quest a Quest of the User's own, and then says
// it did (P06 ticket 94).
export function GuideItemBody({
  shown,
  onRoute,
  onAsk,
  toQuests,
}: { shown: Shown; toQuests: GuideQuest } & GuideActions): ReactElement {
  const { flow, guide, view, quest } = shown;
  const positions = useGuidePositions(true);
  const step = stepAt(guide, view)?.step;
  const spot = step?.spots?.[view.spot];
  const place = spot === undefined ? step?.place : spot.place;
  const added = toQuests.added.has(quest.key);
  return (
    <View style={styles.body}>
      <GuideBody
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
      <Button
        disabled={added || toQuests.adding !== null}
        full
        label={added ? '퀘스트에 넣었어요' : '퀘스트에 넣기'}
        onPress={() => {
          toQuests.add(quest.key, questMakingOf(shown, positions));
        }}
      >
        {added ? '퀘스트에 넣었어요' : '퀘스트에 넣기'}
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { gap: space[3] },
  bar: {
    zIndex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    // Small, so that a title beside a kind's chip takes two lines, not three, at a width of 390.
    gap: space[1],
    minHeight: BAR,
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
