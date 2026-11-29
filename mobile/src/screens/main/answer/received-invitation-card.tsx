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

import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import type { InvitationCard } from '@/api/invitation-card-types';
import { Button, color, font, space, text } from '@/design-system';
import { koreaClock } from '@/korea-time';
import { CloseButton } from './close-button';
import { PartySteps, Together } from './party-steps';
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
  // The step whose mark on the map was pressed. Left out, none.
  step?: number | null;
  // In the scene's frame, whose sheet head says whose invitation it is with ✕, and whose footer holds 거절 · 수락: the
  // card has neither. Left out, false: the card has both.
  framed?: boolean;
}

// Whose invitation it is, the head's words.
export function whoseOf(card: InvitationCard | null): string {
  return card === null ? '파티 초대' : `${card.invitedBy.name}의 파티 초대`;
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
  // The step whose mark on the map was pressed, whose row stands out.
  step: number | null;
  framed: boolean;
}

// The party scene of an invitation (the 파티 decisions of 2026-11-29, and the user's phone on 2026-11-30): one column,
// the same at every height of the sheet: the title, its steps in order with their times and places ("시간 미정" and
// "장소 미정" where a step has none, no name where a step only says the title again), and who comes as the answers'
// "같이" row; then 거절 · 수락. No way of the User's own is said or drawn: the map shows the steps alone.
function Invitation({ card, step, framed, busy, onAccept, onDecline }: InvitationProps): ReactElement {
  const { time, title } = titleOf(card);
  return (
    <>
      <Text style={styles.title} testID="invitation-title">
        {time === null ? null : <Text style={styles.time}>{`${time} `}</Text>}
        {title}
      </Text>
      <PartySteps focused={step} steps={card.steps} title={title} />
      <Together capacity={card.quest.capacity} holders={card.holders} />
      {framed ? null : <InvitationButtons busy={busy} onAccept={onAccept} onDecline={onDecline} />}
    </>
  );
}

export interface ButtonsProps {
  busy: boolean;
  onAccept: () => void;
  onDecline: () => void;
}

export function InvitationButtons({ busy, onAccept, onDecline }: ButtonsProps): ReactElement {
  return (
    // The one that backs out on the left, both of one width (the 파티 decisions).
    <View style={styles.buttons} testID="invitation-buttons">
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
  const { card, failed, busy, onAccept, onDecline, onClose, onRetry, step = null, framed = false } = props;
  if (card === null) {
    return (
      <View style={styles.card} testID="invitation-card">
        {framed ? null : <Heading onClose={onClose} words={whoseOf(null)} />}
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
      {framed ? null : <Heading onClose={onClose} words={whoseOf(card)} />}
      <Invitation busy={busy} framed={framed} card={card} step={step} onAccept={onAccept} onDecline={onDecline} />
    </View>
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
  buttons: { flexDirection: 'row', gap: space[2] },
  button: { flex: 1 },
});
