/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-14  Opus 5.5   prompted by TaeHyun79
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-29  Opus 5.5   prompted by Jaehyun0320
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { router } from 'expo-router';
import type { NotificationResponse } from 'expo-notifications';
import { useEffect, useRef } from 'react';
import { openCard } from './asked-card';
import { showFriendSheet } from '@/features/friends/friend-sheet-asked';
import { readCardAddress, roomAddress } from './card-address';
import { clearLastPushTap, lastPushTap, onPushTap } from './device';
import { arrivedBy, pushIdOf, track } from '@/telemetry';
import { pushKind } from './push-kind';

// A tapped push opens the address in its data once the User is here, as Invite Links do: the tap that started the
// app, and each tap while it runs. At a cold start the same tap can come both ways; its identifier lets it open once.
export function useNotificationLinks(here: boolean): void {
  const handled = useRef<string | null>(null);
  useEffect((): (() => void) | void => {
    if (!here) {
      return;
    }
    const open = (response: NotificationResponse | null): void => {
      if (response === null) {
        return;
      }
      const { identifier, content } = response.notification.request;
      const address = readCardAddress(content.data?.url);
      if (address === null || identifier === handled.current) {
        return;
      }
      handled.current = identifier;
      clearLastPushTap();
      track('push_opened', { kind: pushKind(content.data?.kind), ...pushIdOf(content.data?.pushId) });
      // The action that follows began from this notification (P08 ticket 19).
      arrivedBy('push');
      // A 파티's own news opens its room over where the User is, in one move: through the map's `card` it would show
      // the map first and then slide the room in (P06 ticket 37).
      if (address.kind === 'room') {
        router.push(roomAddress(address.id));
        return;
      }
      // A new friendship opens the Friend's sheet over where the User is.
      if (address.kind === 'friend') {
        showFriendSheet(address.id);
        return;
      }
      // Any other card opens on the map, in one move too (P06 ticket 63).
      openCard(address);
    };
    open(lastPushTap());
    return onPushTap(open);
  }, [here]);
}
