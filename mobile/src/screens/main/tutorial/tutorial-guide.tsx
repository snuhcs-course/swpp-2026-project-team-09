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
import { color, font, Icon, iconOrFlag, radius, size, space, tutorialCategoryTone } from '@/design-system';
import { kindOf, stepAt } from '@/features/tutorial/guide';
import { Actions } from './guide-actions';
import { GuideBody, stepActionsOf } from './guide-bubble';
import { type GuideShown, GuideSteps } from './guide-panel';
import { useGuidePositions } from './guide-places';
import type { TutorialFlow } from './use-tutorial-flow';
import { type GuideQuest, questMakingOf } from './use-guide-quest';
import { WebLinks } from './web-links';

// A quest's guide on the map, in place of its window (the canvas's `MainTutorialCard1`–`6`, `MainTutorialMeal` and
// `MainTut*` boards), in the guide's one sheet (`guide-frame.tsx`, P06 ticket 94): its head in the sheet's head row,
// its step tabs and what the step says in the sheet, its buttons over the sheet's bottom. The map draws the guide's
// places (`use-guide-map.ts`).

const BACK = 36;

export interface GuideActions {
  // 길찾기: the walking route to the place.
  onRoute: (place: { title: string; position: LatLng }) => void;
  // AI로 예약 or AI로 반납: the guide closes and the chat opens with the words sent.
  onAsk: (words: string) => void;
}

type Shown = GuideShown;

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

// The quest's sites that the page shows in 🌐: those the step shown does not offer as its own button, so that a link
// shows once on a page (the user's phone check of 2026-11-30).
function sitesOf({ quest, guide, view }: Shown): Shown['quest']['links'] {
  const offered = new Set(stepActionsOf(guide, view).flatMap((action) => (action.kind === 'link' ? [action.url] : [])));
  return quest.links.filter(({ url }) => !offered.has(url));
}

// The quest's head in the sheet's head row, left of ✕: ‹ to the list, its title on one line cut by the width, and 🌐
// for its other sites (the user's phone check of 2026-11-30: no category word).
export function GuideItemHead({ shown }: { shown: Shown }): ReactElement {
  const { flow, quest } = shown;
  return (
    <View style={styles.head}>
      <Pressable
        accessibilityLabel="새내기 가이드 목록으로"
        accessibilityRole="button"
        hitSlop={(size.touchMin - BACK) / 2}
        onPress={flow.backToList}
        style={styles.back}
      >
        <Icon color={color.ink} name="chevronLeft" size={22} />
      </Pressable>
      <Text accessibilityRole="header" numberOfLines={1} style={styles.title}>
        {quest.title}
      </Text>
      <WebLinks links={sitesOf(shown)} />
    </View>
  );
}

// The chosen kind's chip, whose press offers the kinds again.
function KindChip({ shown }: { shown: Shown }): ReactElement | null {
  const { flow, guide, view, tone } = shown;
  const kind = kindOf(guide, view.kind);
  if (kind === null) {
    return null;
  }
  return (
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
  );
}

// What the sheet holds of a quest: its step tabs, the chosen kind's chip, and what the step shown says.
export function GuideItemBody({ shown }: { shown: Shown }): ReactElement {
  const { flow, guide, view, tone } = shown;
  return (
    <View style={styles.body}>
      <GuideSteps {...shown} />
      <KindChip shown={shown} />
      <GuideBody guide={guide} onKind={flow.chooseKind} onSpot={flow.pickSpot} position={view} tone={tone} />
    </View>
  );
}

// The quest's buttons over the sheet's bottom: the step's, or its spot's (길찾기 draws the way to its place; AI로 예약
// closes the guide and sends its words), then 퀘스트에 넣기, which makes the quest a Quest of the User's own and then
// says it did.
export function GuideItemActions({
  shown,
  onRoute,
  onAsk,
  toQuests,
}: { shown: Shown; toQuests: GuideQuest } & GuideActions): ReactElement {
  const { flow, guide, view, quest, tone } = shown;
  const positions = useGuidePositions(true);
  const step = stepAt(guide, view)?.step;
  const spot = step?.spots?.[view.spot];
  const place = spot === undefined ? step?.place : spot.place;
  const added = toQuests.added.has(quest.key);
  return (
    <Actions
      actions={stepActionsOf(guide, view)}
      onAsk={(words) => {
        flow.closeGuide();
        onAsk(words);
      }}
      onRoute={() => {
        const position = place === undefined ? null : positions(place);
        if (position !== null) {
          onRoute({ title: spot?.name ?? step?.name ?? quest.title, position });
        }
      }}
      primary={{
        words: added ? '퀘스트에 넣었어요' : '퀘스트에 넣기',
        disabled: added || toQuests.adding !== null,
        onPress: () => {
          toQuests.add(quest.key, questMakingOf(shown, positions));
        },
      }}
      tone={tone}
    />
  );
}

const styles = StyleSheet.create({
  head: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space[1], minWidth: 0 },
  back: {
    alignItems: 'center',
    justifyContent: 'center',
    width: BACK,
    height: BACK,
    marginLeft: -space[2],
    borderRadius: radius.md,
  },
  title: { flexShrink: 1, fontFamily: font.bold, fontSize: 17, lineHeight: 24, color: color.ink },
  body: { gap: space[3] },
  kindChip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
    height: 26,
    paddingHorizontal: 10,
    borderRadius: radius.full,
  },
  kindWords: { fontFamily: font.bold, fontSize: 12, lineHeight: 16 },
});
