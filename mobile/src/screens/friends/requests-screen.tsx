/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { router } from 'expo-router';
import type { ReactElement, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import {
  Avatar,
  Button,
  color,
  EmptyState,
  ErrorState,
  FullScreenPanel,
  ListRow,
  LoadingState,
  SectionHeader,
  space,
  text,
} from '@/design-system';
import type { FriendRequestView, FriendRequestsView } from '@/features/friends/adapter';
import { useFriendRequests } from '@/features/friends/use-friend-requests';
import { useAnswer } from './use-answer';
import { ACCEPT_SAYS } from './words';

function RequestRow({ request, children }: { request: FriendRequestView; children: ReactNode }): ReactElement {
  return (
    <ListRow
      leading={<Avatar name={request.name} />}
      lines={[request.department]}
      title={request.name}
      trailing={<View style={styles.buttons}>{children}</View>}
    />
  );
}

function Requests({ requests }: { requests: FriendRequestsView }): ReactElement {
  const answer = useAnswer();
  const { received, sent } = requests;
  return (
    <>
      <SectionHeader>{`받은 요청 · ${received.length}`}</SectionHeader>
      {received.length === 0 ? <EmptyState words="받은 요청이 없어요" /> : null}
      {received.map((request) => (
        <RequestRow key={request.id} request={request}>
          <Button
            onPress={() => {
              answer(request, 'decline');
            }}
            variant="secondary"
          >
            거절
          </Button>
          <Button
            onPress={() => {
              answer(request, 'accept');
            }}
          >
            수락
          </Button>
        </RequestRow>
      ))}
      {sent.length === 0 ? null : <SectionHeader>{`보낸 요청 · ${sent.length}`}</SectionHeader>}
      {sent.map((request) => (
        <RequestRow key={request.id} request={request}>
          <Button
            onPress={() => {
              answer(request, 'cancel');
            }}
            variant="secondary"
          >
            요청 취소
          </Button>
        </RequestRow>
      ))}
    </>
  );
}

// 친구 요청, the `Friends` frame's requests: those sent to the User, each with its answer, and those the User sent,
// each with its cancel.
export function RequestsScreen(): ReactElement {
  const requests = useFriendRequests();
  return (
    <FullScreenPanel
      count={requests.data?.received.length}
      leave={{ kind: 'back', onPress: router.back }}
      title="친구 요청"
    >
      <View style={styles.list}>
        <Text style={styles.note}>{ACCEPT_SAYS}</Text>
        {requests.data === undefined && requests.isPending ? <LoadingState /> : null}
        {requests.data === undefined && !requests.isPending ? <ErrorState onRetry={requests.refetch} /> : null}
        {requests.data === undefined ? null : <Requests requests={requests.data} />}
      </View>
    </FullScreenPanel>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: space[4], paddingBottom: space[8] },
  note: { ...text.body, paddingTop: space[3], color: color.inkMuted },
  buttons: { flexDirection: 'row', gap: space[2] },
});
