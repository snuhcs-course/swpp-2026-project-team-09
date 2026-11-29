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
 ******************************************************************************/

import { router, useIsFocused } from 'expo-router';
import { type ReactElement, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import {
  color,
  ErrorState,
  font,
  FullScreenPanel,
  Icon,
  LoadingState,
  space,
  StepRound,
  useToast,
  useToastAbove,
} from '@/design-system';
import { PARTY_GONE } from '@/features/notifications/address';
import { heldAlone } from '@/features/quests/adapter';
import { KIND_WORDS } from '@/features/quests/kind-words';
import type { RoomView } from '@/features/quests/room-adapter';
import { useRoom } from '@/features/quests/use-room';
import { useWalkingTimes } from '@/features/quests/use-walking-times';
import { PostHost } from '../party/post-content';
import { ActivationBar, showsActivation } from './activation-box';
import { type Ask, ConfirmSheet } from './confirm-sheet';
import { InvitationsSection, MembersSection, RequestsSection, type Typing } from './people-sections';
import { PlanSection } from './plan-section';
import { RoomEvent } from './room-event';
import { InviteRow } from './room-invite';
import { TextRow } from './text-row';
import { type RoomActions, useRoomActions } from './use-room-actions';

// Back to where the room was opened from, or to the map when it was the first screen.
function leaveRoom(): void {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/main');
  }
}

// The room's own kind word over its title: 혼자 for a Quest taken alone, else 비공개 파티 or 공개 파티.
function kindOf(room: RoomView): string {
  if (heldAlone(room.quest)) {
    return KIND_WORDS.alone;
  }
  return room.quest.joinPolicy === 'closed' ? KIND_WORDS.closedParty : KIND_WORDS.openParty;
}

// The one line under the title in place of the time and place box (P06 ticket 90): the time and place of a Quest of
// one step or none, or, of several, the next step's number, name and line.
function Summary({ room }: { room: RoomView }): ReactElement | null {
  const { summary } = room;
  if (summary === null) {
    return null;
  }
  if (summary.step === null) {
    return (
      <Text style={styles.summary} testID="room-summary">
        {summary.line}
      </Text>
    );
  }
  const { number, title } = summary.step;
  return (
    <View style={styles.next} testID="room-summary">
      <StepRound number={number} stand="now" />
      <Text style={styles.nextWords}>
        {title === null ? null : <Text style={styles.nextName}>{`${title}  `}</Text>}
        {`다음 · ${summary.line}`}
      </Text>
    </View>
  );
}

// Whoever may change the Quest: its Leader, also of a Quest taken alone, but not of a seat's stay (P06 ticket 67).
function editsQuest(room: RoomView): boolean {
  return room.leads && room.quest.seatStay !== true;
}

// The 파티 edit screen, opened at the part pressed: the title or the text with the caret in it, or '파티 설정'.
function openEdit(room: RoomView, at: 'title' | 'description' | 'settings'): void {
  router.push({ pathname: '/party-form', params: { questId: room.quest.id, at } });
}

// The small pencil 파티 만들기 puts after its title and its text, here a press that opens the edit there.
function Pencil({ label, onPress }: { label: string; onPress: () => void }): ReactElement {
  return (
    <Pressable accessibilityLabel={label} accessibilityRole="button" hitSlop={space[3]} onPress={onPress}>
      <Icon color={color.inkSubtle} name="pencil" size={16} />
    </Pressable>
  );
}

