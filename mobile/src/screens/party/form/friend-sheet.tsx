/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import type { Friend } from '@/api/types';
import {
  BottomSheet,
  color,
  EmptyState,
  FloorButtons,
  FooterFloor,
  font,
  NO_RESULTS,
  type MoreBelowProps,
  radius,
  SearchField,
  SheetScroll,
  SheetTitle,
  space,
  useMoreBelow,
} from '@/design-system';
import { FRIEND_SEARCH, matchesFriend } from '@/features/friends/matches-friend';
import { FriendRow } from './friend-picker';
import { inviteLimitWords } from './form-words';

interface FriendSheetProps {
  open: boolean;
  friends: readonly Friend[];
  chosen: readonly string[];
  // How many may be chosen: the free places under 공개, the most under 비공개.
  most: number;
  // `most` is the places left, as under 공개 and in a room; otherwise the most that may be invited, as under 비공개,
  // where the Friends invited raise 인원.
  placesLeft: boolean;
  onClose: () => void;
  onChosen: (ids: string[]) => void;
}

interface ListProps {
  friends: readonly Friend[];
  search: string;
  checked: readonly string[];
  most: number;
  onChecked: (ids: readonly string[]) => void;
  scrollProps: MoreBelowProps;
}

// The Friends the search finds, each with its check; none more once the free places are taken.
function FriendList({ friends, search, checked, most, onChecked, scrollProps }: ListProps): ReactElement {
  const full = checked.length >= most;
  const found = friends.filter((friend) => matchesFriend(friend, search));
  return (
    <SheetScroll
      {...scrollProps}
      contentContainerStyle={styles.side}
      keyboardShouldPersistTaps="handled"
      style={styles.scroll}
    >
      <View style={styles.list}>
        {found.length === 0 && friends.length > 0 ? <EmptyState words={NO_RESULTS} /> : null}
        {found.map((friend) => {
          const on = checked.includes(friend.id);
          return (
            <FriendRow
              disabled={!on && full}
              friend={friend}
              key={friend.id}
              on={on}
              onPress={() => {
                onChecked(on ? checked.filter((one) => one !== friend.id) : [...checked, friend.id]);
              }}
            />
          );
        })}
      </View>
    </SheetScroll>
  );
}

// How many places are left, over '완료' or 'n명 초대', on the footer floor.
function InviteFloor(props: { count: number; limit: string; more: boolean; onInvite: () => void }): ReactElement {
  const { count, limit, more, onInvite } = props;
  return (
    <FooterFloor more={more}>
      <Text style={styles.left}>{limit}</Text>
      <FloorButtons main={{ label: count === 0 ? '완료' : `${String(count)}명 초대`, onPress: onInvite }} />
    </FooterFloor>
  );
}

// 친구 초대, the 파티 form's sheet: the search, the list of Friends with a check, how many places are left, and 'n명
// 초대', which keeps the Friends checked. Closed another way, it keeps the ones chosen before.
export function FriendSheet(props: FriendSheetProps): ReactElement {
  const { open, friends, chosen, most, placesLeft, onClose, onChosen } = props;
  const [search, setSearch] = useState('');
  const [checked, setChecked] = useState<readonly string[]>(chosen);
  // Each opening starts from the Friends chosen so far.
  const [wasOpen, setWasOpen] = useState(open);
  const floor = useMoreBelow(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setChecked(chosen);
      setSearch('');
    }
  }
  return (
    <BottomSheet
      head={
        <View style={styles.head}>
          <SheetTitle>친구 초대</SheetTitle>
          <SearchField label={FRIEND_SEARCH} onChangeText={setSearch} placeholder={FRIEND_SEARCH} value={search} />
        </View>
      }
      label="친구 초대"
      onClose={onClose}
      open={open}
    >
      <View style={styles.body}>
        <FriendList
          checked={checked}
          friends={friends}
          most={most}
          onChecked={setChecked}
          scrollProps={floor.scrollProps}
          search={search}
        />
        <InviteFloor
          count={checked.length}
          limit={inviteLimitWords(placesLeft, most)}
          more={floor.more}
          onInvite={() => {
            onChosen([...checked]);
            onClose();
          }}
        />
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  head: { gap: space[3] },
  body: { flexShrink: 1 },
  side: { paddingHorizontal: space[5] },
  scroll: { flexShrink: 1 },
  list: { overflow: 'hidden', borderWidth: 1, borderColor: color.border, borderRadius: radius.md },
  left: { fontFamily: font.regular, fontSize: 12, lineHeight: 16, color: color.inkMuted },
});
