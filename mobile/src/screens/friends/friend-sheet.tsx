/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import { type ReactElement, type ReactNode, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { friendsQuery } from '@/api/queries';
import type { Friend, FriendLevel } from '@/api/types';
import { Avatar, BottomSheet, Button, color, font, SheetTitle, space, text } from '@/design-system';
import { closeFriendSheet, useAskedFriendSheet } from '@/features/friends/friend-sheet-asked';
import { seenLevels } from '@/features/friends/seen-of-me';
import { useMasterSwitch } from '@/features/sharing/use-master-switch';
import { useReduceMotionSetting } from '@/hooks/use-reduce-motion';
import { LocationExplanation } from '../main/location-explanation';
import { type SharingSwitch, useSharingSwitch } from '../me/use-sharing-switch';
import { LevelTrack } from './level-track';
import { type Levels, useLevels } from './use-levels';
import { MomentFaces, RisingIn } from './moment-motion';
import { becameFriends } from './words';

// What the Friend sees of the User now, as the sheet's paragraph says it.
const SEEN_NOW: Readonly<Record<FriendLevel, string>> = {
  timetable: '시간표만',
  building: '내가 있는 건물까지',
  exact: '내 정확한 위치까지',
};

const MEET_MS = 600;
// How far apart each face starts from where they touch.
const APART = 28;

// The two faces coming together once, the Friend's from the left and the User's from the right; still where the phone
// asks for less motion. The phone answers that only after the first render, so the faces start apart until it says
// it asks for less: started together, they had nowhere to come from (P06 ticket 182).
function Faces({ name }: { name: string }): ReactElement {
  const reduce = useReduceMotionSetting();
  const apart = useRef(new Animated.Value(reduce === true ? 0 : 1)).current;
  useEffect(() => {
    const meeting = Animated.timing(apart, { toValue: 0, duration: MEET_MS, useNativeDriver: true });
    if (reduce === false) {
      meeting.start();
    } else if (reduce === true) {
      apart.setValue(0);
    }
    return (): void => {
      meeting.stop();
    };
  }, [apart, reduce]);
  const shift = (side: -1 | 1): object => ({
    transform: [{ translateX: apart.interpolate({ inputRange: [0, 1], outputRange: [0, side * APART] }) }],
  });
  return (
    <View style={styles.faces}>
      <Animated.View style={shift(-1)} testID="moment-face">
        <Avatar name={name} ring="friend" size="lg" />
      </Animated.View>
      <Animated.View style={[styles.me, shift(1)]} testID="moment-face">
        <Avatar name="나" size="lg" />
      </Animated.View>
    </View>
  );
}

// The friend sheet's head at the moment two Users became Friends.
// Scratch: which look of the moment the build shows, for the owner to choose (EXPO_PUBLIC_MOMENT_MOTION).
const MOTION = process.env.EXPO_PUBLIC_MOMENT_MOTION;

export function MomentHead({ name, masterOn }: { name: string; masterOn: boolean }): ReactElement {
  const words = (
    <>
      <SheetTitle>{becameFriends(name)}</SheetTitle>
      {masterOn ? <Text style={styles.sub}>이제 서로 지도에서 볼 수 있어요</Text> : null}
    </>
  );
  if (MOTION === 'a' || MOTION === 'b') {
    return (
      <View style={styles.head}>
        <MomentFaces motion={MOTION} name={name} />
        <RisingIn>{words}</RisingIn>
      </View>
    );
  }
  return (
    <View style={styles.head}>
      <Faces name={name} />
      {words}
    </View>
  );
}

// What shows of the User now: the lower of the two ends, or the Timetable while the Master Switch is off, which 켜기
// turns on through the explanation before the location prompt.
function SeenNow({
  friend,
  level,
  masterOn,
  sharing,
}: Omit<FriendSheetProps, 'open' | 'onClose' | 'head' | 'levels'> & {
  level: FriendLevel;
}): ReactElement {
  const { both } = seenLevels({ ...friend, level }, { masterOn, party: null });
  return (
    <>
      {masterOn ? (
        <Text style={styles.words}>
          지금은 <Text style={styles.strong}>{SEEN_NOW[both]}</Text> 보여요. 두 사람이 고른 것 가운데 낮은 쪽까지만 서로
          보이고, 언제든 내 정보 › 위치 공유에서 바꿀 수 있어요.
        </Text>
      ) : (
        <View style={styles.off}>
          <Text style={styles.words}>지금은 전체 위치 공유가 꺼져 있어 시간표만 보여요. </Text>
          <Pressable
            accessibilityLabel="전체 위치 공유 켜기"
            accessibilityRole="button"
            hitSlop={space[3]}
            onPress={() => {
              sharing.change(true);
            }}
          >
            <Text style={styles.link}>켜기 ›</Text>
          </Pressable>
        </View>
      )}
      <LocationExplanation
        blocked={sharing.blocked}
        onAllow={sharing.allow}
        onLater={sharing.later}
        visible={sharing.explaining}
      />
    </>
  );
}

interface FriendSheetProps {
  friend: Friend;
  open: boolean;
  onClose: () => void;
  // What the sheet opens with, such as the moment the two became Friends.
  head: ReactNode;
  levels: Levels;
  masterOn: boolean;
  // The Master Switch's 켜기. Read outside the sheet, whose content is drawn in the overlay, away from the position.
  sharing: SharingSwitch;
}

// One Friend in a sheet: a head that varies, then "○○님에게 보이는 나" as the three levels in place and what shows
// now, and 확인. A level chosen here is the one 내 정보 › 위치 공유 shows. "시간표만" asks nothing first: the sheet
// already says what each cell shows.
export function FriendSheet({
  friend,
  open,
  onClose,
  head,
  levels,
  masterOn,
  sharing,
}: FriendSheetProps): ReactElement {
  const level = levels.levelOf(friend);
  return (
    <BottomSheet head={head} label={`${friend.name}님과 친구`} onClose={onClose} open={open}>
      <View style={styles.body}>
        <Text style={styles.label}>{`${friend.name}님에게 보이는 나`}</Text>
        <LevelTrack
          label={`${friend.name}님에게 보일 위치`}
          level={level}
          masterOff={!masterOn}
          onChoose={(chosen) => {
            levels.choose({ ...friend, askedOff: true }, chosen);
          }}
        />
        <SeenNow friend={friend} level={level} masterOn={masterOn} sharing={sharing} />
        <Button full onPress={onClose} size="lg">
          확인
        </Button>
      </View>
    </BottomSheet>
  );
}

// The friend sheet of the Friend asked, over every screen: opened by an acceptance on this phone, by 오늘's record
// and by the push of the new friendship. A Friend no longer among the Friends opens nothing.
export function FriendSheetHost(): ReactElement | null {
  const asked = useAskedFriendSheet();
  const { data: friends, isFetching } = useQuery({ ...friendsQuery, enabled: asked !== null });
  const levels = useLevels();
  const { on: masterOn } = useMasterSwitch();
  const sharing = useSharingSwitch();
  const [shown, setShown] = useState<Friend | null>(null);
  const found = asked === null ? undefined : friends?.find(({ id }) => id === asked);
  if (found !== undefined && found !== shown) {
    setShown(found);
  }
  useEffect(() => {
    if (asked !== null && friends !== undefined && !isFetching && found === undefined) {
      closeFriendSheet();
    }
  }, [asked, friends, isFetching, found]);
  if (shown === null) {
    return null;
  }
  return (
    <FriendSheet
      friend={shown}
      head={<MomentHead key={shown.id} masterOn={masterOn} name={shown.name} />}
      levels={levels}
      masterOn={masterOn}
      onClose={closeFriendSheet}
      open={asked === shown.id}
      sharing={sharing}
    />
  );
}

const styles = StyleSheet.create({
  head: { alignItems: 'center', gap: space[2] },
  faces: { flexDirection: 'row', justifyContent: 'center', paddingVertical: space[2] },
  me: { marginLeft: -space[3] },
  sub: { ...text.body, color: color.inkMuted, textAlign: 'center' },
  body: { gap: space[3], paddingHorizontal: space[5] },
  label: { ...text.label, color: color.inkMuted },
  words: { ...text.caption, color: color.inkMuted },
  strong: { fontFamily: font.semiBold, color: color.ink },
  off: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  link: { ...text.caption, fontFamily: font.semiBold, color: color.snuBlue },
});
