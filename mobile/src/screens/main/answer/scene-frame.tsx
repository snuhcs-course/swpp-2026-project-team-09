/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import { type ReactElement, type ReactNode, useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { questsQuery } from '@/api/queries';
import { color, space, text } from '@/design-system';
import { Text } from '@/design-system/scaled-text';
import { fixedOnDay } from '@/features/assistant/booking-day';
import { bandDayOf, type OwnSpan, partyBandOf, type PartyStep } from '@/features/party/party-scene';
import type { Room } from '../layout';
import type { Level } from './card-levels';
import { FrameCard } from './frame-card';
import { barRoomOver, OPEN_EDGE } from './frame-card-parts';
import type { Raising } from './raise-handle';
import { SheetLinkContext, useSheetLink } from './sheet-link';
import { FixedBar } from './time-bar';

// The party scene's frame (the 파티 decisions of 2026-11-29, moved out of `invitation-frame.tsx` for every entry): the
// shared time card on top, read-only and folded as it opens, and the answer frame's own sheet, one column the same at
// every height, which takes only the heights its content needs (`fit`). Its actions stand under it, above the screen's
// bottom, as the answer's main button does. No pill, input, or tab bar.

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

// The 파티's band over the User's own day, made again only when the steps or the User's Quests change.
function usePartyBand(steps: readonly PartyStep[] | null, gatheringAt: string | null): ReturnType<typeof partyBandOf> {
  const { data: quests } = useQuery(questsQuery);
  return useMemo(() => {
    if (steps === null) {
      return null;
    }
    const now = new Date();
    const day = bandDayOf(steps, gatheringAt, now);
    return partyBandOf(steps, ownDayOf(day, quests), now, day);
  }, [steps, gatheringAt, quests]);
}

// The sheet's step, low as each scene opens. A drag down from low closes it as ✕ does.
function useSceneRaising(sceneId: string | null, close: () => void): Raising {
  const [level, setLevel] = useState<Level>('low');
  useEffect(() => {
    setLevel('low');
  }, [sceneId]);
  return useMemo(() => ({ level, setLevel, close }), [level, close]);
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

interface FooterProps {
  testID: string;
  onHeight: (height: number) => void;
  children: ReactNode;
}

// The scene's actions at the screen's bottom, over the sheet's room for them (`barRoom`).
function Footer({ testID, onHeight, children }: FooterProps): ReactElement {
  const { bottom } = useSafeAreaInsets();
  return (
    <View
      onLayout={({ nativeEvent }) => {
        onHeight(nativeEvent.layout.height);
      }}
      style={[styles.footer, { bottom: bottom + space[4] }]}
      testID={`${testID}-footer`}
    >
      {children}
    </View>
  );
}

export interface SceneFrameProps {
  // Which scene, by which the sheet opens low again; null while it is read.
  sceneId: string | null;
  // The 파티's steps for its time card, null while they are read; and its gathering's start, the card's day.
  steps: readonly PartyStep[] | null;
  gatheringAt: string | null;
  // The sheet head's words, and what a screen reader says for its ✕.
  kicker: string;
  closeLabel: string;
  onClose: () => void;
  // The actions under the sheet; null for none.
  actions: ReactNode;
  // The ids' stem: `<testID>-scene`, `<testID>-frame`, `<testID>-footer`.
  testID: string;
  room: Room;
  onHeight: (height: number) => void;
  // The time bar's height, which the map keeps clear at its top.
  onBarHeight: (height: number) => void;
  children: ReactNode;
}

export function SceneFrame(props: SceneFrameProps): ReactElement {
  const { sceneId, steps, gatheringAt, kicker, closeLabel, onClose, actions, testID, room } = props;
  const { bottom } = useSafeAreaInsets();
  const band = usePartyBand(steps, gatheringAt);
  const raising = useSceneRaising(sceneId, onClose);
  const link = useSheetLink(raising);
  const [footer, setFooter] = useState(0);
  useBarRoom(band !== null, props.onBarHeight);
  return (
    <SheetLinkContext value={link}>
      <View style={styles.scene} testID={`${testID}-scene`}>
        <View style={styles.top}>{band === null ? null : <FixedBar band={band} onHeight={props.onBarHeight} />}</View>
        <FrameCard
          barRoom={barRoomOver(actions === null ? bottom : bottom + space[4] + footer)}
          chip={<Text style={styles.kicker}>{kicker}</Text>}
          closeLabel={closeLabel}
          fit
          onClose={onClose}
          onHeight={props.onHeight}
          raising={raising}
          stageHeight={room.stage?.height ?? null}
          testID={`${testID}-frame`}
        >
          {props.children}
        </FrameCard>
        {actions === null ? null : (
          <Footer onHeight={setFooter} testID={testID}>
            {actions}
          </Footer>
        )}
      </View>
    </SheetLinkContext>
  );
}

const styles = StyleSheet.create({
  scene: { ...StyleSheet.absoluteFill, pointerEvents: 'box-none' },
  top: { ...StyleSheet.absoluteFill, pointerEvents: 'box-none' },
  footer: { position: 'absolute', left: OPEN_EDGE, right: OPEN_EDGE },
  kicker: { ...text.label, flexShrink: 1, color: color.inkMuted },
});