// "파티 설정" with its values in grey, "비공개 · 4명"; with "›" and a press for whoever may change them.
function SettingsRow({ room }: { room: RoomView }): ReactElement {
  const { quest } = room;
  const values = `${quest.joinPolicy === 'closed' ? '비공개' : '공개'} · ${String(quest.capacity)}명`;
  const words = (
    <>
      <Text style={styles.settingsName}>파티 설정</Text>
      <Text style={styles.settingsValues}>{values}</Text>
    </>
  );
  if (!editsQuest(room)) {
    return (
      <View style={styles.settings} testID="room-settings">
        {words}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityLabel={`파티 설정 ${values}`}
      accessibilityRole="button"
      onPress={() => {
        openEdit(room, 'settings');
      }}
      style={({ pressed }) => [styles.settings, pressed && styles.pressed]}
      testID="room-settings"
    >
      {words}
      <Icon color={color.inkSubtle} name="chevronRight" size={16} />
    </Pressable>
  );
}

// The kind word and the title, the maker without a time, the Quest's text and the one summary line, with the event's
// line, then '파티 설정'. The title and the text carry the pencil for whoever may change them; there is no 수정 in the
// app bar (P06 ticket 90), whose right end is kept for "지도에서 보기" once the Party scene is in.
function Head({ room }: { room: RoomView }): ReactElement {
  const { quest, host, text: description } = room;
  const edits = editsQuest(room);
  return (
    <View style={styles.head}>
      <View>
        <Text style={styles.kind}>{kindOf(room)}</Text>
        <View style={styles.withPencil}>
          <Text accessibilityRole="header" style={[styles.title, styles.grow]}>
            {quest.title}
          </Text>
          {edits ? (
            <Pencil
              label="제목 수정"
              onPress={() => {
                openEdit(room, 'title');
              }}
            />
          ) : null}
        </View>
      </View>
      {host === null ? null : <PostHost line={host.line} name={host.name} />}
      {description === '' ? null : (
        <View style={styles.withPencil}>
          <Text style={[styles.description, styles.grow]}>{description}</Text>
          {edits ? (
            <Pencil
              label="소개 글 수정"
              onPress={() => {
                openEdit(room, 'description');
              }}
            />
          ) : null}
        </View>
      )}
      <Summary room={room} />
      {quest.globalEvent === null ? null : <RoomEvent event={quest.globalEvent} />}
      {quest.classQuest ? null : <SettingsRow room={room} />}
    </View>
  );
}

function partyOf(room: RoomView): 'leads' | 'member' | 'none' {
  if (room.activation.state !== 'in') {
    return 'none';
  }
  return room.activation.leadsParty ? 'leads' : 'member';
}

// The question before `나가기` or `파티 없애기`. The Leader's says that a Closed Quest only disappears and that a posted
// one also takes its post down, and either adds that sharing stops while the Quest's Party is switched on.
function goingAsk(room: RoomView, actions: RoomActions, onLeft: () => void): Ask {
  const party = partyOf(room);
  const switchedOn = room.leads ? room.activation.state !== 'none' : party !== 'none';
  const live = switchedOn ? ' 활성화 중이라 위치 공유도 바로 멈춰요.' : '';
  const leave = (left: boolean): void => {
    if (left) {
      onLeft();
    }
  };
  if (heldAlone(room.quest)) {
    return {
      title: '퀘스트를 없앨까요?',
      body: '퀘스트가 사라져요.',
      confirm: '퀘스트 없애기',
      danger: true,
      onConfirm: () => void actions.endQuest(room.quest.id, party, true).then(leave),
    };
  }
  return room.leads
    ? {
        title: '파티를 없앨까요?',
        body: `${room.hasPost ? '파티가 사라지고 모집글도 내려가요.' : '파티가 사라져요.'}${live}`,
        confirm: '파티 없애기',
        danger: true,
        onConfirm: () => void actions.endQuest(room.quest.id, party).then(leave),
      }
    : {
        title: '파티에서 나갈까요?',
        body: `내 파티 목록에서 사라져요.${live}`,
        confirm: '나가기',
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
        showToast(PARTY_GONE, undefined, 'alert');
      }
      leaveRoom();
    }
  }, [gone, left, showToast]);
}

// The page's last row, quiet, after a line: `나가기`, `파티 없애기` for the Leader, or `퀘스트 없애기` for a Quest taken
// alone. Nothing is pinned to the screen's bottom (P06 ticket 90).
function EndRow({ room, onPress }: { room: RoomView; onPress: () => void }): ReactElement {
  const words = room.leads ? '파티 없애기' : '나가기';
  return (
    <View style={styles.end}>
      <TextRow onPress={onPress} testID="room-end" tone="danger">
        {heldAlone(room.quest) ? '퀘스트 없애기' : words}
      </TextRow>
    </View>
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

// The frame's order: the head, 일정, 신청, 멤버 with "+ 친구 초대", 초대 중, and the quiet end. A Quest
// taken alone has no Party to switch on, which would show it to Friends, and no 멤버, as the User is its one Holder:
// its "+ 친구 초대" stands alone.
function Body({ room, actions, open, typing, onEnd }: BodyProps): ReactElement {
  const walks = useWalkingTimes(room, open);
  const party = !heldAlone(room.quest);
  return (
    <View style={styles.body}>
      <Head room={room} />
      <PlanSection actions={actions} room={room} />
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

// The app bar's title, once the room is read: a Quest taken alone is a 퀘스트, any other a 파티.
function titleOf(room: RoomView): string {
  return heldAlone(room.quest) ? '퀘스트' : '파티';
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
  useToastAbove(pinned ? barHeight + space[3] + space[4] + 1 : 0, open && pinned);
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
      title={room === undefined ? '' : titleOf(room)}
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
  head: { gap: space[3] },
  grow: { flex: 1 },
  withPencil: { flexDirection: 'row', alignItems: 'flex-start', gap: space[2] },
  pressed: { opacity: 0.6 },
  settings: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    minHeight: 48,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: color.border,
  },
  settingsName: { flex: 1, fontFamily: font.semiBold, fontSize: 15, lineHeight: 22, color: color.ink },
  settingsValues: { fontFamily: font.regular, fontSize: 14, lineHeight: 20, color: color.inkMuted },
  kind: { fontFamily: font.semiBold, fontSize: 13, lineHeight: 18, color: color.inkMuted },
  title: { fontFamily: font.bold, fontSize: 22, lineHeight: 30, letterSpacing: -0.33, color: color.ink },
  summary: { fontFamily: font.medium, fontSize: 14, lineHeight: 20, color: color.inkMuted },
  next: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  nextWords: { flex: 1, fontFamily: font.medium, fontSize: 14, lineHeight: 20, color: color.inkMuted },
  nextName: { fontFamily: font.semiBold, color: color.ink },
  end: { marginTop: space[2], borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.border },
  description: { fontFamily: font.regular, fontSize: 15, lineHeight: 22, color: color.ink },
});
