/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQueryClient } from '@tanstack/react-query';
import { useSyncExternalStore } from 'react';
import { friendsQuery } from '@/api/queries';
import type { Friend } from '@/api/types';

// The Friend whose sheet is asked, by User id, until it is closed: asked by an acceptance on this phone, by 오늘's
// record of the new friendship and by its push, `friend:<userId>`.
let asked: string | null = null;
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

export function useAskedFriendSheet(): string | null {
  return useSyncExternalStore(subscribe, () => asked);
}

export function showFriendSheet(userId: string): void {
  asked = userId;
  tell();
}

export function closeFriendSheet(): void {
  if (asked !== null) {
    asked = null;
    tell();
  }
}

// The Friend an acceptance made: the one by that name who was not among the Friends before, or, when the list was not
// read before, the only one by that name.
export function newFriendOf(name: string, before: readonly string[] | null, after: readonly Friend[]): Friend | null {
  const named = after.filter((friend) => friend.name === name);
  const added = before === null ? named : named.filter(({ id }) => !before.includes(id));
  const [only] = added;
  return only !== undefined && added.length === 1 ? only : null;
}

// Runs an acceptance and, once it made the two Friends, opens the sheet of the new Friend, as the moment's look. `made`
// says whether the answer made them Friends; a Friend Request sent may only wait.
export function useBefriend(): <Answer>(
  name: string,
  accept: () => Promise<Answer>,
  made?: (answer: Answer) => boolean,
) => Promise<Answer> {
  const queryClient = useQueryClient();
  return async (name, accept, made = () => true) => {
    const before = queryClient.getQueryData(friendsQuery.queryKey)?.map(({ id }) => id) ?? null;
    const answer = await accept();
    if (made(answer)) {
      const after = await queryClient.fetchQuery({ ...friendsQuery, staleTime: 0 }).catch(() => null);
      const friend = after === null ? null : newFriendOf(name, before, after);
      if (friend !== null) {
        showFriendSheet(friend.id);
      }
    }
    return answer;
  };
}
