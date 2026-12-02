/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { type ReactElement, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { Friend } from '@/api/types';
import { friendsQuery, QUESTS_KEY, SENT_INVITATIONS_KEY, sentInvitationsQuery } from '@/api/queries';
import { color, Icon, radius, size, useToast } from '@/design-system';
import { MAX_CAPACITY } from '@/features/party/making';
import type { RoomView } from '@/features/quests/room-adapter';
import { useAskForPush } from '@/push/push-ask-host';
import { FriendSheet } from '../party/form/friend-sheet';
import { FULL_TO_INVITE, invite, type InviteRefusals } from '../party/form/use-send';
import { PersonRow } from './person-row';
import { useQuestChange } from './use-quest-change';

// Whoever may invite: the Leader, also of a Quest taken alone, which an invitation gathers, but not of a seat's stay,
// which takes nobody (P06 ticket 67).
export function invites(room: RoomView): boolean {
  return room.leads && room.quest.seatStay !== true;
}

// The places a Friend may still take. Under 비공개, a Quest taken alone included, 인원 rises with the Friends chosen, up
// to the most a Quest holds, as on the 파티 form (P06 ticket 74); under 공개 they take the places 인원 leaves.
export function placesLeft(room: RoomView): number {
  const { quest } = room;
  const capacity = quest.joinPolicy === 'closed' ? MAX_CAPACITY : quest.capacity;
  return Math.max(0, capacity - quest.holders.length);
}

// The 인원 to set before inviting, so that every Friend chosen has a place: the main server refuses an invitation into
// a Quest its Holders fill, and gathers one taken alone to 4 only (PR 843's review). Null when it has room already.
export function raisedCapacity(quest: RoomView['quest'], chosen: number): number | null {
  const wanted = Math.min(quest.holders.length + chosen, MAX_CAPACITY);
  return quest.joinPolicy !== 'closed' || wanted <= quest.capacity ? null : wanted;
}

function toastOf(sent: number, refused: InviteRefusals): string {
  const done = `${String(sent - refused.count)}명에게 초대를 보냈어요`;
  if (refused.count === 0) {
    return done;
  }
  const why = refused.full ? FULL_TO_INVITE : `${String(refused.count)}명은 초대하지 못했어요`;
  return refused.count === sent ? why : `${done} · ${why}`;
}

// The Friends who may still be invited, those already in or invited left out, the places left, and the sending, which
// toasts what came of it.
function useInvite(
  room: RoomView,
  allowed: boolean,
): {
  friends: Friend[];
  most: number;
  send: (chosen: readonly string[]) => Promise<void>;
} {
  const { quest } = room;
  const queryClient = useQueryClient();
  const showToast = useToast();
  const askForPush = useAskForPush();
  const changeQuest = useQuestChange();
  const invited = useQuery({ ...sentInvitationsQuery(quest.id), enabled: allowed }).data ?? [];
  const friends = (useQuery({ ...friendsQuery, enabled: allowed }).data ?? []).filter(
    ({ id }) => !quest.holders.some((holder) => holder.id === id) && !invited.some(({ user }) => user.id === id),
  );
  const send = async (chosen: readonly string[]): Promise<void> => {
    if (chosen.length === 0) {
      return;
    }
    const capacity = raisedCapacity(quest, chosen.length);
    if (capacity !== null && !(await changeQuest(quest.id, { capacity }))) {
      return;
    }
    const refused = await invite(quest.id, chosen);
    void queryClient.invalidateQueries({ queryKey: SENT_INVITATIONS_KEY });
    void queryClient.invalidateQueries({ queryKey: QUESTS_KEY });
    showToast(toastOf(chosen.length, refused), { icon: refused.count === 0 ? 'success' : 'failure' });
    if (refused.count < chosen.length) {
      askForPush();
    }
  };
  return { friends, most: placesLeft(room), send };
}

// The members' last row, an empty seat in a member row's shape (P06 ticket 198): a dashed round with + where a face
// stands, "친구 초대" and the seats left. Its press opens the 파티 form's sheet of Friends, the invitations sent at
// once. With no seat left there is no row.
export function InviteRow({ room }: { room: RoomView }): ReactElement | null {
  const [open, setOpen] = useState(false);
  const allowed = invites(room);
  const { friends, most, send } = useInvite(room, allowed);
  if (!allowed || most === 0) {
    return null;
  }
  const seats = `${String(most)}자리 남음`;
  return (
    <>
      <PersonRow
        department={seats}
        face={
          <View style={styles.seat}>
            <Icon color={color.inkMuted} name="plus" size={18} />
          </View>
        }
        label={`친구 초대 · ${seats}`}
        last
        line={null}
        name="친구 초대"
        onPress={() => {
          setOpen(true);
        }}
        testID="seat-row"
      />
      <FriendSheet
        chosen={[]}
        friends={friends}
        most={most}
        onChosen={(chosen) => void send(chosen)}
        placesLeft
        onClose={() => {
          setOpen(false);
        }}
        open={open}
      />
    </>
  );
}

const styles = StyleSheet.create({
  seat: {
    alignItems: 'center',
    justifyContent: 'center',
    width: size.avatar,
    height: size.avatar,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: color.borderStrong,
    borderRadius: radius.full,
  },
});
