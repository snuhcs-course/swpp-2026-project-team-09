/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-17  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-18  Opus 5.5   prompted by TaeHyun79
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Fable 5.2  prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { router } from 'expo-router';
import { type ReactElement, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Presence } from '@/api/types';
import {
  AppBar,
  Avatar,
  Button,
  ChipRow,
  color,
  EmptyState,
  ErrorState,
  FooterFloor,
  Glass,
  Icon,
  IconButton,
  ListRow,
  LoadingState,
  NO_RESULTS,
  radius,
  SearchField,
  SectionHeader,
  SidePanel,
  space,
  useMoreBelow,
} from '@/design-system';
import { type FriendView, PRESENCE_LABEL, withAge } from '@/features/friends/adapter';
import { FRIEND_SEARCH, matchesFriend } from '@/features/friends/matches-friend';
import { profileLabel } from '@/features/friends/profile';
import { useFriends } from '@/features/friends/use-friends';
import { FRIEND_PANEL_INSET } from './friend-panel-inset';
import { ReceivedRequests } from './friend-panel-requests';
import { useCoverMap } from './map-cover';
import { track, useOpened } from '@/telemetry';

type Filter = Presence | 'all';

const PRESENCES: readonly Presence[] = ['on', 'off'];

interface FriendPanelProps {
  open: boolean;
  onClose: () => void;
  // A press on a Friend's row.
  onShow: (friend: FriendView) => void;
}

// A row under "위치 꺼짐" says so no more: its name and department only (P06 ticket 191).
function FriendRow({ friend, onMeet, onShow }: { friend: FriendView } & Omit<GroupsProps, 'friends'>): ReactElement {
  const off = friend.presence === 'off';
  return (
    <ListRow
      {...(off ? {} : { aside: friend.department })}
      label={profileLabel(friend.name)}
      leading={
        <Avatar
          name={friend.name}
          source={friend.photo === null ? undefined : { uri: friend.photo }}
          status={friend.presence}
        />
      }
      lines={[off ? friend.department : withAge(friend.line, friend.minutesOld)]}
      onPress={() => {
        onShow(friend);
      }}
      title={friend.name}
      trailing={
        <Pressable
          accessibilityLabel={`${friend.name}님과 파티 만들기`}
          accessibilityRole="button"
          onPress={() => {
            onMeet(friend);
          }}
          style={({ pressed }) => [styles.meet, pressed && styles.pressed]}
        >
          <Glass level="inner" style={styles.fill}>
            <Icon color={color.snuBlue} name="calendar" size={18} />
          </Glass>
        </Pressable>
      }
    />
  );
}

interface GroupsProps {
  friends: readonly FriendView[];
  onMeet: (friend: FriendView) => void;
  onShow: FriendPanelProps['onShow'];
}

function Groups({ friends, onMeet, onShow }: GroupsProps): ReactElement {
  if (friends.length === 0) {
    return <EmptyState words={NO_RESULTS} />;
  }
  // A group's head only where the list holds both groups: a chip of one already says which it is (P06 ticket 205).
  const split = PRESENCES.every((presence) => friends.some((friend) => friend.presence === presence));
  return (
    <>
      {PRESENCES.map((presence) => {
        const group = friends.filter((friend) => friend.presence === presence);
        return group.length === 0 ? null : (
          <View key={presence}>
            {split ? <SectionHeader>{`${PRESENCE_LABEL[presence]} · ${group.length}`}</SectionHeader> : null}
            {group.map((friend) => (
              <FriendRow friend={friend} key={friend.id} onMeet={onMeet} onShow={onShow} />
            ))}
          </View>
        );
      })}
    </>
  );
}

