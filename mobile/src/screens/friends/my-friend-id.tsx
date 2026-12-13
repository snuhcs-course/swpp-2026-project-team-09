/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import * as Clipboard from 'expo-clipboard';
import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { color, EVEN_FONT, Icon, radius, space, text, useToast } from '@/design-system';
import { useMyFriendId } from '@/features/friends/use-my-friend-id';

// The User's own Friend ID and the button that copies it: large at the top of 친구 추가, and `compact` on 내 정보's
// profile card, a soft line that names it, "내 친구 ID", since no section head stands over it there.
export function MyFriendId({ compact = false }: { compact?: boolean }): ReactElement {
  const friendId = useMyFriendId();
  const showToast = useToast();
  return (
    <View style={compact ? styles.compact : styles.mine} testID="my-friend-id">
      {compact ? <Text style={styles.name}>내 친구 ID</Text> : null}
      <Text selectable style={compact ? styles.smallId : styles.friendId}>
        {friendId ?? ''}
      </Text>
      <Pressable
        accessibilityLabel="친구 ID 복사"
        accessibilityRole="button"
        accessibilityState={{ disabled: friendId === undefined }}
        disabled={friendId === undefined}
        hitSlop={compact ? SMALL_HIT_SLOP : COPY_HIT_SLOP}
        onPress={() => {
          if (friendId !== undefined) {
            void Clipboard.setStringAsync(friendId).then(() => {
              showToast('친구 ID를 복사했어요', { icon: 'success' });
            });
          }
        }}
        style={({ pressed }) => pressed && styles.pressed}
      >
        <Icon color={color.snuBlue} name="copy" size={compact ? SMALL_ICON : COPY_ICON} />
      </Pressable>
    </View>
  );
}

const FRIEND_ID_SPACING = 4;
const COPY_ICON = 20;
const SMALL_ICON = 18;
// The copy icon's touch area reaches 44 without moving the Friend ID.
const COPY_HIT_SLOP = (44 - COPY_ICON) / 2;
const SMALL_HIT_SLOP = (44 - SMALL_ICON) / 2;

const styles = StyleSheet.create({
  // The ID at the left, its copy button at the row's right end.
  mine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[3] },
  friendId: { ...text.display, fontFamily: EVEN_FONT, letterSpacing: FRIEND_ID_SPACING, color: color.ink },
  // The name at the left, then the ID and its copy button at the right end.
  compact: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    minHeight: 40,
    paddingHorizontal: space[3],
    borderRadius: radius.md,
    backgroundColor: color.surfaceSubtle,
  },
  name: { ...text.caption, flex: 1, color: color.inkMuted },
  smallId: { ...text.label, fontFamily: EVEN_FONT, letterSpacing: 2, color: color.ink },
  pressed: { opacity: 0.5 },
});
