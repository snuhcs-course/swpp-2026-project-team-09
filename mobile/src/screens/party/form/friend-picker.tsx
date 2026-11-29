/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import type { Friend } from '@/api/types';
import { Avatar, Chip, color, EmptyState, font, Icon, NO_RESULTS, radius, SearchField, space } from '@/design-system';
import { FRIEND_SEARCH, matchesFriend } from '@/features/friends/matches-friend';
import { FieldHead } from './field-head';

interface FriendPickerProps {
  friends: readonly Friend[];
  chosen: readonly string[];
  // How many may be chosen.
  most: number;
  hint: string;
  onChosen: (ids: string[]) => void;
}

interface FriendRowProps {
  friend: Friend;
  on: boolean;
  disabled: boolean;
  onPress: () => void;
}

// A Friend with a check, which a press checks or unchecks.
export function FriendRow({ friend, on, disabled, onPress }: FriendRowProps): ReactElement {
  return (
    <Pressable
      accessibilityLabel={friend.name}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: on, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.row, disabled && styles.off]}
    >
      <Avatar name={friend.name} size="sm" />
      <View style={styles.words}>
        <Text style={styles.name}>{friend.name}</Text>
        <Text style={styles.department}>{friend.department}</Text>
      </View>
      <View style={[styles.check, on && styles.checked]}>
        {on ? <Icon color={color.onPrimary} name="check" size={14} /> : null}
      </View>
    </Pressable>
  );
}

// `친구 초대`: the chosen Friends as chips, the search, and the list of Friends with a check.
export function FriendPicker({ friends, chosen, most, hint, onChosen }: FriendPickerProps): ReactElement {
  const [search, setSearch] = useState('');
  const full = chosen.length >= most;
  const found = friends.filter((friend) => matchesFriend(friend, search));
  return (
    <View style={styles.field}>
      <FieldHead hint={hint} icon="personPlus" label="친구 초대" />
      {chosen.length === 0 ? null : (
        <View style={styles.chips}>
          {friends
            .filter(({ id }) => chosen.includes(id))
            .map(({ id, name }) => (
              <Chip
                key={id}
                onRemove={() => {
                  onChosen(chosen.filter((one) => one !== id));
                }}
                selected
              >
                {name}
              </Chip>
            ))}
        </View>
      )}
      <SearchField label={FRIEND_SEARCH} onChangeText={setSearch} placeholder={FRIEND_SEARCH} value={search} />
      <View style={styles.list}>
        {found.length === 0 && friends.length > 0 ? <EmptyState words={NO_RESULTS} /> : null}
        {found.map((friend) => {
          const on = chosen.includes(friend.id);
          return (
            <FriendRow
              disabled={!on && full}
              friend={friend}
              key={friend.id}
              on={on}
              onPress={() => {
                onChosen(on ? chosen.filter((one) => one !== friend.id) : [...chosen, friend.id]);
              }}
            />
          );
        })}
      </View>
    </View>
  );
}

const CHECK = 22;

const styles = StyleSheet.create({
  field: { gap: space[2] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  list: { borderWidth: 1, borderColor: color.border, borderRadius: radius.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: 56, paddingHorizontal: space[3] },
  off: { opacity: 0.4 },
  words: { flex: 1 },
  name: { fontFamily: font.semiBold, fontSize: 15, lineHeight: 22, color: color.ink },
  department: { fontFamily: font.medium, fontSize: 12, lineHeight: 16, color: color.inkMuted },
  check: {
    alignItems: 'center',
    justifyContent: 'center',
    width: CHECK,
    height: CHECK,
    borderWidth: 1.5,
    borderColor: color.borderStrong,
    borderRadius: radius.full,
  },
  checked: { borderColor: color.snuBlue, backgroundColor: color.snuBlue },
});
