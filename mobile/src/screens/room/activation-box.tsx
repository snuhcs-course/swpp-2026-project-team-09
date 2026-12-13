/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by TaeHyun79
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, type ReactNode, useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { Avatar, Button, color, font, Icon, space } from '@/design-system';
import type { ActivationView, PartyPerson, RoomView } from '@/features/quests/room-adapter';
import { opensParty } from '@/features/quests/rules';
import { myUserId } from '@/auth/sign-in';
import { useMotionAllowed } from '@/hooks/use-reduce-motion';
import { LiveDot } from '../party/live-dot';
import type { Ask } from './confirm-sheet';
import { TourAnchor } from '@/features/tour/anchors';
import { leaveAsk } from './party-asks';
import { type PartyEntry, usePartyEntry } from './use-party-entry';
import type { RoomActions } from './use-room-actions';

// The room's one pinned action, 파티 활성화, at the bottom of the screen where the pinned 없애기 was (P06 ticket 90, the user's
// 가안). One part for every place that turns a Quest's Party on: the Party scene takes it too. Its states, each in the
// same place, changing with a short fade:
// - none running: `파티 활성화` and what it does, or, with no step ahead, faint with why;
// - the User in it: "위치 공유 중" with 끄기, and who is in;
// - the User in it but seen by nobody (a switch off): `위치 공유 켜고 참여` and why;
// - running without the User: `나도 참여` and who is in.

export const ACTIVATION_WHAT = '켜면 참여한 멤버끼리만 지도에서 서로의 위치를 봐요';
export const NO_STEP_AHEAD = '남은 일정이 없어서 켤 수 없어요';
export const NOT_SEEN = '전체 위치 공유가 꺼져 있어서 참여하지 않은 상태예요';

interface ActivationBarProps {
  room: RoomView;
  actions: RoomActions;
  onAsk: (ask: Ask) => void;
}

type Running = Exclude<ActivationView, { state: 'none' }>;

// The Leader of the Party ends it for everyone; a member leaves it. Either asks first.
function offAsk({ actions }: ActivationBarProps, leadsParty: boolean): Ask {
  return leadsParty
    ? {
        title: '활성화를 끌까요?',
        body: '모든 멤버의 위치 공유가 멈춰요.\n파티는 그대로 남아요.',
        confirm: '끄기',
        danger: true,
        onConfirm: () => void actions.endParty(),
      }
    : leaveAsk(() => void actions.leaveParty());
}

// "이서연, 나, 박지호 참여 중" after their faces, overlapping.
function People({ people }: { people: readonly PartyPerson[] }): ReactElement | null {
  if (people.length === 0) {
    return null;
  }
  const words = `${people.map(({ name, me }) => (me ? '나' : name)).join(', ')} 참여 중`;
  return (
    <View accessibilityLabel={words} accessible style={styles.people}>
      <View style={styles.faces}>
        {people.map(({ id, name }, index) => (
          <View key={id} style={[styles.face, index > 0 && styles.overlap]}>
            <Avatar name={name} size="xs" />
          </View>
        ))}
      </View>
      <Text numberOfLines={1} style={styles.caption}>
        {words}
      </Text>
    </View>
  );
}

function Caption({ children, warn = false }: { children: string; warn?: boolean }): ReactElement {
  return (
    <View style={styles.captionRow}>
      {warn ? <Icon color={color.warning} name="alert" size={14} /> : null}
      <Text style={styles.caption}>{children}</Text>
    </View>
  );
}

// The User in the running Party and seen: "위치 공유 중", 끄기 at its end, and who is in under it.
function Sharing(props: ActivationBarProps & { leadsParty: boolean; people: readonly PartyPerson[] }): ReactElement {
  const { onAsk, leadsParty, people } = props;
  return (
    <View style={styles.state} testID="activation-on">
      <View style={styles.onRow}>
        <LiveDot />
        <Text style={styles.onWords}>위치 공유 중</Text>
        <Button
          label={leadsParty ? '활성화 끄기' : '활성화에서 나가기'}
          onPress={() => {
            onAsk(offAsk(props, leadsParty));
          }}
          variant="secondary"
        >
          끄기
        </Button>
      </View>
      <People people={people} />
    </View>
  );
}

