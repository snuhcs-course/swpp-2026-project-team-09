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
import { Avatar, Button, color, Glass, ListRow, SectionHeader, space, text } from '@/design-system';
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

// "받은 요청 · N" in the friend panel, titled as the groups under it are, between the search and the chips, so that it
// stands in one place whichever chip is chosen (P06 ticket 191). Each request is answered in place, as in 친구 요청.
// More than three show two and "N개 더 보기", which closes the panel and opens 친구 요청. Nothing while none waits,
// while they load or when they failed.
export function ReceivedRequests({ onLeave }: { onLeave: () => void }): ReactElement | null {
  const received = useFriendRequests().data?.received ?? [];
  if (received.length === 0) {
    return null;
  }
  const { rows, more } = requestsShown(received);
  return (
    <Glass level="field" style={styles.block} testID="received-requests">
      <SectionHeader>{`받은 요청 · ${received.length}`}</SectionHeader>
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
    </Glass>
  );
}

const styles = StyleSheet.create({
  // A band across the panel, its rows inside the Friends' insets, tinted as the glass layer tints inside a panel: the
  // map still shows through it as through the panel (P06 ticket 205).
  block: {
    marginTop: space[3],
    marginLeft: 0,
    marginRight: 0,
    paddingLeft: FRIEND_PANEL_INSET.left,
    paddingRight: FRIEND_PANEL_INSET.right,
  },
  buttons: { flexDirection: 'row', gap: space[2] },
  more: { alignItems: 'center', paddingVertical: space[3] },
  moreWords: { ...text.label, color: color.blue600 },
});
