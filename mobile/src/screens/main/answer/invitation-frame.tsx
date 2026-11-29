/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import { type ReactElement, useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { InvitationCard } from '@/api/invitation-card-types';
import { questsQuery } from '@/api/queries';
import { color, space, text } from '@/design-system';
import { Text } from '@/design-system/scaled-text';
import { fixedOnDay } from '@/features/assistant/booking-day';
import { bandDayOf, type OwnSpan, partyBandOf } from '@/features/party/party-scene';
import type { Room } from '../layout';
import type { ReceivedInvitation } from '../use-received-invitation';
import type { Level } from './card-levels';
import { FrameCard } from './frame-card';
import { OPEN_EDGE } from './frame-card-parts';
import type { Raising } from './raise-handle';
import { type ButtonsProps, InvitationButtons, ReceivedInvitationCard, whoseOf } from './received-invitation-card';
import { SheetLinkContext, useSheetLink } from './sheet-link';
import { FixedBar } from './time-bar';

// What a screen reader says for the sheet's ✕.
const CLOSE_INVITATION = '초대 닫기';

const clock = (minutes: number): string =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

// No booking of the User's own is left out of their day.
const NO_SPAN = { start: -1, end: -1 };

// The User's own day on the 파티's day, its Classes and Quests, as spans with no words.
function ownDayOf(date: string | null, quests: Parameters<typeof fixedOnDay>[0] | undefined): OwnSpan[] {
  if (date === null || quests === undefined) {
    return [];
  }
  return fixedOnDay(quests, date, NO_SPAN).map(({ start, end }) => ({
    startAt: `${date}T${clock(start)}:00+09:00`,
    endAt: `${date}T${clock(Math.min(end, 24 * 60 - 1))}:00+09:00`,
  }));
}

// The 파티's band over the User's own day, made again only when the card or the User's Quests change.
function usePartyBand(card: InvitationCard | null): ReturnType<typeof partyBandOf> {
  const { data: quests } = useQuery(questsQuery);
  return useMemo(() => {
    if (card === null) {
      return null;
    }
    const now = new Date();
    const day = bandDayOf(card.steps, card.gathering?.startAt ?? null, now);
    return partyBandOf(card.steps, ownDayOf(day, quests), now, day);
  }, [card, quests]);
}

// The panel's step, low when the scene opens (the scene's heights, 2026-11-30: the map comes first), and low again for
// each new invitation. A drag down from low closes it as ✕ does.
function useSceneRaising(cardId: string | null, close: () => void): Raising {
  const [level, setLevel] = useState<Level>('low');
  useEffect(() => {
    setLevel('low');
  }, [cardId]);
  return useMemo(() => ({ level, setLevel, close }), [level, close]);
}

// 거절 · 수락 at the screen's bottom, over the card's room for them (`barRoom`), as the answer's main button stands.
function Footer({ onHeight, ...buttons }: ButtonsProps & { onHeight: (height: number) => void }): ReactElement {
  const { bottom } = useSafeAreaInsets();
  return (
    <View
      onLayout={({ nativeEvent }) => {
        onHeight(nativeEvent.layout.height);
      }}
      style={[styles.footer, { bottom: bottom + space[4] }]}
      testID="invitation-footer"
    >
      <InvitationButtons {...buttons} />
    </View>
  );
}

// The map keeps no room for a bar that is not there, nor once the scene goes (PR 840's review), so that a made Quest's
// map opened next keeps none.
function useBarRoom(shown: boolean, onBarHeight: (height: number) => void): void {
  useEffect(() => {
    if (!shown) {
      onBarHeight(0);
    }
  }, [shown, onBarHeight]);
  useEffect(
    () => (): void => {
      onBarHeight(0);
    },
    [onBarHeight],
  );
}

interface InvitationFrameProps {
  invitation: ReceivedInvitation;
  room: Room;
  onHeight: (height: number) => void;
  // The time bar's height, which the map keeps clear at its top.
  onBarHeight: (height: number) => void;
}

// The received invitation as its party scene in the answer frame: the shared time card on top, read-only and folded as
// it opens, and the answer frame's own sheet, one column the same at every height, which takes only the heights its
// content needs (`fit`): a short one has one. 거절 · 수락 stand under it, above the screen's bottom, as the answer's
// main button does. No pill, input, or tab bar.
export function InvitationFrame({ invitation, room, onHeight, onBarHeight }: InvitationFrameProps): ReactElement {
  const { bottom } = useSafeAreaInsets();
  const { card, failed, busy, accept, decline, closeCard, retry, step } = invitation;
  const band = usePartyBand(card);
  const raising = useSceneRaising(card?.id ?? null, closeCard);
  const link = useSheetLink(raising);
  const [footer, setFooter] = useState(0);
  useBarRoom(band !== null, onBarHeight);
  const shown = card !== null;
  return (
    <SheetLinkContext value={link}>
      <View style={styles.scene} testID="invitation-scene">
        <View style={styles.top}>{band === null ? null : <FixedBar band={band} onHeight={onBarHeight} />}</View>
        <FrameCard
          barRoom={bottom + space[4] + (shown ? footer + space[3] : 0)}
          chip={<Text style={styles.whose}>{whoseOf(card)}</Text>}
          closeLabel={CLOSE_INVITATION}
          onClose={closeCard}
          fit
          onHeight={onHeight}
          raising={raising}
          stageHeight={room.stage?.height ?? null}
          testID="invitation-frame"
        >
          <ReceivedInvitationCard
            busy={busy}
            framed
            card={card}
            failed={failed}
            step={step}
            onAccept={accept}
            onClose={closeCard}
            onDecline={decline}
            onRetry={retry}
          />
        </FrameCard>
        {shown ? <Footer busy={busy} onAccept={accept} onDecline={decline} onHeight={setFooter} /> : null}
      </View>
    </SheetLinkContext>
  );
}

const styles = StyleSheet.create({
  scene: { ...StyleSheet.absoluteFill, pointerEvents: 'box-none' },
  top: { ...StyleSheet.absoluteFill, pointerEvents: 'box-none' },
  footer: { position: 'absolute', left: OPEN_EDGE, right: OPEN_EDGE },
  whose: { ...text.label, flexShrink: 1, color: color.inkMuted },
});
