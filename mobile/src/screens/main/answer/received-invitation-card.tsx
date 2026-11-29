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
import { Button, color, font, radius, space, text } from '@/design-system';
import { lowLineOf } from '@/features/party/party-scene';
import { koreaClock } from '@/korea-time';
import type { Level } from './card-levels';
import { CloseButton } from './close-button';
import { ReadOnlyChip } from './condition-chips';
import { onlyRepeats, QuestSteps } from './quest-steps';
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
  // The panel's step: low names the next step alone. Left out, high: everything.
  level?: Level;
  // The step whose mark was pressed. Left out, none: the low line names the next step.
  step?: number | null;
  // In the scene's frame, whose sheet head says whose invitation it is with ✕, and whose footer holds 거절 · 수락: the
  // card has neither. Left out, false: the card has both.
  framed?: boolean;
}

// Whose invitation it is, the head's words.
export function whoseOf(card: InvitationCard | null): string {
  return card === null ? '파티 초대' : `${card.invitedBy.name}의 파티 초대`;
}

// Whether the list of steps says no more than the title over it (the user's phone, 2026-11-28 and 2026-11-30): one step
// that names what the title names, or the destination step alone at the title's time and Place.
function onlyTheTitle(card: InvitationCard, title: string): boolean {
  const [only, ...rest] = card.steps;
  if (only !== undefined && rest.length === 0 && only.title === title) {
    return true;
  }
  return card.gathering !== null && onlyRepeats(card.steps, card.gathering.startAt, title);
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
  // Low, the panel names the next step in one line; raised, who comes and every step (the scene's heights).
  level: Level;
  // The step whose mark was pressed, which the low line names.
  step: number | null;
  framed: boolean;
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
function Invitation({ card, level, step, framed, busy, onAccept, onDecline }: InvitationProps): ReactElement {
  const { time, title } = titleOf(card);
  const next = level === 'low' ? lowLineOf(card.steps, new Date(), step) : null;
  return (
    <>
      <Text style={styles.title} testID="invitation-title">
        {time === null ? null : <Text style={styles.time}>{`${time} `}</Text>}
        {title}
      </Text>
      {next === null ? (
        <>
          <Together card={card} />
          {onlyTheTitle(card, title) ? null : (
            <View style={styles.steps}>
              <QuestSteps details steps={card.steps} />
            </View>
          )}
        </>
      ) : (
        <Text numberOfLines={1} style={styles.next} testID="invitation-next">
          {next}
        </Text>
      )}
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
  const {
    card,
    failed,
    busy,
    onAccept,
    onDecline,
    onClose,
    onRetry,
    level = 'high',
    step = null,
    framed = false,
  } = props;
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
      <Invitation
        busy={busy}
        framed={framed}
        card={card}
        level={level}
        step={step}
        onAccept={onAccept}
        onDecline={onDecline}
      />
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
  steps: { padding: space[3], borderRadius: radius.lg, backgroundColor: color.surfaceSunken },
  buttons: { flexDirection: 'row', gap: space[2] },
  button: { flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space[2] },
  count: { ...text.caption, color: color.inkMuted },
  next: { ...text.body, color: color.ink },
});