// "공유 설정" and "＋ 친구 추가", two buttons of one width on the footer floor (P06 ticket 191): each closes the panel and
// shows its screen.
function Footer({ onLeave, more }: { onLeave: () => void; more: boolean }): ReactElement {
  const { bottom } = useSafeAreaInsets();
  const onShare = (): void => {
    onLeave();
    router.navigate({ pathname: '/me', params: { show: 'sharing' } });
  };
  const onAdd = (): void => {
    onLeave();
    router.push('/me/friends/add');
  };
  return (
    <FooterFloor bottom={bottom + space[4]} more={more}>
      <View style={styles.buttons}>
        <View style={styles.half} testID="friend-panel-share">
          <Button full onPress={onShare} size="lg" variant="secondary">
            공유 설정
          </Button>
        </View>
        <View style={styles.half} testID="friend-panel-add">
          <Button full icon="plus" onPress={onAdd} size="lg">
            친구 추가
          </Button>
        </View>
      </View>
    </FooterFloor>
  );
}

// The chips over the Friends, which filter only them: 전체 and the location on or off, each with its count.
function Chips({
  friends,
  filter,
  onSelect,
}: {
  friends: readonly FriendView[];
  filter: Filter;
  onSelect: (filter: Filter) => void;
}): ReactElement {
  return (
    <ChipRow
      chips={[
        { key: 'all', label: '전체', count: friends.length },
        ...PRESENCES.map((presence) => ({
          key: presence,
          label: PRESENCE_LABEL[presence],
          count: friends.filter((friend) => friend.presence === presence).length,
        })),
      ]}
      hideEmpty
      onSelect={onSelect}
      selected={filter}
    />
  );
}

// The friend panel, the `MainFriends` frame, on glass over the map. A Friend's calendar button closes the panel and
// opens 파티 만들기 as 비공개 with that Friend invited; a press elsewhere on the row is `onShow`'s.
export function FriendPanel({ open, onClose, onShow }: FriendPanelProps): ReactElement {
  useOpened(open, () => {
    track('friend_panel_opened');
  });
  const { data: friends, isPending, refetch } = useFriends();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const { more, scrollProps } = useMoreBelow(open);
  const onMeet = ({ id }: FriendView): void => {
    onClose();
    router.push({ pathname: '/party-form', params: { friendId: id } });
  };
  const shown = friends?.filter(
    (friend) => (filter === 'all' || friend.presence === filter) && matchesFriend(friend, query),
  );
  useCoverMap(open);
  return (
    <SidePanel glass label="친구" onClose={onClose} open={open}>
      <AppBar
        clear
        actions={<IconButton icon="x" label="닫기" onPress={onClose} />}
        count={friends?.length}
        line={false}
        title="친구"
      />
      <View style={styles.search}>
        <SearchField label={FRIEND_SEARCH} onChangeText={setQuery} placeholder={FRIEND_SEARCH} value={query} />
      </View>
      {query === '' ? <ReceivedRequests onLeave={onClose} /> : null}
      {friends === undefined ? null : <Chips filter={filter} friends={friends} onSelect={setFilter} />}
      <ScrollView
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        style={styles.scroll}
        testID="friend-panel-list"
        {...scrollProps}
      >
        {shown === undefined && isPending ? <LoadingState /> : null}
        {shown === undefined && !isPending ? <ErrorState onRetry={refetch} /> : null}
        {shown === undefined ? null : <Groups friends={shown} onMeet={onMeet} onShow={onShow} />}
      </ScrollView>
      <Footer more={more} onLeave={onClose} />
    </SidePanel>
  );
}

const MEET = 44;
// The board's faint line of the ink at 8%: the calendar button's rim.
const FAINT_LINE = 'rgba(14, 19, 48, 0.08)';

const styles = StyleSheet.create({
  search: { paddingTop: space[3], paddingHorizontal: space[5] },
  scroll: { flex: 1 },
  list: { paddingRight: FRIEND_PANEL_INSET.right, paddingBottom: space[3], paddingLeft: FRIEND_PANEL_INSET.left },
  // The `MainFriends` board's calendar button: a frame with a faint rim around the glass that fills it.
  meet: { width: MEET, height: MEET, borderWidth: 1, borderColor: FAINT_LINE, borderRadius: radius.full },
  fill: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full },
  pressed: { opacity: 0.6 },
  buttons: { flexDirection: 'row', gap: space[2] },
  half: { flex: 1 },
});
