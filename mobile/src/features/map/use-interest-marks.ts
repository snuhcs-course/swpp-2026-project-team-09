/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 * 2026-12-13  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type QueryClient, queryOptions, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useRef } from 'react';
import type { InterestMatches } from '@/api/interest-types';
import type { RecruitingQuest } from '@/api/party-types';
import {
  globalEventsQuery,
  INTERESTS_KEY,
  interestMatchesQuery,
  interestsQuery,
  notificationsQuery,
  questsQuery,
  recruitingQuestsQuery,
} from '@/api/queries';
import type { ScreenData } from '@/api/screen-data';
import type { GlobalEvent } from '@/api/types';
import type { KeptNotification } from '@/api/waiting-types';
import type { Chat } from '@/features/assistant/use-chat';
import { useNow } from '@/hooks/use-now';
import { keepOpenedMarks, readOpenedMarks } from '@/storage/opened-marks';
import { type CardView, cardId } from './adapter';
import { cardsWithMarks, type InterestMark, marksAlone, marksOf, sourcesOf, toldItems } from './interest-marks';

// The interest marks of the everyday map (P05 ticket 13), and what a press on one does.

const OPENED_KEY = ['opened-marks'] as const;
// The items opened on this phone, read once per sign-in: the cache is cleared at a sign-out.
const openedQuery = queryOptions({ queryKey: OPENED_KEY, queryFn: readOpenedMarks, staleTime: Infinity });
// The items of the mark whose card is open, which stay on the map though opened until the card closes.
const SHOWING_KEY = ['opened-marks', 'showing'] as const;
const NONE_SHOWING: readonly string[] = [];
const showingQuery = queryOptions({
  queryKey: SHOWING_KEY,
  queryFn: () => NONE_SHOWING,
  initialData: NONE_SHOWING,
  staleTime: Infinity,
});

const MINUTE_MS = 60_000;
const NO_MARKS: ReadonlyMap<string, InterestMark> = new Map();
// Kept once, so that what is read anew keeps the marks and the cards as they were.
const NO_NOTIFICATIONS: readonly KeptNotification[] = [];
const NO_RECRUITING: readonly RecruitingQuest[] = [];
const NONE_OPENED: readonly string[] = [];

export interface InterestMarks {
  // Null for the map without marks: a main server without the matches (404), or a failed read.
  marks: readonly InterestMark[] | null;
  // The matches or the watched interests are still being read.
  pending: boolean;
  recruiting: readonly RecruitingQuest[];
}

interface Read {
  matches: InterestMatches;
  watchesSomething: boolean;
  events: readonly GlobalEvent[];
  recruiting: readonly RecruitingQuest[];
  kept: readonly KeptNotification[];
  opened: readonly string[] | null;
  held: ReadonlySet<string>;
  at: number;
}

function marksFrom({ matches, watchesSomething, events, recruiting, kept, opened, held, at }: Read): InterestMark[] {
  return marksOf({
    sources: sourcesOf(matches, watchesSomething, events, new Date(at)),
    events,
    recruiting,
    told: toldItems(kept),
    opened: opened === null ? null : new Set(opened),
    held,
  });
}

