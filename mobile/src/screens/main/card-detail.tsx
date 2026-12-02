/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { router } from 'expo-router';
import { type ReactElement, useEffect, useSyncExternalStore } from 'react';
import { useEventView } from '@/features/events/use-events';
import type { CardDetail } from '@/features/map/adapter';
import { openCard } from '@/push/asked-card';
import { EventDetailSheet } from '../events/event-detail-sheet';
import { openPost } from '../party/post-opening';
import type { PickedEvent } from '../events/event-sheets';

interface EventDetailProps {
  eventId: string;
  open: boolean;
  onClose: () => void;
  onParty: (event: PickedEvent) => void;
}

// The 행사 tab's detail sheet of the event, over the map, whose party button opens the sheet of the 파티 gathering for
// it over this one, as the card's own button does.
function EventDetail({ eventId, open, onClose, onParty }: EventDetailProps): ReactElement {
  const view = useEventView(eventId);
  return (
    <EventDetailSheet
      action={{
        kind: 'party',
        onPress: ({ id, title }) => {
          onParty({ id, title });
        },
      }}
      event={open ? view : null}
      onClose={onClose}
      onMap={({ id }) => {
        onClose();
        openCard({ kind: 'event', id });
      }}
    />
  );
}

// What a card's 자세히 보기 and a press on its name open (P06 ticket 106): an event's detail sheet, or a 파티's 모집글
// or room. The event shown is kept here, apart from the screen, and its sheet stands with the event sheets the map
// already holds (`CardDetailHost`), so the map screen itself carries none of it. Once opened, the sheet stays mounted
// so that it closes with its slide.
type Shown = { eventId: string; open: boolean } | null;

let shown: Shown = null;
const listeners = new Set<() => void>();

function show(next: Shown): void {
  shown = next;
  for (const listener of listeners) {
    listener();
  }
}

function forget(): void {
  show(null);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function openCardDetail(detail: CardDetail): void {
  if (detail.action === 'event') {
    show({ eventId: detail.eventId, open: true });
  } else if (detail.action === 'room') {
    router.push(`/room/${detail.questId}`);
  } else {
    openPost(detail.questId);
  }
}

// The event's detail sheet, whose party button opens the sheet of the 파티 that gather for it (`onParty`). Gone with
// the screen that holds it, it forgets the event.
export function CardDetailHost({ onParty }: { onParty: (event: PickedEvent) => void }): ReactElement | null {
  const current = useSyncExternalStore(subscribe, () => shown);
  useEffect(() => forget, []);
  return current === null ? null : (
    <EventDetail
      eventId={current.eventId}
      onClose={() => {
        show({ ...current, open: false });
      }}
      onParty={onParty}
      open={current.open}
    />
  );
}
