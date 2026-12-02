/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-22  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-17  Opus 5.5   prompted by fyoon46
 * 2026-11-19  Opus 5.5   prompted by fyoon46
 * 2026-11-20  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by TaeHyun79
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { router, useIsFocused } from 'expo-router';
import { type ReactElement, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ErrorState, FullScreenPanel, LoadingState, space, useToast, useToastAbove } from '@/design-system';
import { PARTY_GONE } from '@/features/notifications/address';
import { heldAlone } from '@/features/quests/adapter';
import type { RoomView } from '@/features/quests/room-adapter';
import { endBody, ROOM_WORDS } from '@/features/quests/room-words';
import { useRoom } from '@/features/quests/use-room';
import { useWalkingTimes } from '@/features/quests/use-walking-times';
import { ActivationBar, showsActivation } from './activation-box';
import { type Ask, ConfirmSheet } from './confirm-sheet';
import { InvitationsSection, MembersSection, RequestsSection, type Typing } from './people-sections';
import { PlanSection } from './plan-section';
import { Head, SettingsRow } from './room-head';
import { InviteRow } from './room-invite';
import { TextRow } from './text-row';
import { type RoomActions, useRoomActions } from './use-room-actions';
import { noticePlace } from '../notice-place';

// Back to where the room was opened from, or to the map when it was the first screen.
function leaveRoom(): void {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/main');
  }
}

function partyOf(room: RoomView): 'leads' | 'member' | 'none' {
  if (room.activation.state !== 'in') {
    return 'none';
  }
  return room.activation.leadsParty ? 'leads' : 'member';
}

// The question before 파티 나가기 or 퀘스트 없애기 (`ROOM_WORDS`). The Leader's says what removing does, the same for every kind,
// and either adds that sharing stops while the Quest's Party is switched on.
function goingAsk(room: RoomView, actions: RoomActions, onLeft: () => void): Ask {
  const party = partyOf(room);
  const switchedOn = room.leads ? room.activation.state !== 'none' : party !== 'none';
  const live = switchedOn ? ' 활성화 중이라 위치 공유도 바로 멈춰요.' : '';
  const leave = (left: boolean): void => {
    if (left) {
      onLeft();
    }
  };
  if (room.leads || heldAlone(room.quest)) {
    return {
      title: ROOM_WORDS.endAsk,
      body: `${endBody(room.quest.holders.length - 1, room.hasPost)}${live}`,
      confirm: ROOM_WORDS.end,
      danger: true,
      onConfirm: () => void actions.endQuest(room.quest.id, party).then(leave),
    };
  }
  return {
    title: ROOM_WORDS.leaveAsk,
    body: `${ROOM_WORDS.leaveBody}${live}`,
    confirm: ROOM_WORDS.leave,
    danger: true,
    onConfirm: () => void actions.leaveQuest(room.quest.id, party).then(leave),
  };
}

// A Quest the User no longer holds closes its room, unless the User just left it here. The signed-in layout's
// `GoneQuestsWatch` tells it, once, whichever screen is shown, of a Quest the room showed. One gone before the room
// could show it, as one opened from its news in 알림 or its push, the room tells itself.
function useCloseWhenGone(gone: boolean, room: RoomView | undefined, left: { current: boolean }): void {
  const showToast = useToast();
  // Whether the room ever showed its Quest: `useRoom` gives no room once a read of it fails, the shown one included.
  const shown = useRef(false);
  if (room !== undefined) {
    shown.current = true;
  }
  useEffect(() => {
    if (gone && !left.current) {
      left.current = true;
      if (!shown.current) {
        showToast(PARTY_GONE, { icon: 'failure' });
      }
      leaveRoom();
    }
  }, [gone, left, showToast]);
}

