/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-26  Opus 5.5   prompted by TaeHyun79
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { type ReactElement, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { myPartyQuery } from '@/api/queries';
import type { MyParty } from '@/api/types';
import { myUserId } from '@/auth/sign-in';
import { Button, color, Dialog, font, space, text } from '@/design-system';
import { objectParticle } from '@/features/map/short-name';
import { hasRoom, type PostView } from '@/features/party/posts';
import { REMOVED_CAPTION } from '@/features/quests/refusals';
import type { Ask } from '../room/confirm-sheet';
import { joinLabel } from './post-card';
import { ROOM_WORDS } from '@/features/quests/room-words';
import { useRoomActions } from '../room/use-room-actions';
import { useFindActions, usePartyActions, withdrawAsk } from './use-party-actions';

// The 모집글's buttons, on its screen and in 찾기's sheet.

// How the User is in the Quest's Party, which ending the Quest ends or leaves first.
function partyOf(questId: string, myParty: MyParty | null): 'leads' | 'member' | 'none' {
  if (myParty?.quest?.id !== questId) {
    return 'none';
  }
  return myParty.members.some(({ id, leader }) => id === myUserId() && leader) ? 'leads' : 'member';
}

interface JoinButton {
  label: string;
  done: boolean;
  busy: boolean;
}

interface FooterProps {
  post: PostView;
  join: JoinButton;
  onJoin: () => void;
  onHide: () => void;
  onWithdraw: (requestId: string) => void;
  onEnd: () => void;
}

function Note({ children }: { children: string }): ReactElement {
  return <Text style={styles.note}>{children}</Text>;
}

// The Leader's: end the Quest, or edit the post.
function OwnButtons({ questId, onEnd }: { questId: string; onEnd: () => void }): ReactElement {
  return (
    <View style={styles.buttons}>
      <View style={styles.button}>
        <Button full onPress={onEnd} size="lg" variant="danger">
          {ROOM_WORDS.end}
        </Button>
      </View>
      <View style={styles.button}>
        <Button
          full
          onPress={() => {
            router.push({ pathname: '/party-form', params: { questId } });
          }}
          size="lg"
        >
          수정하기
        </Button>
      </View>
    </View>
  );
}

// The join button before any press: a full 파티 takes no one, whichever way it is entered.
function joinButtonOf(post: PostView): JoinButton {
  if (!hasRoom(post)) {
    return { label: '정원이 다 찼어요', done: true, busy: false };
  }
  return { label: joinLabel(post), done: false, busy: false };
}

// What the reader can do: join or ask, or hide another's post with `관심 없음`; wait on a request; end or edit the
// post; or nothing. A full 파티 shows `정원이 다 찼어요`, disabled, in place of joining; a Holder or a waiting request
// shows its own state first.
function Footer({ post, join, onJoin, onHide, onWithdraw, onEnd }: FooterProps): ReactElement {
  const { role } = post;
  if (role.kind === 'holder') {
    return <Note>이미 참여 중인 파티예요</Note>;
  }
  if (role.kind === 'leader') {
    return <OwnButtons onEnd={onEnd} questId={post.questId} />;
  }
  if (role.kind === 'approval' && role.requestId !== null) {
    const { requestId } = role;
    return (
      <View style={styles.waiting}>
        <Note>참여 신청을 기다리는 중이에요</Note>
        <Button
          onPress={() => {
            onWithdraw(requestId);
          }}
          variant="secondary"
        >
          신청 취소
        </Button>
      </View>
    );
  }
  return (
    <View style={styles.joining}>
      <View style={styles.buttons}>
        <Button onPress={onHide} size="lg" variant="secondary">
          관심 없음
        </Button>
        <View style={styles.button}>
          <Button busy={join.busy} disabled={join.done} full onPress={onJoin} size="lg">
            {join.label}
          </Button>
        </View>
      </View>
      {role.kind === 'approval' && role.removed ? <Text style={styles.caption}>{REMOVED_CAPTION}</Text> : null}
    </View>
  );
}

// `파티 없애기` ends the Quest as the room's does, in its words (`ROOM_WORDS`), then `onGone`.
function useEndAsk(questId: string, onGone: () => void): () => Ask {
  const myParty = useQuery(myPartyQuery).data ?? null;
  const roomActions = useRoomActions();
  return () => ({
    title: ROOM_WORDS.endAsk,
    body: '모집글과 함께 사라져요.',
    confirm: ROOM_WORDS.end,
    danger: true,
    onConfirm: () =>
      void roomActions.endQuest(questId, partyOf(questId, myParty)).then((ended) => {
        if (ended) {
          onGone();
        }
      }),
  });
}

// "‘1인파티’를 숨길까요?", "‘저녁 러닝’을 숨길까요?".
function hideQuestion(title: string): string {
  return `‘${title}’${objectParticle(title)} 숨길까요?`;
}

interface PostFooterProps {
  post: PostView;
  // The join button once a join went or is on its way. Left out, as before any press.
  joinState?: JoinButton;
  onJoin: () => void;
  // Asks before `신청 취소` and `파티 없애기`.
  onAsk: (ask: Ask) => void;
  // Once the post is hidden or ended: the screen goes back, the sheet closes.
  onGone: () => void;
}

// The footer with what it does. `관심 없음` asks in a dialog first, since a hidden post does not come back; `신청 취소`
// asks as 보낸 신청 does.
export function PostFooter({ post, joinState, onJoin, onAsk, onGone }: PostFooterProps): ReactElement {
  const { withdraw } = usePartyActions();
  const findActions = useFindActions();
  const endAsk = useEndAsk(post.questId, onGone);
  const [hiding, setHiding] = useState(false);
  return (
    <>
      <Footer
        onEnd={() => {
          onAsk(endAsk());
        }}
        onHide={() => {
          setHiding(true);
        }}
        join={joinState ?? joinButtonOf(post)}
        onJoin={onJoin}
        onWithdraw={(requestId) => {
          onAsk(withdrawAsk({ requestId, questId: post.questId, title: post.title }, withdraw));
        }}
        post={post}
      />
      <Dialog
        body="숨긴 파티는 찾기에 다시 나오지 않아요. 한 번 숨기면 되돌릴 수 없어요."
        cancelLabel="취소"
        confirmLabel="숨기기"
        onCancel={() => {
          setHiding(false);
        }}
        onConfirm={() => {
          setHiding(false);
          void findActions.hide(post.questId).then((hidden) => {
            if (hidden) {
              onGone();
            }
          });
        }}
        title={hideQuestion(post.title)}
        visible={hiding}
      />
    </>
  );
}

const styles = StyleSheet.create({
  joining: { gap: space[1] },
  buttons: { flexDirection: 'row', gap: space[2] },
  button: { flex: 1 },
  caption: { ...text.caption, textAlign: 'center', color: color.inkMuted },
  waiting: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  note: {
    flex: 1,
    paddingVertical: 14,
    textAlign: 'center',
    fontFamily: font.semiBold,
    fontSize: 15,
    lineHeight: 22,
    color: color.inkMuted,
  },
});
