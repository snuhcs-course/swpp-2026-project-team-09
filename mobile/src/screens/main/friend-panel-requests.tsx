/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { router } from 'expo-router';
import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { Avatar, Button, color, font, ListRow, SectionHeader, space, text } from '@/design-system';
import type { FriendRequestView } from '@/features/friends/adapter';
import { requestsShown } from '@/features/friends/requests-shown';
import { useFriendRequests } from '@/features/friends/use-friend-requests';
import { useAnswer } from '../friends/use-answer';
import { FRIEND_PANEL_INSET } from './friend-panel-inset';

// One request as a friend row is drawn, so that its face, name and buttons stand on the Friends' column.
function RequestRow({ request, last }: { request: FriendRequestView; last: boolean }): ReactElement {
  const answer = useAnswer();
  return (
    <ListRow
      last={last}
      leading={<Avatar name={request.name} />}
      lines={[request.department]}
      title={request.name}
      trailing={
        <View style={styles.buttons}>
          <Button
            label={`${request.name}님의 요청 거절`}
            onPress={() => {
              answer(request, 'decline');
            }}
            variant="secondary"
          >
            거절
          </Button>
          <Button
            label={`${request.name}님의 요청 수락`}
            onPress={() => {
              answer(request, 'accept');
            }}
          >
            수락
          </Button>
        </View>
      }
    />
  );
}

// "보낸 요청 n ›": the way to 친구 요청, where a sent request is cancelled (P06 ticket 210). It closes the panel.
function SentWay({ count, onLeave }: { count: number; onLeave: () => void }): ReactElement {
  return (
    <Pressable
      accessibilityLabel={`보낸 요청 ${count}`}
      accessibilityRole="button"
      hitSlop={SENT_REACH}
      onPress={() => {
        onLeave();
        router.push('/me/friends/requests');
      }}
      style={({ pressed }) => [styles.sent, pressed && styles.pressed]}
    >
      <Text numberOfLines={1} style={styles.sentWords}>{`보낸 요청 ${count} ›`}</Text>
    </Pressable>
  );
}

// "받은 요청 · N" in the friend panel, titled as the groups under it are, between the search and the chips, so that it
// stands in one place whichever chip is chosen (P06 ticket 191). Each request is answered in place, as in 친구 요청.
// More than three show two and "N개 더 보기", which closes the panel and opens 친구 요청. Nothing while none waits,
// while they load or when they failed. The way to the sent requests stands at the heading's right end, or alone under
// the search while none is received.
export function ReceivedRequests({ onLeave }: { onLeave: () => void }): ReactElement | null {
  const data = useFriendRequests().data;
  const received = data?.received ?? [];
  const sent = data?.sent.length ?? 0;
  const way = sent === 0 ? null : <SentWay count={sent} onLeave={onLeave} />;
  if (received.length === 0) {
    return way === null ? null : <View style={[styles.head, styles.alone]}>{way}</View>;
  }
  const { rows, more } = requestsShown(received);
  return (
    <View style={styles.block} testID="received-requests">
      <View style={styles.head} testID="received-requests-head">
        <SectionHeader>{`받은 요청 · ${received.length}`}</SectionHeader>
        {way}
      </View>
      {rows.map((request, index) => (
        <RequestRow key={request.id} last={more === 0 && index === rows.length - 1} request={request} />
      ))}
      {more === 0 ? null : (
        <Pressable
          accessibilityRole="button"
          hitSlop={space[2]}
          onPress={() => {
            onLeave();
            router.push('/me/friends/requests');
          }}
          style={styles.more}
        >
          <Text style={styles.moreWords}>{`${more}개 더 보기`}</Text>
        </Pressable>
      )}
    </View>
  );
}

// The words are 16 high with 16 of room: 8 more above and below reach 48.
const SENT_REACH = { top: space[2], bottom: space[2], left: space[2], right: space[2] } as const;

const styles = StyleSheet.create({
  // On the panel's own ground, its rows inside the Friends' insets, a hairline under it (P06 ticket 205).
  block: {
    marginTop: space[3],
    paddingLeft: FRIEND_PANEL_INSET.left,
    paddingRight: FRIEND_PANEL_INSET.right,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: color.border,
  },
  buttons: { flexDirection: 'row', gap: space[2] },
  head: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: space[3] },
  alone: {
    justifyContent: 'flex-end',
    marginTop: space[1],
    paddingLeft: FRIEND_PANEL_INSET.left,
    paddingRight: FRIEND_PANEL_INSET.right,
  },
  // On the heading's line and of its size: its top and bottom room are the heading's.
  sent: { flexShrink: 0, paddingTop: space[3], paddingBottom: space[1] },
  sentWords: { fontFamily: font.semiBold, fontSize: 12, lineHeight: 16, color: color.snuBlue },
  pressed: { opacity: 0.6 },
  more: { alignItems: 'center', paddingVertical: space[3] },
  moreWords: { ...text.label, color: color.blue600 },
});