// The marks from the matches and the watched interests, the events and recruiting Quests the map
// draws, the kept Notifications, the items opened on this phone, and the Quests the User holds, with the items of an open
// mark's card kept as held. A failed read of the Notifications only means no
// red dot, and a failed read of the opened items counts as none opened.
export function useInterestMarks(): InterestMarks {
  const at = useNow(MINUTE_MS);
  const matches = useQuery(interestMatchesQuery);
  const watched = useQuery(interestsQuery);
  const notices = useQuery(notificationsQuery);
  const kept = notices.data ?? NO_NOTIFICATIONS;
  const events = useQuery(globalEventsQuery);
  const recruiting = useQuery(recruitingQuestsQuery);
  const opened = useQuery(openedQuery);
  const mine = useQuery(questsQuery);
  const quests = mine.data;
  const showing = useQuery(showingQuery).data;
  const held = useMemo(
    () => new Set([...(quests ?? []).map(({ id }) => cardId.quest(id)), ...showing]),
    [quests, showing],
  );
  // Nothing is drawn that will leave: the marks wait for what the phone opened, the Notifications and the Quests held.
  const pending = [matches, watched, events, recruiting, notices, opened, mine].some(({ isPending }) => isPending);
  const found = !pending && !matches.isError ? (matches.data ?? null) : null;
  // The profile's hashtags match nothing: a User with hashtags and no watched interest gets today's events.
  const watchesSomething = (watched.data?.length ?? 0) > 0;
  const openedIds = opened.data ?? (opened.isError ? NONE_OPENED : null);
  const marks = useMemo(
    () =>
      found === null
        ? null
        : marksFrom({
            matches: found,
            watchesSomething,
            events: events.data ?? [],
            recruiting: recruiting.data ?? NO_RECRUITING,
            kept,
            opened: openedIds,
            held,
            at,
          }),
    [found, watchesSomething, events.data, recruiting.data, kept, openedIds, held, at],
  );
  const shownRecruiting = recruiting.data ?? NO_RECRUITING;
  return useMemo(() => ({ marks, pending, recruiting: shownRecruiting }), [marks, pending, shownRecruiting]);
}

// The map's cards: those the marks keep, none yet while the marks are read, or all of them without marks.
export function withInterestMarks(
  cards: ScreenData<CardView[]>,
  { marks, pending, recruiting }: InterestMarks,
  at: Date,
): ScreenData<CardView[]> {
  if (pending) {
    return { ...cards, data: undefined, isPending: true };
  }
  return marks === null || cards.data === undefined
    ? cards
    : { ...cards, data: cardsWithMarks(cards.data, marks, recruiting, at) };
}

function keepOpened(queryClient: QueryClient, items: readonly string[]): void {
  queryClient.setQueryData<string[]>(OPENED_KEY, (last) => [...new Set([...(last ?? []), ...items])]);
  keepOpenedMarks(items).catch(() => null);
}

export interface MarkPresses {
  // The marks by the id of the card whose marker stands for each.
  byId: ReadonlyMap<string, InterestMark>;
  // A press on the map: every press goes on to `onThing`, which opens the card; one on a mark also clears its red dot.
  pressing: (onThing: (id: string) => void) => (id: string) => void;
}

// The matches change with no signal when the Assistant keeps or drops an interest: the interests are read again after
// each answer.
function useMatchesRefresh(bubbles: Chat['bubbles']): void {
  const queryClient = useQueryClient();
  const answers = bubbles.filter(({ role }) => role === 'assistant').length;
  const last = useRef<number | null>(null);
  useEffect(() => {
    if (last.current !== null && last.current !== answers) {
      void queryClient.invalidateQueries({ queryKey: INTERESTS_KEY });
    }
    last.current = answers;
  }, [answers, queryClient]);
}

// A press on a mark opens its card as a press on any other thing does: the item's card, or the place's for several
// items at one point. Its items are kept as opened and lose the red dot, and stay on the map while `selected`, the
// open card, is the mark's or one of its items'; once the card closes, the keep rule takes them off. `cards` are the
// map's, by which a mark sharing its point with another thing leaves the place's card as it is.
export function useMarkPresses(chat: Chat, cards: readonly CardView[], selected: string | null): MarkPresses {
  const { marks } = useInterestMarks();
  const byId = useMemo(() => (marks === null ? NO_MARKS : marksAlone(marks, cards)), [marks, cards]);
  const queryClient = useQueryClient();
  useMatchesRefresh(chat.bubbles);
  useEffect(() => {
    const showing = queryClient.getQueryData<readonly string[]>(SHOWING_KEY) ?? NONE_SHOWING;
    if (showing.length > 0 && (selected === null || !showing.includes(selected))) {
      queryClient.setQueryData(SHOWING_KEY, NONE_SHOWING);
    }
  }, [selected, queryClient]);
  return {
    byId,
    pressing: (onThing) => (id) => {
      const mark = byId.get(id);
      if (mark !== undefined) {
        queryClient.setQueryData(SHOWING_KEY, [mark.id, ...mark.items]);
        keepOpened(queryClient, mark.items);
      }
      onThing(id);
    },
  };
}
