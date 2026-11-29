/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-18  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import { type ReactElement, useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { InvitationCard } from '@/api/invitation-card-types';
import { Button, color, font, radius, space, text } from '@/design-system';
import { questsQuery } from '@/api/queries';
import { fixedOnDay } from '@/features/assistant/booking-day';
import { type OwnSpan, partyBandOf } from '@/features/party/party-scene';
import { koreaClock, koreaDateKey } from '@/korea-time';
import type { Room } from '../layout';
import type { ReceivedInvitation } from '../use-received-invitation';
import { FrameCard } from './frame-card';
import { CloseButton } from './close-button';
import { ReadOnlyChip } from './condition-chips';
import { onlyRepeats, QuestSteps } from './quest-steps';
import { FixedBar } from './time-bar';
import { FAILURE } from './line-types';

interface ReceivedInvitationCardProps {
  // Null while it is read, or when the read failed.
  card: InvitationCard | null;
  failed: boolean;
  // 수락 or 거절 is on its way.
  busy: boolean;
  onAccept: () => void;
  onDecline: () => void;
  onClose: () => void;
  onRetry: () => void;
}

// The destination step is the one that starts when everyone is together, at that Place.
function titleOf({ quest, steps, gathering }: InvitationCard): { time: string | null; title: string } {
  if (gathering === null) {
    return { time: null, title: quest.title };
  }
  const at = Date.parse(gathering.startAt);
  const step = steps.find(
    ({ startsAt, place }) =>
      startsAt !== null && Date.parse(startsAt) === at && place?.placeId === gathering.place.placeId,
  );
  return { time: koreaClock(gathering.startAt), title: step?.title ?? quest.title };
}

function Heading({ words, onClose }: { words: string; onClose: () => void }): ReactElement {
  return (
    <View style={styles.heading}>
      <Text style={styles.whose}>{words}</Text>
      <CloseButton label="초대 닫기" onPress={onClose} />
    </View>
  );
}

interface InvitationProps extends ButtonsProps {
  card: InvitationCard;
}

// Who is in so far, as read-only "같이" chips, the Leader first, and how many of how many (the 파티 decisions).
function Together({ card }: { card: InvitationCard }): ReactElement {
  return (
    <View style={styles.chips} testID="invitation-together">
      {card.holders.map(({ id, name }) => (
        <ReadOnlyChip key={id} label={name} marked />
      ))}
      <Text style={styles.count}>{`${card.holders.length} / ${card.quest.capacity}명`}</Text>
    </View>
  );
}

// The party scene of an invitation (the 파티 decisions of 2026-11-29): what it is and when, who comes, its steps in
// order with their times and places, "시간 미정" and "장소 미정" where it has none, and 거절 · 수락. No way of the
// User's own is said or drawn: the map shows the steps alone.
function Invitation({ card, busy, onAccept, onDecline }: InvitationProps): ReactElement {
  const { time, title } = titleOf(card);
  return (
    <>
      <Text style={styles.title} testID="invitation-title">
        {time === null ? null : <Text style={styles.time}>{`${time} `}</Text>}
        {title}
      </Text>
      <Together card={card} />
      {card.gathering !== null && onlyRepeats(card.steps, card.gathering.startAt, title) ? null : (
        <View style={styles.steps}>
          <QuestSteps details steps={card.steps} />
        </View>
      )}
      <Buttons busy={busy} onAccept={onAccept} onDecline={onDecline} />
    </>
  );
}

interface ButtonsProps {
  busy: boolean;
  onAccept: () => void;
  onDecline: () => void;
}

function Buttons({ busy, onAccept, onDecline }: ButtonsProps): ReactElement {
  return (
    // The one that backs out on the left, both of one width (the 파티 decisions).
    <View style={styles.buttons}>
      <View style={styles.button}>
        <Button disabled={busy} full onPress={onDecline} variant="secondary">
          거절
        </Button>
      </View>
      <View style={styles.button}>
        <Button disabled={busy} full onPress={onAccept}>
          수락
        </Button>
      </View>
    </View>
  );
}

// The card of an invitation the User received, nobody having asked: whose it is with ✕, then its party scene.
export function ReceivedInvitationCard(props: ReceivedInvitationCardProps): ReactElement {
  const { card, failed, busy, onAccept, onDecline, onClose, onRetry } = props;
  if (card === null) {
    return (
      <View style={styles.card} testID="invitation-card">
        <Heading onClose={onClose} words="파티 초대" />
        {failed ? (
          <>
            <Text style={styles.failed}>초대를 불러오지 못했어요</Text>
            <View style={styles.buttons}>
              <Button onPress={onRetry} variant="secondary">
                다시 시도
              </Button>
            </View>
          </>
        ) : (
          <Text style={styles.with}>초대를 불러오는 중이에요</Text>
        )}
      </View>
    );
  }
  return (
    <View style={styles.card} testID="invitation-card">
      <Heading onClose={onClose} words={`${card.invitedBy.name}의 파티 초대`} />
      <Invitation busy={busy} card={card} onAccept={onAccept} onDecline={onDecline} />
    </View>
  );
}

interface InvitationFrameProps {
  invitation: ReceivedInvitation;
  room: Room;
  onHeight: (height: number) => void;
  // The time bar's height, which the map keeps clear at its top.
  onBarHeight: (height: number) => void;
}

const clock = (minutes: number): string =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

// No booking of the User's own is left out of their day.
const NO_SPAN = { start: -1, end: -1 };

// The User's own day on the 파티's day, its Classes and Quests, as spans with no words.
function ownDayOf(card: InvitationCard | null, quests: Parameters<typeof fixedOnDay>[0] | undefined): OwnSpan[] {
  const first = card?.steps.find(({ startsAt }) => startsAt !== null)?.startsAt ?? null;
  if (first === null || quests === undefined) {
    return [];
  }
  const date = koreaDateKey(new Date(first));
  return fixedOnDay(quests, date, NO_SPAN).map(({ start, end }) => ({
    startAt: `${date}T${clock(start)}:00+09:00`,
    endAt: `${date}T${clock(Math.min(end, 24 * 60 - 1))}:00+09:00`,
  }));
}

// The 파티's band over the User's own day, made again only when the card or the User's Quests change.
function usePartyBand(card: InvitationCard | null): ReturnType<typeof partyBandOf> {
  const { data: quests } = useQuery(questsQuery);
  return useMemo(
    () => (card === null ? null : partyBandOf(card.steps, ownDayOf(card, quests), new Date())),
    [card, quests],
  );
}

// The received invitation as its party scene in the answer frame: the read-only time bar on top, and its card, without
// a pill, the input, or the tab bar under it.
export function InvitationFrame({ invitation, room, onHeight, onBarHeight }: InvitationFrameProps): ReactElement {
  const { bottom } = useSafeAreaInsets();
  const { card, failed, busy, accept, decline, closeCard, retry } = invitation;
  const band = usePartyBand(card);
  useEffect(() => {
    if (band === null) {
      onBarHeight(0);
    }
  }, [band, onBarHeight]);
  return (
    <>
      <View style={styles.top}>{band === null ? null : <FixedBar band={band} onHeight={onBarHeight} />}</View>
      <FrameCard
        barRoom={bottom + space[4]}
        onHeight={onHeight}
        stageHeight={room.stage?.height ?? null}
        testID="invitation-frame"
      >
        <ReceivedInvitationCard
          busy={busy}
          card={card}
          failed={failed}
          onAccept={accept}
          onClose={closeCard}
          onDecline={decline}
          onRetry={retry}
        />
      </FrameCard>
    </>
  );
}

const styles = StyleSheet.create({
  card: { gap: space[3] },
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[2] },
  whose: { ...text.label, flexShrink: 1, color: color.inkMuted },
  title: { ...text.title, fontFamily: font.bold, color: color.ink },
  time: { color: color.snuBlue },
  with: { ...text.body, color: color.inkMuted },
  // A failure, as every failure line is (P01 ticket 19).
  failed: FAILURE,
  steps: { padding: space[3], borderRadius: radius.lg, backgroundColor: color.surfaceSunken },
  buttons: { flexDirection: 'row', gap: space[2] },
  button: { flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space[2] },
  count: { ...text.caption, color: color.inkMuted },
  top: { ...StyleSheet.absoluteFill, pointerEvents: 'box-none' },
});
