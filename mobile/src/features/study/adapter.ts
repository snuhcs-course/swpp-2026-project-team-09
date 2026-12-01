/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { LibrarySpace } from '@/api/assistant-types';
import type { StudyBuilding, StudySpace } from '@/api/study-types';
import { type CardView, cardId, type StudyRow } from '@/features/map/adapter';
import { seatState } from '@/library/cards/seats';
import { tappedSlot } from '@/library/cards/made';
import type { Slot } from '@/library/cards/payloads';
import { minutesOf } from '@/library/cards/times';
import type { LibrarySeat } from '@/library/replies';
import { shortTitle } from '@/features/map/short-name';
import { ROUTE_BUTTON } from '@/features/map/route-words';
import { buildingLine } from '@/features/map/building-line';

// The 공부공간 layer: one pin per building, its card listing its Study Spaces. Its pins merge with the others by the
// one rule (`mark-groups.ts`).

export const NO_HOURS = '운영 시간 확인 필요';

// "경영대학 학생만 사용할 수 있어요"; for 대학원, "대학원생만 사용할 수 있어요".
export function refusalOf(restrictedTo: string): string {
  return restrictedTo === '대학원' ? '대학원생만 사용할 수 있어요' : `${restrictedTo} 학생만 사용할 수 있어요`;
}

function rowOf({ key, name, hours, link, usable, restrictedTo }: StudySpace): StudyRow {
  return {
    key,
    name,
    hours: hours ?? NO_HOURS,
    link,
    refusal: usable ? null : refusalOf(restrictedTo ?? '일부'),
  };
}

function studyCard({ place, name, usable, liveSeats, spaces }: StudyBuilding): CardView {
  return {
    id: cardId.study(place.id),
    kind: 'study',
    mark: { type: 'place', place: 'library' },
    marker: {
      name: `공부공간 · ${name}${usable ? '' : ' · 사용할 수 없어요'}`,
      short: shortTitle(name),
      count: 0,
      minutesOld: null,
    },
    // The kind alone: where it stands is the place line's (P06-173).
    subLabel: '공부공간',
    title: name,
    lines: [{ icon: 'pin', text: buildingLine(place) }],
    primary:
      liveSeats === null ? { label: ROUTE_BUTTON, action: 'route' } : { label: '좌석 현황', action: 'library-seats' },
    secondary: null,
    position: { latitude: place.latitude, longitude: place.longitude },
    study: { rows: spaces.map((space) => rowOf(space)), sectors: liveSeats?.sectors ?? null },
    ...(usable ? {} : { muted: true }),
  };
}

export function toStudyCards(buildings: readonly StudyBuilding[]): CardView[] {
  return buildings.map((building) => studyCard(building));
}

// --- 관정관's seats ---

// The slot a seat sector is read for now, or null for one that books nothing more today.
export function slotNow(sector: LibrarySpace, now: Date): Slot | null {
  const slot = tappedSlot(sector, now, { start: null, minutes: null });
  return minutesOf(slot.start) + sector.minMinutes <= minutesOf(sector.hours.close) ? slot : null;
}

// The free and the total seats over the sectors' seat lists: free is STATUS 1 and USECNT 0, and STATUS 9, an
// accessible seat, which is not booked online, is not counted.
export function seatCount(lists: readonly (readonly LibrarySeat[])[]): { free: number; total: number } {
  const states = lists.flat().map((seat) => seatState(seat));
  const counted = states.filter((state) => state !== 'accessible');
  return { free: counted.filter((state) => state === 'free').length, total: counted.length };
}