// The page's last row, the shared danger row: 파티 나가기 for a member, 퀘스트 없애기 for the Leader of every kind
// (`ROOM_WORDS`), in the scroll: the one pinned action is 파티 활성화 (P06 ticket 90).
function EndRow({ room, onPress }: { room: RoomView; onPress: () => void }): ReactElement {
  const leaves = !room.leads && !heldAlone(room.quest);
  return (
    <TextRow icon={leaves ? 'userMinus' : 'trash'} onPress={onPress} testID="room-end" tone="danger">
      {leaves ? ROOM_WORDS.leave : ROOM_WORDS.end}
    </TextRow>
  );
}

interface BodyProps {
  room: RoomView;
  actions: RoomActions;
  // The room is in front: only then are the members' walking routes asked.
  open: boolean;
  typing: Typing;
  onEnd: () => void;
}

// The frame's order: the head, 일정, 파티 설정, 신청, 멤버 with "+ 친구 초대", 초대 중, and the quiet end. A Quest
// taken alone has no Party to switch on, which would show it to Friends, and no 멤버, as the User is its one Holder:
// its "+ 친구 초대" stands alone.
function Body({ room, actions, open, typing, onEnd }: BodyProps): ReactElement {
  const walks = useWalkingTimes(room, open);
  const party = !heldAlone(room.quest);
  return (
    <View style={styles.body}>
      <Head room={room} />
      <PlanSection actions={actions} room={room} />
      {room.quest.classQuest ? null : <SettingsRow room={room} />}
      <RequestsSection actions={actions} room={room} />
      {party ? (
        <MembersSection actions={actions} room={room} typing={typing} walks={walks} />
      ) : (
        <InviteRow room={room} />
      )}
      <InvitationsSection actions={actions} room={room} />
      <EndRow onPress={onEnd} room={room} />
    </View>
  );
}

// The notice's bottom over the pinned bar, `barHeight` high, with its padding and its line; null while none is pinned.
function noticeOverBar(barHeight: number | null): number {
  return noticePlace({ kind: 'footer', height: barHeight === null ? 0 : barHeight + space[3] + space[4] + 1 }, 0)
    .bottom;
}

// A Quest's room, the frame's `PartyDetail`: what the Holders plan, who comes and whether the Quest's Party runs.
export function RoomScreen({ questId }: { questId: string }): ReactElement {
  const { data: room, isPending, refetch, gone } = useRoom(questId);
  const actions = useRoomActions();
  const [ask, setAsk] = useState<Ask | null>(null);
  // Here and not in the section, which a failed refetch takes away with the rest of the body.
  const typing = useState<string | null>(null);
  const left = useRef(false);
  const open = useIsFocused();
  useCloseWhenGone(gone, room, left);
  // The pinned bar's height, its padding and its line: a toast stands above it.
  const [barHeight, setBarHeight] = useState(0);
  const pinned = room !== undefined && !heldAlone(room.quest) && showsActivation(room);
  useToastAbove(noticeOverBar(pinned ? barHeight : null), open && pinned);
  const onLeft = (): void => {
    left.current = true;
    leaveRoom();
  };
  return (
    <FullScreenPanel
      footer={
        pinned ? <ActivationBar actions={actions} onAsk={setAsk} onHeight={setBarHeight} room={room} /> : undefined
      }
      footerHidesForKeyboard
      leave={{ kind: 'back', onPress: leaveRoom }}
      title={room === undefined ? '' : ROOM_WORDS.title}
    >
      {room === undefined ? null : (
        <Body
          actions={actions}
          onEnd={() => {
            setAsk(goingAsk(room, actions, onLeft));
          }}
          open={open}
          room={room}
          typing={typing}
        />
      )}
      {room === undefined && isPending ? <LoadingState /> : null}
      {room === undefined && !isPending && !gone ? <ErrorState onRetry={refetch} /> : null}
      <ConfirmSheet
        ask={ask}
        label="확인"
        onClose={() => {
          setAsk(null);
        }}
      />
    </FullScreenPanel>
  );
}

const styles = StyleSheet.create({
  body: { gap: space[6], paddingTop: space[5], paddingHorizontal: space[4], paddingBottom: space[6] },
});
