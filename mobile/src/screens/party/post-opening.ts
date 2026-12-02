/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { router } from 'expo-router';
import { useSyncExternalStore } from 'react';

// The 모집글 open, one at a time, whichever way it was opened: 찾기's cards, 보낸 신청, an event's 모집 중인 파티, the
// Assistant's cards and the map's (P06-201). A sheet it was opened from stays under it.
let opened: string | null = null;
const watchers = new Set<() => void>();

function show(questId: string | null): void {
  opened = questId;
  for (const watcher of watchers) {
    watcher();
  }
}

function watch(watcher: () => void): () => void {
  watchers.add(watcher);
  return (): void => {
    watchers.delete(watcher);
  };
}

export function openPost(questId: string): void {
  show(questId);
}

export function closePost(): void {
  show(null);
}

// The room of a 파티 the User is in, in place of its post: one they hold already, or one they have just joined.
export function openRoom(questId: string): void {
  if (opened === questId) {
    closePost();
    router.push(`/room/${questId}`);
  }
}

// The post open now, for `PostSheetHost`.
export function useOpenedPost(): string | null {
  return useSyncExternalStore(watch, () => opened);
}
