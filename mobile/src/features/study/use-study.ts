/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import type { LibrarySpace } from '@/api/assistant-types';
import { studySpacesQuery } from '@/api/queries';
import { now } from '@/clock';
import type { CardView } from '@/features/map/adapter';
import { useLayerFailureToast } from '@/features/map/use-layer-failure';
import { siteBookTime, siteDate } from '@/library/cards/times';
import type { SeatListQuery } from '@/library/client';
import { library } from '@/library/library';
import { useLibrarySession } from '@/library/library-session';
import { seatCount, slotNow, toStudyCards } from './adapter';

const NO_CARDS: readonly CardView[] = [];

const FAILED = '공부공간 정보를 불러오지 못했어요';

// The pins of the 공부공간 layer, each with its card, while `on`: the buildings, asked again each time the layer is
// turned on, since they follow 내 정보. Until they answer, and after a failure, none.
export function useStudyCards(on: boolean): readonly CardView[] {
  const { data, isError, errorUpdatedAt } = useQuery({ ...studySpacesQuery, enabled: on, staleTime: 0 });
  useLayerFailureToast(on, errorUpdatedAt, FAILED);
  return useMemo(() => (on && !isError && data !== undefined ? toStudyCards(data) : NO_CARDS), [on, isError, data]);
}

// 관정관's seats as its card shows them: without a Library Session, `loggedOut`, and nothing is asked of the library;
// with one, the free and the total seats of the sectors bookable now, read by the phone and kept on it. No sector
// bookable now is `none` from the first render, as nothing is read: the card shows the hours alone. A read that fails
// is `failed`, so that the line shown while reading keeps its row and the card's top stays where it opened (P06 ticket
// 134).
export type LiveSeats =
  | { state: 'loggedOut' }
  | { state: 'loading' }
  | { state: 'none' }
  | { state: 'failed' }
  | { state: 'counted'; free: number; total: number };

// The seat lists to read now, one per sector bookable now.
function readsNow(sectors: readonly LibrarySpace[]): SeatListQuery[] {
  const at = now();
  return sectors.flatMap((sector) => {
    const slot = slotNow(sector, at);
    return slot === null
      ? []
      : [
          {
            roomNo: sector.roomNo,
            sectorNo: sector.sectorNo,
            useTime: slot.minutes,
            bookDate: siteDate(slot.date),
            bookTime: siteBookTime(slot.start, slot.minutes),
          },
        ];
  });
}

async function countSeats(reads: readonly SeatListQuery[]): Promise<LiveSeats> {
  return { state: 'counted', ...seatCount(await Promise.all(reads.map((read) => library.seats(read)))) };
}

export function useLiveSeats(sectors: readonly LibrarySpace[] | null): LiveSeats | null {
  const { loggedIn } = useLibrarySession();
  const [seats, setSeats] = useState<LiveSeats>({ state: 'loading' });
  const reads = useMemo(() => (sectors === null ? [] : readsNow(sectors)), [sectors]);
  useEffect(() => {
    let current = true;
    if (reads.length === 0 || !loggedIn) {
      return (): void => {
        current = false;
      };
    }
    setSeats({ state: 'loading' });
    countSeats(reads).then(
      (counted) => {
        if (current) {
          setSeats(counted);
        }
      },
      () => {
        if (current) {
          setSeats({ state: 'failed' });
        }
      },
    );
    return (): void => {
      current = false;
    };
  }, [reads, loggedIn]);
  if (sectors === null) {
    return null;
  }
  if (!loggedIn) {
    return { state: 'loggedOut' };
  }
  return reads.length === 0 ? { state: 'none' } : seats;
}
