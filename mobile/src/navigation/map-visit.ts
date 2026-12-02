/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type Href, router, useGlobalSearchParams, usePathname } from 'expo-router';
import { useCallback, useSyncExternalStore } from 'react';
import { towardParticle } from '@/features/map/short-name';

// The one record of a visit to the map (P06-206): where the User came from when a screen sent them to a card or a
// scene on the map, and how to go back there. There is one at most, never a stack. It ends by going back, or, with
// what its origin left open dropped, when the card closes, another card opens on the map, or a tab is pressed.

export type TabName = 'main' | 'party' | 'events' | 'today' | 'me';

export interface VisitOrigin {
  // What the pill names, "행사" in "‹ 행사로 돌아가기".
  word: string;
  // The tab the User was on, or that lay under the screen they were on.
  tab: TabName;
  // The screen above the tabs that was left, opened again on the way back; null for a tab itself.
  reopen: Href | null;
  // The tab's own address parameters, such as 파티's `tab=invites`, given back on the way back.
  params?: Record<string, string>;
}

interface Visit {
  origin: VisitOrigin;
  // What the origin left open and would have closed on leaving: closed if the visit ends without going back.
  drops: Set<() => void>;
}

const TAB_WORDS: Record<TabName, string> = {
  main: '지도',
  party: '파티',
  events: '행사',
  today: '오늘',
  me: '내 정보',
};

function isTabName(name: string | undefined): name is TabName {
  return name !== undefined && Object.hasOwn(TAB_WORDS, name);
}

let visit: Visit | null = null;
// The card that stands on the map for the visit, though nothing else puts it there: `event:<id>` or `party:<id>`.
let standing: string | null = null;
let currentTab: TabName = 'main';
const listeners = new Set<() => void>();

function tell(): void {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// The tab bar says which tab is in front, by its route's name.
export function setCurrentTab(name: string | undefined): void {
  if (isTabName(name)) {
    currentTab = name;
  }
}

// Starts a visit, in place of one that is on, whose origin's open things are dropped. `card`: the address the map
// opens, which stands on it for the visit if nothing else puts it there.
export function startVisit(origin: VisitOrigin, card: string | null = null): void {
  const last = visit;
  visit = { origin, drops: new Set() };
  standing = card;
  for (const drop of last?.drops ?? []) {
    drop();
  }
  tell();
}

// Ends the visit without going back: what its origin left open closes, as on any leaving.
export function endVisit(): void {
  if (visit === null) {
    return;
  }
  const { drops } = visit;
  visit = null;
  tell();
  for (const drop of drops) {
    drop();
  }
}

// Goes back to where the visit came from, as it was: its tab, and the screen above it opened again.
export function returnFromVisit(): void {
  if (visit === null) {
    return;
  }
  const { origin } = visit;
  visit = null;
  standing = null;
  tell();
  router.navigate({ pathname: `/${origin.tab}`, params: origin.params ?? {} });
  if (origin.reopen !== null) {
    router.push(origin.reopen);
  }
}

// What a screen would close as it is left for another tab: kept while a visit is on, and closed when it ends without
// going back. False with no visit, for the caller to close it at once.
export function holdForVisit(drop: () => void): boolean {
  if (visit === null) {
    return false;
  }
  visit.drops.add(drop);
  return true;
}

// Forgets the visit with nothing closed, as a test that ended first left it.
export function forgetVisit(): void {
  visit = null;
  standing = null;
  currentTab = 'main';
  tell();
}

// The card standing for the visit is gone from the map: once its card closed, it stands no more.
export function clearStanding(): void {
  if (standing !== null) {
    standing = null;
    tell();
  }
}

// The words of the pill, "행사로 돌아가기", while a visit is on; null otherwise.
export function useVisitPill(): string | null {
  return useSyncExternalStore(subscribe, () =>
    visit === null ? null : `${towardParticle(visit.origin.word)} 돌아가기`,
  );
}

// Whether a visit is on: what floats over every tab, as the 모집글's sheet, gives way to the map meanwhile.
export function useVisitOn(): boolean {
  return useSyncExternalStore(subscribe, () => visit !== null);
}

export function useStandingCard(): string | null {
  return useSyncExternalStore(subscribe, () => standing);
}

// The screens above the tabs that send the User to the map, by the start of their address.
const SCREEN_WORDS: readonly [string, string][] = [
  ['/notifications', '알림'],
  ['/quests', '목록'],
  ['/room/', '퀘스트'],
  ['/post/', '모집글'],
];

// Where the caller's screen is, as a visit's origin: its tab, or the screen above the tabs with the tab under it. A
// screen with no word of its own is no origin. `word` names it where its address does not, as 파티's 초대.
export function useVisitOrigin(word?: string): () => VisitOrigin | null {
  const path = usePathname();
  const given = useGlobalSearchParams();
  return useCallback((): VisitOrigin | null => {
    const tab = path.slice(1);
    if (isTabName(tab)) {
      const params = Object.fromEntries(
        Object.entries(given).flatMap(([key, value]) => (typeof value === 'string' ? [[key, value]] : [])),
      );
      return tab === 'main' ? null : { word: word ?? TAB_WORDS[tab], tab, reopen: null, params };
    }
    const named = SCREEN_WORDS.find(([start]) => path.startsWith(start));
    return named === undefined ? null : { word: word ?? named[1], tab: currentTab, reopen: path as Href };
  }, [path, word, given]);
}
