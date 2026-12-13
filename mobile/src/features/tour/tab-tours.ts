/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 * 2026-12-07  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type { TourKept } from './rules';
import type { AnchorName } from './script';

// The tabs' own short tours (P09 ticket 09): on the real screens, with no Practice and no "예시 화면", each step shown
// once, on a visit of its tab after the Tour ended or was skipped while its thing is on screen. The map has none: the
// Tour covers it.

export type TourTab = 'party' | 'events' | 'today' | 'me';

export const TOUR_TABS: readonly TourTab[] = ['party', 'events', 'today', 'me'];

export const TAB_NAMES: Record<TourTab, string> = { party: '파티', events: '행사', today: '오늘', me: '내 정보' };

export interface TabStep {
  anchor: AnchorName;
  says: string;
}

// The guide's lines for each tab, in 반말 as in the Tour.
export const TAB_TOURS: Record<TourTab, readonly TabStep[]> = {
  party: [
    { anchor: 'party.tabs', says: '찾기는 모집 중인 파티, 내 파티는 내가 들어간 파티, 초대는 받은 초대야.' },
    { anchor: 'party.post', says: '모집글을 누르면 언제, 어디서, 누가 오는지 보고 참여할 수 있어.' },
    { anchor: 'party.write', says: '직접 모으고 싶으면 여기서 모집글을 써.' },
  ],
  events: [
    { anchor: 'events.filters', says: '오늘, 이번 주, 파티 모집 중으로 골라 봐.' },
    { anchor: 'events.star', says: '별을 누르면 관심 행사가 돼. 위의 별로 모아 볼 수 있어.' },
    { anchor: 'events.party', says: '같이 갈 사람은 여기서 찾거나 직접 모아.' },
  ],
  today: [
    { anchor: 'today.waiting', says: '답을 기다리는 초대와 신청이 맨 위에 모여.' },
    { anchor: 'today.quests', says: '오늘 퀘스트가 시간 순으로 있어. 누르면 그 퀘스트가 열려.' },
    { anchor: 'today.library', says: '도서관 자리 예약도 여기서 확인해.' },
  ],
  me: [
    { anchor: 'me.week', says: '시간표를 넣어 두면 AI가 수업 사이 빈 시간에 맞춰 짜 줘.' },
    { anchor: 'me.week.add', says: '직접 넣어도 되고, 시간표 사진 한 장이면 돼.' },
    { anchor: 'me.sharing', says: '위치는 네가 켤 때만 나가. 친구마다 얼마나 보일지도 정할 수 있어.' },
    { anchor: 'me.friends', says: '친구는 여기서 추가해. ID나 초대 링크로 돼.' },
  ],
};

const NONE: ReadonlySet<AnchorName> = new Set();

// The things a tab's tour lights, in its order.
export function tabSteps(tab: TourTab): readonly AnchorName[] {
  return TAB_TOURS[tab].map(({ anchor }) => anchor);
}

// Whether a tab's tour is due on a visit: the Tour ended or was skipped, and a step of the tab's was not seen yet.
// Until what the phone keeps is read, nothing is due.
export function tabTourDue(
  kept: TourKept | null | undefined,
  seen: ReadonlySet<AnchorName> | undefined,
  tab: TourTab,
): boolean {
  if (kept === undefined || kept === null || seen === undefined) {
    return false;
  }
  return (kept.state === 'finished' || kept.state === 'declined') && tabSteps(tab).some((step) => !seen.has(step));
}

// The first step a visit of the tab wants: the first not in `seen`, or null with every step seen. Once its thing is on
// screen the tab's tour starts, without waiting out the time the tab has to settle (ticket 11).
export function firstStepWanted(tab: TourTab, seen: ReadonlySet<AnchorName> = NONE): AnchorName | null {
  return tabSteps(tab).find((step) => !seen.has(step)) ?? null;
}

// The tab's steps after `after` that a tour would show now, in their order: those whose thing is on screen and that
// are not in `seen`. A step whose thing is missing is left out and stays unseen, for a later visit. -1 asks from the
// first step; a replay from 내 정보 passes no `seen`, and shows the whole tour.
export function stepsAhead(
  tab: TourTab,
  after: number,
  names: ReadonlySet<AnchorName>,
  seen: ReadonlySet<AnchorName> = NONE,
): number[] {
  return TAB_TOURS[tab].flatMap(({ anchor }, index) =>
    index > after && names.has(anchor) && !seen.has(anchor) ? [index] : [],
  );
}

// The first of `stepsAhead`, or null: with none at all a visit starts nothing.
export function nextStepOn(
  tab: TourTab,
  after: number,
  names: ReadonlySet<AnchorName>,
  seen: ReadonlySet<AnchorName> = NONE,
): number | null {
  return stepsAhead(tab, after, names, seen)[0] ?? null;
}

// The room of a screen that scrolls in which a lit thing stands whole: under the screen's title, and above the tab
// bar.
export interface ScrollRoom {
  top: number;
  bottom: number;
}

// How far a screen scrolls to show a lit thing that spans `y` to `y + height`: as little as brings it whole into the
// room, so that what stands around it stays on screen, and nothing when it is in the room already. A thing under the
// room comes up until its foot is at the room's foot; one over it, or taller than the room, comes to the room's top.
export function scrollToShow({ y, height }: { y: number; height: number }, room: ScrollRoom): number {
  const over = y - room.top;
  const under = y + height - room.bottom;
  if (over < 0 || height > room.bottom - room.top) {
    return over;
  }
  return Math.max(under, 0);
}

export function isTourTab(value: unknown): value is TourTab {
  return typeof value === 'string' && (TOUR_TABS as readonly string[]).includes(value);
}

export function isTabStep(value: unknown): value is AnchorName {
  return typeof value === 'string' && TOUR_TABS.some((tab) => (tabSteps(tab) as readonly string[]).includes(value));
}
