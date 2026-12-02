/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { router } from 'expo-router';
import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { Avatar, Button, color, font, radius, space, text } from '@/design-system';
import type { FriendRequestView } from '@/features/friends/adapter';
import { requestsShown } from '@/features/friends/requests-shown';
import { useFriendRequests } from '@/features/friends/use-friend-requests';
import { useAnswer } from '../friends/use-answer';

function RequestRow({ request, first }: { request: FriendRequestView; first: boolean }): ReactElement {
  const answer = useAnswer();
  return (
    <View style={[styles.row, !first && styles.between]}>
      <Avatar name={request.name} />
      <View style={styles.words}>
        <Text numberOfLines={1} style={styles.name}>
          {request.name}
        </Text>
        <Text numberOfLines={1} style={styles.department}>
          {request.department}
        </Text>
      </View>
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
  );
}

// "받은 요청 N" in the friend panel, between the search and the chips, so that it stands in one place whichever chip is
// chosen (P06 ticket 191). Each request is answered in place, as in 친구 요청. More than three show two and "N개 더
// 보기", which closes the panel and opens 친구 요청. Nothing while none waits, while they load or when they failed.
export function ReceivedRequests({ onLeave }: { onLeave: () => void }): ReactElement | null {
  const received = useFriendRequests().data?.received ?? [];
  if (received.length === 0) {
    return null;
  }
  const { rows, more } = requestsShown(received);
  return (
    <View style={styles.block} testID="received-requests">
      <View
        accessible
        accessibilityLabel={`받은 요청 ${received.length}`}
        accessibilityRole="header"
        style={styles.head}
      >
        <Text style={styles.title}>받은 요청</Text>
        <View style={styles.count}>
          <Text style={styles.countWords}>{received.length}</Text>
        </View>
      </View>
      {rows.map((request, index) => (
        <RequestRow first={index === 0} key={request.id} request={request} />
      ))}
      {more === 0 ? null : (
        <Pressable
          accessibilityRole="button"
          hitSlop={space[2]}
          onPress={() => {
            onLeave();
            router.push('/me/friends/requests');
          }}
          style={[styles.more, styles.between]}
        >
          <Text style={styles.moreWords}>{`${more}개 더 보기`}</Text>
        </Pressable>
      )}
    </View>
  );
}

// The board's line between two requests: the key colour at 9%.
const BETWEEN = 'rgba(0, 26, 114, 0.09)';

const styles = StyleSheet.create({
  block: {
    marginTop: space[3],
    marginHorizontal: space[5],
    paddingTop: space[3],
    paddingHorizontal: space[3],
    paddingBottom: space[1],
    borderRadius: radius.lg,
    backgroundColor: color.blue50,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: space[1] },
  title: { ...text.label, color: color.snuBlue },
  count: { paddingHorizontal: 6, borderRadius: radius.full, backgroundColor: color.snuBlue },
  countWords: { ...text.caption, fontFamily: font.semiBold, color: color.onPrimary },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[2], paddingVertical: space[2] },
  between: { borderTopWidth: 1, borderTopColor: BETWEEN },
  words: { flex: 1, minWidth: 0 },
  name: { ...text.bodyLg, fontFamily: font.bold, color: color.ink },
  department: { ...text.caption, color: color.inkMuted },
  more: { alignItems: 'center', paddingVertical: space[3] },
  moreWords: { ...text.label, color: color.blue600 },
});
