/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-16  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-19  Opus 5.5   prompted by fyoon46
 * 2026-11-22  Opus 5.5   prompted by TaeHyun79
 * 2026-11-25  Opus 5.5   prompted by TaeHyun79
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-27  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-29  Opus 5.5   prompted by TaeHyun79
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { type Dispatch, type ReactElement, type ReactNode, type SetStateAction, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { joinRequestsQuery, sentInvitationsQuery } from '@/api/queries';
import type { JoinRequest } from '@/api/waiting-types';
import { Button, color, font, space } from '@/design-system';
import { heldAlone } from '@/features/quests/adapter';
import type { MemberView, RoomView } from '@/features/quests/room-adapter';
import { startVisit, useVisitOrigin, type VisitOrigin } from '@/navigation/map-visit';
import { type Ask as SheetAsk, ConfirmSheet } from './confirm-sheet';
import { MemberFriendButton, useFriendPresses } from './member-friend-button';
import { NoteLine } from './note-bubble';
import { OwnNote } from './own-note';
import { PersonRow } from './person-row';
import { invites, InviteRow, placesLeft } from './room-invite';
import { SectionTitle } from './section-title';
import type { RoomActions } from './use-room-actions';

interface SectionProps {
  room: RoomView;
  actions: RoomActions;
}

const STATE_INK = { live: color.live, muted: color.inkMuted, waiting: color.quest } as const;

// `신청 {n}`: the requests to join an Open or Approval Quest, for its Leader, each a name without a line. An Open Quest
// has them only from Users the Leader removed, each marked `전에 내보낸 멤버`.
export function RequestsSection({ room, actions }: SectionProps): ReactElement | null {
  const { quest, leads } = room;
  const asks = leads && quest.joinPolicy !== 'closed';
  const requests = useQuery({ ...joinRequestsQuery(quest.id), enabled: asks }).data ?? [];
  if (!asks || requests.length === 0) {
    return null;
  }
  return (
    <View accessibilityLabel="참여 신청" style={styles.section}>
      <SectionTitle>{`신청 ${requests.length}`}</SectionTitle>
      {requests.map((request, index) => (
        <PersonRow
          department={request.user.department}
          key={request.id}
          last={index === requests.length - 1}
          line={null}
          mark={request.removedBefore === true ? '전에 내보낸 멤버' : undefined}
          name={request.user.name}
        >
          <Button onPress={() => void actions.decline(quest.id, request)} variant="secondary">
            거절
          </Button>
          <Button onPress={() => void actions.accept(quest.id, request)}>수락</Button>
        </PersonRow>
      ))}
    </View>
  );
}

// The invitations the Leader sent into the Quest, which only the Leader reads.
function useInvitations({ quest, leads }: RoomView): readonly JoinRequest[] {
  const invitations = useQuery({ ...sentInvitationsQuery(quest.id), enabled: leads }).data;
  return leads ? (invitations ?? []) : [];
}

// The invitations the Leader sent into the Quest, each a dimmed row inside the members, "초대 중" where a member's
// department stands, with 초대 취소 (P06 ticket 198).
function InvitedRows({
  room,
  actions,
  invitations,
  last,
}: SectionProps & { invitations: readonly JoinRequest[]; last: boolean }): ReactElement {
  const { quest } = room;
  return (
    <>
      {invitations.map((invitation, index) => (
        <PersonRow
          department="초대 중"
          dimmed
          key={invitation.id}
          last={last && index === invitations.length - 1}
          line={null}
          name={invitation.user.name}
        >
          <Button onPress={() => void actions.cancelInvitation(quest.id, invitation)} variant="secondary">
            초대 취소
          </Button>
        </PersonRow>
      ))}
    </>
  );
}

// A press on a member the User sees shows them on the map with their card, as the friend list does, as a visit whose
// pill opens the room again (P06-206).
function showMember(member: MemberView, origin: VisitOrigin | null): void {
  if (origin !== null) {
    startVisit(origin);
  }
  router.dismissTo({ pathname: '/main', params: { person: member.id } });
}

// What a press on one of a member row's icons asks before it acts.
type AskAction = 'friend' | 'handOver' | 'remove';

interface Ask {
  action: AskAction;
  member: MemberView;
}

const ASKS = {
  friend: { title: (name: string) => `${name}님에게 친구 요청을 보낼까요?`, confirm: '요청', tone: 'primary' },
  handOver: { title: (name: string) => `${name}님에게 파티장을 넘길까요?`, confirm: '넘기기', tone: 'primary' },
  remove: { title: (name: string) => `${name}님을 파티에서 내보낼까요?`, confirm: '내보내기', tone: 'danger' },
} as const;

// 친구 추가 on another member's row and the Leader's 파티장 넘기기 and 내보내기 beside it, icons in a line.
function MemberControls({
  member,
  leads,
  onAsk,
}: {
  member: MemberView;
  leads: boolean;
  onAsk: (action: AskAction) => void;
}): ReactElement {
  return (
    <View style={styles.controls}>
      <MemberFriendButton
        member={member}
        onAdd={() => {
          onAsk('friend');
        }}
      />
      {leads ? (
        <>
          <Button
            icon="crown"
            label={`${member.name}님에게 파티장 넘기기`}
            onPress={() => {
              onAsk('handOver');
            }}
            variant="secondary"
          />
          <Button
            icon="userMinus"
            label={`${member.name}님 내보내기`}
            onPress={() => {
              onAsk('remove');
            }}
            variant="danger"
          />
        </>
      ) : null}
    </View>
  );
}

interface MemberRowProps {
  room: RoomView;
  member: MemberView;
  last: boolean;
  // `301동 앞까지 도보 8분` or `301동 앞에 있어요`, after the state of a member who shares.
  walk: string | undefined;
  // The User's 한마디, its pill or its form.
  below: ReactNode;
  onAsk: (action: AskAction) => void;
}

// A Holder, with the icons on every other row. Only one the User sees takes a press.
function MemberRow({ room, member, last, walk, below, onAsk }: MemberRowProps): ReactElement {
  const origin = useVisitOrigin();
  const words = [member.late, member.state?.words, walk].filter((part) => part !== null && part !== undefined);
  return (
    <PersonRow
      below={below}
      department={member.department}
      last={last}
      leader={member.leader && !heldAlone(room.quest)}
      line={words.length === 0 ? null : words.join(' · ')}
      lineInk={member.late === null ? (member.state === null ? undefined : STATE_INK[member.state.tone]) : color.quest}
      name={member.name}
      note={member.me || member.note === null ? null : <NoteLine note={member.note} />}
      onPress={
        member.me || !member.seen
          ? undefined
          : () => {
              showMember(member, origin());
            }
      }
    >
      {member.me ? null : <MemberControls leads={room.leads} member={member} onAsk={onAsk} />}
    </PersonRow>
  );
}

// The one question of the rows' icons, in the app's shared confirm sheet (P06 ticket 203): 내보내기 in red, the others
// navy. It acts only on its confirming answer.
function AskSheet({
  room,
  actions,
  ask,
  onClose,
}: SectionProps & { ask: Ask | null; onClose: () => void }): ReactElement {
  const presses = useFriendPresses();
  const words = ask === null ? null : ASKS[ask.action];
  const sheetAsk: SheetAsk | null =
    ask === null || words === null
      ? null
      : {
          title: words.title(ask.member.name),
          body: '',
          confirm: words.confirm,
          danger: words.tone === 'danger',
          onConfirm: () => {
            const { action, member } = ask;
            if (action === 'friend') {
              presses.send(member);
            } else if (action === 'handOver') {
              void actions.handOver(room.quest.id, member);
            } else {
              void actions.removeHolder(room.quest.id, member);
            }
          },
        };
  return <ConfirmSheet ask={sheetAsk} label="확인" onClose={onClose} />;
}

// What the User types of their 한마디, null while its form is closed, as the screen's state.
export type Typing = readonly [typed: string | null, onType: Dispatch<SetStateAction<string | null>>];

// Another member's 한마디 stands under their name; the User's own is the pill, the bubble or the form under the row.
// A Quest taken alone has nobody to read one.
function ownNote({ me, note }: MemberView, { room, actions, typing }: SectionProps & { typing: Typing }): ReactNode {
  if (!me || heldAlone(room.quest)) {
    return null;
  }
  const [typed, onType] = typing;
  const save = (words: string): Promise<boolean> => actions.writeNote(room.quest.id, words);
  return <OwnNote note={note} onSave={save} onType={onType} typed={typed} />;
}

// `멤버 {n}`: the Holders, the Leader marked, each with their 한마디 under the name, then the Friends invited and the
// empty seat, with what the User sees of each while in the Party and how far each who shares is on foot (`walks`, by
// id), and the rows' icons, each of which asks first. An Open or Approval Quest shows its fill at the right, as 찾기's
// card does. A Quest taken alone shows the User's own row and the seat, with no crown and no 한마디.
export function MembersSection({
  room,
  actions,
  walks,
  typing: [typed, onType],
}: SectionProps & { walks: Partial<Record<string, string>>; typing: Typing }): ReactElement {
  const { members, fill } = room;
  const [ask, setAsk] = useState<Ask | null>(null);
  const seat = invites(room) && placesLeft(room) > 0;
  const shownInvitations = useInvitations(room);
  return (
    <View accessibilityLabel="멤버" style={styles.section}>
      <SectionTitle end={fill === null ? null : <Text style={styles.fill}>{fill}</Text>}>
        {`멤버 ${members.length}`}
      </SectionTitle>
      {members.map((member, index) => (
        <MemberRow
          below={ownNote(member, { room, actions, typing: [typed, onType] })}
          key={member.id}
          last={!seat && shownInvitations.length === 0 && index === members.length - 1}
          member={member}
          onAsk={(action) => {
            setAsk({ action, member });
          }}
          room={room}
          walk={member.state?.tone === 'live' ? walks[member.id] : undefined}
        />
      ))}
      <InvitedRows actions={actions} invitations={shownInvitations} last={!seat} room={room} />
      <InviteRow room={room} />
      <AskSheet
        actions={actions}
        ask={ask}
        onClose={() => {
          setAsk(null);
        }}
        room={room}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: space[1] },
  fill: { fontFamily: font.bold, fontSize: 13, lineHeight: 18, color: color.party },
  controls: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
});
