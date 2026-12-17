/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-18  Opus 5.5   prompted by Jaehyun0320
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-17  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { type UseQueryOptions, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useEffectEvent, useState } from 'react';
import type { WatchedInterest } from '@/api/interest-types';
import { classesQuery, friendsQuery, interestsQuery } from '@/api/queries';
import { myUserId } from '@/auth/sign-in';
import { answerFirstRunCard, readFirstRun } from '@/storage/first-run';
import { noteOnboardingStep } from '@/telemetry';
import { answeredElsewhere, asksForInterests, cardToShow, type FirstRunCard, type FirstRunFacts } from './rules';
import { useTourHolds } from '@/features/tour/use-tour';

export interface FirstRun {
  // The card to show, while nothing else takes the bottom of the main screen.
  card: FirstRunCard | null;
  // The line over the input that opens the interests card again.
  asksForInterests: boolean;
  openInterests: () => void;
  // The card was answered, or skipped by 나중에 or by the Timetable's 다음: the phone remembers it.
  answer: (card: FirstRunCard, skipped?: boolean) => void;
}

const FIRST_RUN_KEY = 'first-run';

function lengthOf(list: readonly unknown[]): number {
  return list.length;
}

function interestCountOf(interests: WatchedInterest[] | null): number | null {
  return interests === null ? null : interests.length;
}

// What the phone keeps of the signed-in User's first-run cards.
export function firstRunWaitingQuery(enabled = true): UseQueryOptions<FirstRunCard[] | null> {
  return { queryKey: [FIRST_RUN_KEY, myUserId()], queryFn: readFirstRun, staleTime: Infinity, enabled };
}

// The Classes, watched interests, and Friends the main server has, asked for only while `enabled`.
export function useFirstRunFacts(enabled: boolean): FirstRunFacts {
  return {
    classes: useQuery({ ...classesQuery, enabled, select: lengthOf }).data,
    interests: useQuery({ ...interestsQuery, enabled, select: interestCountOf }).data,
    friends: useQuery({ ...friendsQuery, enabled, select: lengthOf }).data,
  };
}

// The first run of the signed-in User on the main screen (P05 ticket 09): what the phone keeps of its cards, and the
// Classes, watched interests, and Friends the main server has, asked for only while the User is in the first run.
export function useFirstRun(): FirstRun {
  const queryClient = useQueryClient();
  // The Tour's sheets and steps (P09) come first: the cards wait behind them, and Practice's Classes and Friends never
  // answer a card.
  const held = useTourHolds();
  const query = firstRunWaitingQuery(!held);
  const key = query.queryKey;
  const waiting = useQuery(query).data ?? null;
  const facts = useFirstRunFacts(waiting !== null && !held);
  const [again, setAgain] = useState(false);
  const answer = (card: FirstRunCard, skipped = false): void => {
    if (card === 'interests') {
      setAgain(false);
    }
    // A set-up step left (P08 ticket 18), once for each card that waited: the interests card opened again by the line
    // over the input waits no more.
    if (waiting?.includes(card) === true) {
      noteOnboardingStep('first_run_question', skipped);
    }
    queryClient.setQueryData<FirstRunCard[] | null>(key, (cards) => cards?.filter((each) => each !== card) ?? null);
    void answerFirstRunCard(card).catch(() => null);
  };
  const answerElsewhere = useEffectEvent(() => {
    for (const card of answeredElsewhere(waiting, facts)) {
      answer(card);
    }
  });
  const elsewhere = answeredElsewhere(waiting, facts).join(' ');
  useEffect(() => {
    if (elsewhere !== '') {
      answerElsewhere();
    }
  }, [elsewhere]);
  const card = held ? null : cardToShow(waiting, facts, again);
  return {
    card,
    asksForInterests: card === null && asksForInterests(waiting, facts),
    openInterests: () => {
      setAgain(true);
    },
    answer,
  };
}
