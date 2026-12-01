/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-26  Opus 5.5   prompted by TaeHyun79
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { Button, color, font, space, text } from '@/design-system';
import { hasRoom, type PostView } from '@/features/party/posts';
import { REMOVED_CAPTION } from '@/features/quests/refusals';
import type { Ask } from '../room/confirm-sheet';
import { joinLabel } from './post-card';
import { usePartyActions, withdrawAsk } from './use-party-actions';

// The 모집글's buttons, on its screen and in 찾기's sheet.

interface JoinButton {
  label: string;
  done: boolean;
  busy: boolean;
}

interface FooterProps {
  post: PostView;
  join: JoinButton;
  onJoin: () => void;
  onWithdraw: (requestId: string) => void;
}

function Note({ children }: { children: string }): ReactElement {
  return <Text style={styles.note}>{children}</Text>;
}

// The join button before any press: a full 파티 takes no one, whichever way it is entered.
function joinButtonOf(post: PostView): JoinButton {
  if (!hasRoom(post)) {
    return { label: '정원이 다 찼어요', done: true, busy: false };
  }
  return { label: joinLabel(post), done: false, busy: false };
}

// What the reader can do: join or ask; wait on a request; or nothing. A full 파티 shows `정원이 다 찼어요`, disabled, in
// place of joining; a Holder or a waiting request shows its own state first. The Leader's own post has no buttons: it
// opens the room, whose pencil and last row change and remove it (P06 ticket 180).
function Footer({ post, join, onJoin, onWithdraw }: FooterProps): ReactElement | null {
  const { role } = post;
  if (role.kind === 'holder') {
    return <Note>이미 참여 중인 파티예요</Note>;
  }
  if (role.kind === 'leader') {
    return null;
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
      <Button busy={join.busy} disabled={join.done} full onPress={onJoin} size="lg">
        {join.label}
      </Button>
      {role.kind === 'approval' && role.removed ? <Text style={styles.caption}>{REMOVED_CAPTION}</Text> : null}
    </View>
  );
}

interface PostFooterProps {
  post: PostView;
  // The join button once a join went or is on its way. Left out, as before any press.
  joinState?: JoinButton;
  onJoin: () => void;
  // Asks before `신청 취소`.
  onAsk: (ask: Ask) => void;
}

// The footer with what it does. `신청 취소` asks as 보낸 신청 does.
export function PostFooter({ post, joinState, onJoin, onAsk }: PostFooterProps): ReactElement | null {
  const { withdraw } = usePartyActions();
  if (post.role.kind === 'leader') {
    return null;
  }
  return (
    <Footer
      join={joinState ?? joinButtonOf(post)}
      onJoin={onJoin}
      onWithdraw={(requestId) => {
        onAsk(withdrawAsk({ requestId, questId: post.questId, title: post.title }, withdraw));
      }}
      post={post}
    />
  );
}

const styles = StyleSheet.create({
  joining: { gap: space[1] },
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
