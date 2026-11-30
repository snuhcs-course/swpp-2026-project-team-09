/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useIsFocused } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ErrorState, LoadingState, space } from '@/design-system';
import { useBackToClose } from '@/hooks/use-back-to-close';
import type { Room } from '../layout';
import { FrameCard } from '../answer/frame-card';
import type { Level } from '../answer/card-levels';
import { GuideTopCard } from './guide-top-card';
import { GuideItemBody, GuideItemTop, type GuideActions, useShownGuide } from './tutorial-guide';
import { ListBody, ListTop } from './tutorial-list';
import { type GuideQuest, useGuideQuest } from './use-guide-quest';
import type { TutorialFlow } from './use-tutorial-flow';

interface GuideFrameProps extends GuideActions {
  flow: TutorialFlow;
  room: Room;
}

// The guide's camera fits its places over the card's middle step (`guideFitInsets`), so its height goes nowhere.
const NO_HEIGHT = (): void => undefined;

// What the frame shows: the list on its category, a quest's guide, or nothing.
function openOf(flow: TutorialFlow): 'list' | 'guide' | null {
  if (flow.guide !== null) {
    return 'guide';
  }
  return flow.list === null ? null : 'list';
}

// What the frame's card holds: the list's quests, or while the content is not there what it says of that, or the
// step of the quest shown.
function CardContent({
  flow,
  open,
  shown,
  onRoute,
  onAsk,
  toQuests,
}: GuideActions & {
  flow: TutorialFlow;
  toQuests: GuideQuest;
  open: 'list' | 'guide';
  shown: ReturnType<typeof useShownGuide>;
}): ReactElement | null {
  const { tutorial, list } = flow;
  if (open === 'guide') {
    return shown === null ? null : <GuideItemBody onAsk={onAsk} onRoute={onRoute} shown={shown} toQuests={toQuests} />;
  }
  if (tutorial === undefined) {
    return flow.failed ? <ErrorState onRetry={flow.retry} /> : <LoadingState />;
  }
  return <ListBody flow={flow} list={list} tutorial={tutorial} />;
}

// The 새내기 가이드 in the answer frame's two cards (the user's choice of 2026-11-30, P06 ticket 94), the map between
// them: at the top, where the User is, folding to one line by its grip (`GuideTopCard`); at the bottom, the frame's own
// card (`FrameCard`, as a made Quest's card stands outside the chat) with what there is to read, lowered or raised as an
// answer's is. The list has its title and categories at the top and the category's quests below; a quest has its title
// and steps at the top and the step's place, facts and buttons below. Android's back button goes from a quest to the
// list and from the list to the map.
export function GuideFrame({ flow, room, onRoute, onAsk }: GuideFrameProps): ReactElement | null {
  const open = openOf(flow);
  const shown = useShownGuide(flow);
  const toQuests = useGuideQuest();
  const { bottom } = useSafeAreaInsets();
  const [folded, setFolded] = useState(false);
  const [level, setLevel] = useState<Level>('mid');
  const key = open === 'guide' ? (flow.guide?.key ?? null) : open;
  useEffect(() => {
    setFolded(false);
    setLevel('mid');
  }, [key]);
  // Android's back button is the guide's only while the map's tab is in front (`use-back-to-close.ts`).
  const focused = useIsFocused();
  useBackToClose(focused && open === 'list', flow.closeList);
  useBackToClose(focused && open === 'guide' && shown !== null, flow.backToList);
  if (open === null) {
    return null;
  }
  const tutorial = flow.tutorial;
  return (
    <View
      accessibilityLabel={open === 'list' ? '새내기 가이드' : undefined}
      style={styles.frame}
      testID="tutorial-guide"
    >
      <FrameCard
        barRoom={bottom + space[4]}
        onHeight={NO_HEIGHT}
        raising={{ level, setLevel }}
        stageHeight={room.stage?.height ?? null}
        testID="guide-card"
      >
        <CardContent flow={flow} onAsk={onAsk} onRoute={onRoute} open={open} shown={shown} toQuests={toQuests} />
      </FrameCard>
      {open === 'list' ? (
        <GuideTopCard folded={folded} label="새내기 가이드" onFold={setFolded}>
          <ListTop flow={flow} folded={folded} tutorial={tutorial} />
        </GuideTopCard>
      ) : null}
      {open === 'guide' && shown !== null ? (
        <GuideTopCard folded={folded} label={shown.quest.title} onFold={setFolded}>
          <GuideItemTop folded={folded} shown={shown} />
        </GuideTopCard>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { ...StyleSheet.absoluteFill, pointerEvents: 'box-none' },
});
