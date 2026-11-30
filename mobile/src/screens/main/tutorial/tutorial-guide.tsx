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
import type { TutorialAction } from '@/api/tutorial-types';
import type { LatLng } from '@/api/types';
import { color, font, Icon, iconOrFlag, radius, size, space, tutorialCategoryTone } from '@/design-system';
import { kindOf, stepAt } from '@/features/tutorial/guide';
import { Actions } from './guide-actions';
import { GuideBody, stepActionsOf } from './guide-bubble';
import { LinkButton, RouteRow } from './guide-parts';
import { type GuideShown, GuideSteps } from './guide-panel';
import { useGuidePositions } from './guide-places';
import type { TutorialFlow } from './use-tutorial-flow';
import { type GuideQuest, questMakingOf } from './use-guide-quest';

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

// The one button of the step shown that stands beside 퀘스트에 넣기 in the footer: its first (the audit of
// 2026-11-30: at most two equal cells).
function footerActionOf({ guide, view }: Shown): TutorialAction | undefined {
  return stepActionsOf(guide, view)[0];
}

// The page's sites as link rows at the end of the sheet: the step's other links, then the quest's own sites, each
// once, and none that the footer or the step's own link button already shows.
function linksOf(shown: Shown): { words: string; url: string }[] {
  const { quest, guide, view } = shown;
  const footer = footerActionOf(shown);
  const ownLink = stepAt(guide, view)?.step.link;
  const shownUrls = new Set([
    ...(footer?.kind === 'link' ? [footer.url] : []),
    ...(ownLink === undefined ? [] : [ownLink.url]),
  ]);
  const stepLinks = stepActionsOf(guide, view).flatMap((action) =>
    action.kind === 'link' ? [{ words: action.words, url: action.url }] : [],
  );
  const all = [...stepLinks, ...quest.links.map(({ label, url }) => ({ words: label, url }))];
  return all.filter(({ url }, at) => !shownUrls.has(url) && all.findIndex((one) => one.url === url) === at);
}

// The quest's head in the sheet's head row, left of ✕: ‹ to the list and its title on one line cut by the width (the
// audit of 2026-11-30: no category word, and the sites in the sheet).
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

// 길찾기 of the step shown: the walking route to its place, or its spot's, named as the guide names it.
function useRouteOf(shown: Shown, onRoute: GuideActions['onRoute']): { go: () => void; place: string } {
  const { guide, view, quest } = shown;
  const positions = useGuidePositions(true);
  const step = stepAt(guide, view)?.step;
  const spot = step?.spots?.[view.spot];
  const place = spot === undefined ? step?.place : spot.place;
  const title = spot?.name ?? step?.name ?? quest.title;
  return {
    place: title,
    go: () => {
      const position = place === undefined ? null : positions(place);
      if (position !== null) {
        onRoute({ title, position });
      }
    },
  };
}

// What the sheet holds of a quest: its step tabs, the chosen kind's chip, what the step shown says, 길찾기 when the
// footer's cell holds another button of the step, and its sites.
export function GuideItemBody({ shown, onRoute }: { shown: Shown; onRoute: GuideActions['onRoute'] }): ReactElement {
  const { flow, guide, view, tone } = shown;
  const route = useRouteOf(shown, onRoute);
  const routeRow = stepActionsOf(guide, view)
    .slice(1)
    .some(({ kind }) => kind === 'route');
  return (
    <View style={styles.body}>
      <GuideSteps {...shown} />
      <KindChip shown={shown} />
      <GuideBody guide={guide} onKind={flow.chooseKind} onSpot={flow.pickSpot} position={view} tone={tone} />
      {routeRow ? <RouteRow onPress={route.go} place={route.place} /> : null}
      {linksOf(shown).map(({ words, url }) => (
        <LinkButton key={url} url={url} words={words} />
      ))}
    </View>
  );
}

// The quest's buttons over the sheet's bottom: the step's first, or its spot's (길찾기 draws the way to its place; AI로
// 예약 closes the guide and sends its words), then 퀘스트에 넣기, which makes the quest a Quest of the User's own and then
// says it did.
export function GuideItemActions({
  shown,
  onRoute,
  onAsk,
  toQuests,
}: { shown: Shown; toQuests: GuideQuest } & GuideActions): ReactElement {
  const { flow, quest, tone } = shown;
  const positions = useGuidePositions(true);
  const route = useRouteOf(shown, onRoute);
  const added = toQuests.added.has(quest.key);
  const first = footerActionOf(shown);
  return (
    <Actions
      actions={first === undefined ? [] : [first]}
      onAsk={(words) => {
        flow.closeGuide();
        onAsk(words);
      }}
      onRoute={route.go}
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
