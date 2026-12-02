/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { router } from 'expo-router';
import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import type { Quest } from '@/api/types';
import { ButtonRow, color, font, type RowAction, space, text } from '@/design-system';
import { Text } from '@/design-system/scaled-text';
import { QUEST_BUTTON } from '@/features/map/route-words';
import { heldAlone } from '@/features/quests/adapter';
import { usePartyOn } from '../../me/party-on-button';
import type { Room } from '../layout';
import { ownTogetherOf, type QuestScene } from '../use-quest-scene';
import { type RecruitingScene, recruitingStepsOf } from '../use-recruiting-scene';
import { myUserId } from '@/auth/sign-in';
import { JoinInPlace } from './join-in-place';
import { PartySteps, Together } from './party-steps';
import { SceneFrame } from './scene-frame';

// The word that opens the room of the User's own 파티 or Quest from its scene, as from its map card.
export const MANAGE_WORDS = QUEST_BUTTON;

// What a screen reader says for the sheet's ✕.
const CLOSE_SCENE = '일정 닫기';

// The scene's actions for the User's own: 파티 활성화 as the room's, the main one at the right (none for a Quest taken
// alone, or a Party already on), and 퀘스트 보기, which opens the room, at its left; alone it is the main one (P05
// ticket 116).
function MineActions({ quest }: { quest: Quest }): ReactElement {
  const { action, sheets } = usePartyOn(quest.id, '파티 활성화');
  const manage = {
    label: MANAGE_WORDS,
    onPress: (): void => {
      router.push(`/room/${quest.id}`);
    },
  };
  return (
    <>
      {action === null ? <ButtonRow main={manage} size="bar" /> : <ButtonRow main={action} other={manage} size="bar" />}
      {sheets}
    </>
  );
}

// "일정 보기" on the map card of a Quest of the User's own opens its scene: the card's main action beside its own
// 길찾기, or its outlined one beside "퀘스트 보기". Beside it as the main, "완료" outlined on the left marks the Quest
// done (P06 ticket 190), which closes the card. On a recruiting 파티's card it opens that 파티's scene (`openRecruiting`)
// in place of 자세히 보기, the 모집글 still opening from the card's title (P06-206). The same words open a recruiting
// scene from the Assistant's answer.
export const SCHEDULE_WORDS = '일정 보기';

export const DONE_WORDS = '완료';

const QUEST_CARD = 'party:';

export function withSceneAction<Props extends { card: { id: string }; extra: RowAction | undefined }>(
  props: Props,
  scene: Pick<QuestScene, 'open' | 'owns'>,
  markDone?: (questId: string) => void,
  openRecruiting?: (questId: string) => void,
): Props & { side?: RowAction } {
  const { card, extra } = props;
  if (extra !== undefined || !card.id.startsWith(QUEST_CARD)) {
    return props;
  }
  const questId = card.id.slice(QUEST_CARD.length);
  if (!scene.owns(questId)) {
    return openRecruiting === undefined
      ? props
      : {
          ...props,
          extra: {
            label: SCHEDULE_WORDS,
            onPress: (): void => {
              openRecruiting(questId);
            },
          },
        };
  }
  const schedule = {
    label: SCHEDULE_WORDS,
    onPress: (): void => {
      scene.open(questId, true);
    },
  };
  if (markDone === undefined) {
    return { ...props, extra: schedule };
  }
  const done = {
    label: DONE_WORDS,
    onPress: (): void => {
      markDone(questId);
    },
  };
  return { ...props, extra: schedule, side: done };
}

interface QuestSceneFrameProps {
  scene: QuestScene;
  room: Room;
  onHeight: (height: number) => void;
  onBarHeight: (height: number) => void;
}

// A Quest of the User's own as its party scene (`SceneFrame`): its title, every step, who is in, and the actions of
// one's own. The scene changes nothing; the room does.
export function QuestSceneFrame({ scene, room, onHeight, onBarHeight }: QuestSceneFrameProps): ReactElement | null {
  const { quest, steps, step, close } = scene;
  if (quest === null) {
    return null;
  }
  const together = ownTogetherOf(quest, myUserId());
  return (
    <SceneFrame
      actions={<MineActions quest={quest} />}
      closeLabel={CLOSE_SCENE}
      gatheringAt={null}
      kicker={heldAlone(quest) ? '내 퀘스트' : '내 파티'}
      onBarHeight={onBarHeight}
      onClose={close}
      onHeight={onHeight}
      questId={quest.id}
      room={room}
      sceneId={quest.id}
      steps={steps}
      testID="quest-scene"
    >
      <View style={styles.card} testID="quest-scene-card">
        <Text style={styles.title}>{quest.title}</Text>
        <PartySteps focused={step} steps={steps} title={quest.title} />
        {together === null ? null : <Together {...together} />}
      </View>
    </SceneFrame>
  );
}

// What a screen reader says for a recruiting scene's ✕.
const CLOSE_RECRUITING = '파티 닫기';

interface RecruitingSceneFrameProps {
  scene: RecruitingScene;
  room: Room;
  onHeight: (height: number) => void;
  onBarHeight: (height: number) => void;
}

// A recruiting 파티 from the Assistant's answer as its party scene: its steps, its Leader and how many are in, and
// 참여하기 (참여 신청 for an Approval Quest), which joins in place (`JoinInPlace`).
export function RecruitingSceneFrame(props: RecruitingSceneFrameProps): ReactElement | null {
  const { scene, room, onHeight, onBarHeight } = props;
  const { quest, step, close } = scene;
  if (quest === null) {
    return null;
  }
  const steps = recruitingStepsOf(quest);
  return (
    <SceneFrame
      actions={<JoinInPlace quest={quest} />}
      closeLabel={CLOSE_RECRUITING}
      gatheringAt={null}
      kicker={`${quest.leader.name}의 파티`}
      onBarHeight={onBarHeight}
      onClose={close}
      onHeight={onHeight}
      questId={quest.id}
      room={room}
      sceneId={quest.id}
      steps={steps}
      testID="recruiting-scene"
    >
      <View style={styles.card} testID="recruiting-scene-card">
        <Text style={styles.title}>{quest.title}</Text>
        <PartySteps focused={step} steps={steps} title={quest.title} />
        <Together capacity={quest.capacity} count={quest.holderCount} holders={[quest.leader]} />
      </View>
    </SceneFrame>
  );
}

interface SceneFramesProps {
  scene: QuestScene;
  recruiting: RecruitingScene;
  room: Room;
  onHeight: (height: number) => void;
  onBarHeight: (height: number) => void;
}

// The scene of a Quest of the User's own or of a recruiting 파티, whichever is shown.
export function SceneFrames({ scene, recruiting, ...frame }: SceneFramesProps): ReactElement | null {
  if (scene.shown) {
    return <QuestSceneFrame {...frame} scene={scene} />;
  }
  return recruiting.shown ? <RecruitingSceneFrame {...frame} scene={recruiting} /> : null;
}

const styles = StyleSheet.create({
  card: { gap: space[3] },
  title: { ...text.title, fontFamily: font.bold, color: color.ink },
});
