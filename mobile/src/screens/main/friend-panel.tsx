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
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { router } from 'expo-router';
import { type ReactElement, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { practiceOn } from '@/api/practice-on';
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
import { useMasterSwitch } from '@/features/sharing/use-master-switch';
import { FRIEND_PANEL_INSET } from './friend-panel-inset';
import { ReceivedRequests } from './friend-panel-requests';
import { LocationExplanation } from './location-explanation';
import { useCoverMap } from './map-cover';
import { MASTER_OFF_FRIENDS, MasterOffNote } from '../master-off-line';
import { useSharingSwitch } from '../me/use-sharing-switch';
import { track, useOpened } from '@/telemetry';

type Filter = Presence | 'all';

const PRESENCES: readonly Presence[] = ['on', 'off'];

interface FriendPanelProps {
  open: boolean;
  onClose: () => void;
  // A press on a Friend's row.
  onShow: (friend: FriendView) => void;
}

// A row under "위치 꺼짐" says so no more: its name and department only (P06 ticket 191). While the User's own Master
// Switch is off (`mineOff`) no Friend's place shows, whatever the Friend chose, so the face of a Friend who cannot be
// seen wears no dot that would say the Friend's location is off (P06 ticket 223).
function FriendRow({
  friend,
  mineOff,
  onMeet,
  onShow,
}: { friend: FriendView } & Omit<GroupsProps, 'friends'>): ReactElement {
  const off = friend.presence === 'off';
  return (
    <ListRow
      {...(off ? {} : { aside: friend.department })}
      label={profileLabel(friend.name)}
      leading={
        <Avatar
          name={friend.name}
          source={friend.photo === null ? undefined : { uri: friend.photo }}
          status={mineOff && off ? undefined : friend.presence}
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
  // The User's own Master Switch is off.
  mineOff: boolean;
  onMeet: (friend: FriendView) => void;
  onShow: FriendPanelProps['onShow'];
}

function Groups({ friends, mineOff, onMeet, onShow }: GroupsProps): ReactElement {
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
              <FriendRow friend={friend} key={friend.id} mineOff={mineOff} onMeet={onMeet} onShow={onShow} />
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

interface MineOff {
  mineOff: boolean;
  // Whether the chips by "위치 켜짐" and "위치 꺼짐" show.
  chips: boolean;
  note: ReactElement | null;
  explanation: ReactElement;
}

// The panel while the User's own Master Switch is off (P06 ticket 223): one line at the top says that the Friends'
// places are hidden for that reason, with 켜기, which does what 내 정보's switch does; the chips by the location are
// left out while no Friend can be seen, since every Friend counts as off whatever they chose. Read in the panel, whose
// content is drawn in the overlay, away from the position. Practice's Lobby is not the User's own, so the Tour shows
// none of it.
function useMineOff(friends: readonly FriendView[] | undefined): MineOff {
  const mineOff = useMasterSwitch().off && !practiceOn();
  const sharing = useSharingSwitch();
  return {
    mineOff,
    // With no Friend at all there is nobody to mislabel, and 전체 stays.
    chips: !(
      mineOff &&
      friends !== undefined &&
      friends.length > 0 &&
      friends.every(({ presence }) => presence === 'off')
    ),
    note: mineOff ? (
      <View style={styles.off} testID="friend-panel-master-off">
        <MasterOffNote
          onTurnOn={() => {
            sharing.change(true);
          }}
          words={MASTER_OFF_FRIENDS}
        />
      </View>
    ) : null,
    explanation: (
      <LocationExplanation
        blocked={sharing.blocked}
        onAllow={sharing.allow}
        onLater={sharing.later}
        visible={sharing.explaining}
      />
    ),
  };
}

// The friend panel, the `MainFriends` frame, on glass over the map. A Friend's calendar button closes the panel and
// opens 파티 만들기 as 비공개 with that Friend invited; a press elsewhere on the row is `onShow`'s.
export function FriendPanel({ open, onClose, onShow }: FriendPanelProps): ReactElement {
  useOpened(open, () => {
    track('friend_panel_opened');
  });
  const { data: friends, isPending, refetch } = useFriends();
  const { mineOff, chips, note, explanation } = useMineOff(friends);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const { more, scrollProps } = useMoreBelow(open);
  const onMeet = ({ id }: FriendView): void => {
    onClose();
    router.push({ pathname: '/party-form', params: { friendId: id } });
  };
  const shown = friends?.filter(
    (friend) => (!chips || filter === 'all' || friend.presence === filter) && matchesFriend(friend, query),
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
      {note}
      {query === '' ? <ReceivedRequests onLeave={onClose} /> : null}
      {friends === undefined || !chips ? null : <Chips filter={filter} friends={friends} onSelect={setFilter} />}
      <ScrollView
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        style={styles.scroll}
        testID="friend-panel-list"
        {...scrollProps}
      >
        {shown === undefined && isPending ? <LoadingState /> : null}
        {shown === undefined && !isPending ? <ErrorState onRetry={refetch} /> : null}
        {shown === undefined ? null : <Groups friends={shown} mineOff={mineOff} onMeet={onMeet} onShow={onShow} />}
      </ScrollView>
      <Footer more={more} onLeave={onClose} />
      {explanation}
    </SidePanel>
  );
}

const MEET = 44;
// The board's faint line of the ink at 8%: the calendar button's rim.
const FAINT_LINE = 'rgba(14, 19, 48, 0.08)';

const styles = StyleSheet.create({
  search: { paddingTop: space[3], paddingHorizontal: space[5] },
  off: { paddingTop: space[1], paddingHorizontal: space[5] },
  scroll: { flex: 1 },
  list: { paddingRight: FRIEND_PANEL_INSET.right, paddingBottom: space[3], paddingLeft: FRIEND_PANEL_INSET.left },
  // The `MainFriends` board's calendar button: a frame with a faint rim around the glass that fills it.
  meet: { width: MEET, height: MEET, borderWidth: 1, borderColor: FAINT_LINE, borderRadius: radius.full },
  fill: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full },
  pressed: { opacity: 0.6 },
  buttons: { flexDirection: 'row', gap: space[2] },
  half: { flex: 1 },
});
