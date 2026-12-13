/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import {
  Avatar,
  BottomSheet,
  color,
  Dialog,
  FloorButtons,
  FooterFloor,
  SheetTitle,
  space,
  text,
} from '@/design-system';
import type { FriendView } from '@/features/friends/adapter';

// The sheet's head: the Friend, as its title.
function FriendHead({ friend }: { friend: FriendView }): ReactElement {
  return (
    <View style={styles.head}>
      <Avatar name={friend.name} source={friend.photo === null ? undefined : { uri: friend.photo }} />
      <View style={styles.words}>
        <SheetTitle>{friend.name}</SheetTitle>
        <Text style={styles.department}>{friend.department}</Text>
      </View>
    </View>
  );
}

function Sheet({ onEnd }: { onEnd: () => void }): ReactElement {
  return (
    <FooterFloor more={false}>
      <FloorButtons main={{ label: '친구 끊기', onPress: onEnd, danger: true }} />
    </FooterFloor>
  );
}

interface EndFriendshipProps {
  // The Friend whose row was pressed, or null.
  friend: FriendView | null;
  onClose: () => void;
  onEnd: (friend: FriendView) => void;
}

// The sheet of a pressed Friend, with 친구 끊기, and the danger dialog that confirms it.
export function EndFriendship({ friend, onClose, onEnd }: EndFriendshipProps): ReactElement {
  // The Friend is kept while the sheet slides away and the dialog asks.
  const [shown, setShown] = useState<FriendView | null>(friend);
  const [asking, setAsking] = useState<FriendView | null>(null);
  if (friend !== null && friend !== shown) {
    setShown(friend);
  }
  return (
    <>
      <BottomSheet
        head={shown === null ? undefined : <FriendHead friend={shown} />}
        label={shown?.name ?? '친구'}
        onClose={onClose}
        open={friend !== null}
      >
        {shown === null ? null : (
          <Sheet
            onEnd={() => {
              setAsking(shown);
              onClose();
            }}
          />
        )}
      </BottomSheet>
      <Dialog
        body="서로 위치가 보이지 않고, 답을 기다리는 파티 초대도 취소돼요."
        cancelLabel="취소"
        confirmLabel="끊기"
        onCancel={() => {
          setAsking(null);
        }}
        onConfirm={() => {
          if (asking !== null) {
            onEnd(asking);
          }
          setAsking(null);
        }}
        title={`${asking?.name ?? ''}님과 친구를 끊을까요?`}
        tone="danger"
        visible={asking !== null}
      />
    </>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  words: { flex: 1, gap: 2 },
  department: { ...text.body, color: color.inkMuted },
});
