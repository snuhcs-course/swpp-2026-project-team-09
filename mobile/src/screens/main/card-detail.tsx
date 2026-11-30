/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { router } from 'expo-router';
import { type ReactElement, useState } from 'react';
import { useEventView } from '@/features/events/use-events';
import type { CardDetail } from '@/features/map/adapter';
import { EventDetailSheet } from '../events/event-detail-sheet';
import { type PickedEvent, useEventSheetsOver } from '../events/event-sheets';

interface EventDetailProps {
  eventId: string;
  open: boolean;
  onClose: () => void;
  onParty: (event: PickedEvent) => void;
}

// The 행사 tab's detail sheet of the event, over the map, whose party button opens the sheet of the 파티 gathering for
// it, as the card's own button does.
function EventDetail({ eventId, open, onClose, onParty }: EventDetailProps): ReactElement {
  const view = useEventView(eventId);
  return (
    <EventDetailSheet
      action={{
        kind: 'party',
        onPress: ({ id, title }) => {
          onClose();
          onParty({ id, title });
        },
      }}
      event={open ? view : null}
      onClose={onClose}
    />
  );
}

// What a card's 자세히 보기 and a press on its name open (P06 ticket 106): an event's detail sheet, or a 파티's 모집글
// or room. The sheet is mounted from the first press on, so that it closes with its slide.
function useCardDetail(onParty: (event: PickedEvent) => void): {
  open: (detail: CardDetail) => void;
  sheet: ReactElement | null;
} {
  const [shown, setShown] = useState<{ eventId: string; open: boolean } | null>(null);
  return {
    open: (detail) => {
      if (detail.action === 'event') {
        setShown({ eventId: detail.eventId, open: true });
      } else {
        router.push(detail.action === 'room' ? `/room/${detail.questId}` : `/post/${detail.questId}`);
      }
    },
    sheet:
      shown === null ? null : (
        <EventDetail
          eventId={shown.eventId}
          onClose={() => {
            setShown({ ...shown, open: false });
          }}
          onParty={onParty}
          open={shown.open}
        />
      ),
  };
}

// The sheets a map card opens over the map: the 파티 gathering for an event, which its "같이 갈 사람 찾기" opens, and
// what its 자세히 보기 opens.
export interface CardSheets {
  onEventParties: (event: PickedEvent) => void;
  onDetail: (detail: CardDetail) => void;
  sheets: ReactElement;
}

export function useCardSheets(): CardSheets {
  const eventSheets = useEventSheetsOver();
  const detail = useCardDetail(eventSheets.open);
  return {
    onEventParties: eventSheets.open,
    onDetail: detail.open,
    sheets: (
      <>
        {eventSheets.sheet}
        {detail.sheet}
      </>
    ),
  };
}