function runningState(props: ActivationBarProps & { entry: PartyEntry; activation: Running }): ReactElement {
  const { activation, entry, room, onAsk } = props;
  if (activation.state === 'in' && activation.joined) {
    return <Sharing {...props} leadsParty={activation.leadsParty} people={activation.people} />;
  }
  if (activation.state === 'in') {
    const { switchOn, leadsParty } = activation;
    return (
      <View style={styles.state} testID="activation-unseen">
        <View style={styles.onRow}>
          <View style={styles.grow}>
            <Button
              full
              onPress={() => {
                entry.shareAgain(switchOn);
              }}
            >
              위치 공유 켜고 참여
            </Button>
          </View>
          <Button
            label={leadsParty ? '활성화 끄기' : '활성화에서 나가기'}
            onPress={() => {
              onAsk(offAsk(props, leadsParty));
            }}
            variant="secondary"
          >
            끄기
          </Button>
        </View>
        <Caption warn>{NOT_SEEN}</Caption>
        <People people={activation.people} />
      </View>
    );
  }
  const { partyId, title, people } = activation;
  return (
    <View style={styles.state} testID="activation-join">
      <Button
        full
        onPress={() => {
          entry.join(partyId, title, room.otherParty);
        }}
      >
        나도 참여
      </Button>
      <People people={people} />
    </View>
  );
}

// A short fade each time the bar's state changes, none where motion is reduced.
function Fade({ shown, children }: { shown: string; children: ReactNode }): ReactElement {
  const moves = useMotionAllowed();
  const opacity = useRef(new Animated.Value(1)).current;
  const last = useRef(shown);
  useEffect(() => {
    if (last.current === shown) {
      return;
    }
    last.current = shown;
    if (!moves) {
      return;
    }
    opacity.setValue(0);
    Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }).start();
  }, [shown, moves, opacity]);
  return <Animated.View style={{ opacity }}>{children}</Animated.View>;
}

// Whether the bar stands at all: a Quest taken alone has no Party to turn on, and only a Holder may open one.
export function showsActivation(room: RoomView): boolean {
  return room.activation.state !== 'none' || opensParty(room.quest, myUserId());
}

// The pinned bar. `onHeight` tells the screen how high it stands, so that a toast stays above it.
export function ActivationBar(props: ActivationBarProps & { onHeight: (height: number) => void }): ReactElement {
  const { room, onHeight } = props;
  const entry = usePartyEntry(props.onAsk);
  const { activation, stepAhead } = room;
  const open = (): void => {
    entry.open(room.quest, room.otherParty, true);
  };
  const tourOpen = (): void => {
    entry.openNow(room.quest, room.otherParty);
  };
  return (
    <View
      accessibilityLabel="파티 활성화"
      onLayout={({ nativeEvent }) => {
        onHeight(nativeEvent.layout.height);
      }}
    >
      <Fade shown={activation.state === 'in' ? `in-${String(activation.joined)}` : activation.state}>
        {activation.state === 'none' ? (
          <TourAnchor name="room.activate" press={stepAhead ? tourOpen : undefined}>
            <View style={styles.state} testID="activation-none">
              <Button disabled={!stepAhead} full icon="pin" onPress={open}>
                파티 활성화
              </Button>
              <Caption>{stepAhead ? ACTIVATION_WHAT : NO_STEP_AHEAD}</Caption>
            </View>
          </TourAnchor>
        ) : (
          runningState({ ...props, entry, activation })
        )}
      </Fade>
      {entry.explanation}
    </View>
  );
}

const FACE_RING = 2;

const styles = StyleSheet.create({
  state: { gap: space[2] },
  grow: { flex: 1 },
  onRow: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  onWords: { flex: 1, fontFamily: font.bold, fontSize: 15, lineHeight: 22, color: color.ink },
  captionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  caption: { flexShrink: 1, fontFamily: font.regular, fontSize: 13, lineHeight: 18, color: color.inkMuted },
  people: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  faces: { flexDirection: 'row' },
  face: { borderWidth: FACE_RING, borderColor: color.surface, borderRadius: 999 },
  overlap: { marginLeft: -6 - FACE_RING },
});
