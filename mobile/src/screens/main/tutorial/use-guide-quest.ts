/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useRef, useState } from 'react';
import { apiClient } from '@/api/client';
import { newIdempotencyKey } from '@/api/idempotency-key';
import type { QuestMaking } from '@/api/party-types';
import { QUESTS_KEY, questsQuery } from '@/api/queries';
import type { TutorialGuidePlace, TutorialQuest, TutorialStep } from '@/api/tutorial-types';
import type { LatLng } from '@/api/types';
import { useToast } from '@/design-system';
import { stepsOf } from '@/features/tutorial/guide';
import type { GuideShown } from './guide-panel';
import { trackAction } from '@/telemetry';

const NOT_ADDED = '퀘스트에 넣지 못했어요';

type SubQuest = NonNullable<QuestMaking['subQuests']>[number];

// A step as a Quest's step: its title, no time yet, at its place, or at its first spot's, by the name the guide gives
// it; words alone where the place has no point.
function stepOf(step: TutorialStep, positionOf: (place: TutorialGuidePlace) => LatLng | null): SubQuest {
  const spot = step.spots?.[0];
  const where = step.place ?? spot?.place;
  const label = step.name ?? spot?.name ?? step.title;
  const point = where === undefined ? null : positionOf(where);
  return {
    title: step.title,
    startsAt: null,
    place: point === null ? { label } : { latitude: point.latitude, longitude: point.longitude, label },
  };
}

// What 퀘스트에 넣기 makes of a quest's guide (P06 ticket 94): a Quest of the User's own, taken alone, with a step for
// each of the guide's (the chosen kind's, or the first kind's before one is chosen), or one step of the quest's title.
export function questMakingOf(
  { quest, guide, view }: Pick<GuideShown, 'quest' | 'guide' | 'view'>,
  positionOf: (place: TutorialGuidePlace) => LatLng | null,
): QuestMaking {
  const chosen = stepsOf(guide, view.kind);
  const steps = chosen.length > 0 ? chosen : (guide.kinds?.[0]?.steps ?? []);
  const subQuests =
    steps.length === 0 ? [{ title: quest.title, startsAt: null }] : steps.map((step) => stepOf(step, positionOf));
  return { title: quest.title, description: '', capacity: 1, joinPolicy: 'closed', takenAlone: true, subQuests };
}

// The items the User already holds as a Quest of their own, by the item's title, as 퀘스트에 넣기 makes it: read from
// the User's Quests, so that an item added before a restart says 일정 보기 too (the user's phone, 2026-12-01: one item
// was made three times). A Friend invited to it since leaves it held; a Quest renamed since is no longer the item.
function useHeldItems(quests: readonly TutorialQuest[] | undefined): ReadonlySet<string> {
  const { data } = useQuery(questsQuery);
  const titles = new Set(
    (data ?? [])
      .filter(({ classQuest, globalEvent }) => !classQuest && (globalEvent ?? null) === null)
      .map(({ title }) => title),
  );
  return new Set((quests ?? []).filter(({ title }) => titles.has(title)).map(({ key }) => key));
}

export interface GuideQuest {
  // The quests put into 퀘스트 while the app runs, by their keys.
  added: ReadonlySet<string>;
  // The quest on its way, or null.
  adding: string | null;
  add: (key: string, making: QuestMaking) => void;
}

// 퀘스트에 넣기: makes the Quest, and the User's Quests are read again. A failure says so in a toast. What it makes keeps
// one idempotency key until it is made, so that a press after an answer that was lost does not make it twice; a body
// changed since (another kind, a place read) takes a new one, as the server refuses a key with another body.
export function useGuideQuest(quests: readonly TutorialQuest[] | undefined): GuideQuest {
  const queryClient = useQueryClient();
  const held = useHeldItems(quests);
  const showToast = useToast();
  const [added, setAdded] = useState<ReadonlySet<string>>(new Set());
  const [adding, setAdding] = useState<string | null>(null);
  const keys = useRef(new Map<string, string>());
  const add = useCallback(
    (key: string, making: QuestMaking) => {
      setAdding(key);
      const asked = `${key} ${JSON.stringify(making)}`;
      const idempotencyKey = keys.current.get(asked) ?? newIdempotencyKey();
      keys.current.set(asked, idempotencyKey);
      // A guide's Quest is taken alone: a solo plan for the usage data (P08 ticket 18).
      trackAction({ action: 'solo_plan_creation', entry: 'guide' }, () => apiClient.makeQuest(making, idempotencyKey))
        .then(
          () => {
            keys.current.delete(asked);
            setAdded((now) => new Set([...now, key]));
            void queryClient.invalidateQueries({ queryKey: QUESTS_KEY });
          },
          () => {
            showToast(NOT_ADDED, { icon: 'failure' });
          },
        )
        .finally(() => {
          setAdding(null);
        });
    },
    [queryClient, showToast],
  );
  return { added: held.size === 0 ? added : new Set([...added, ...held]), adding, add };
}
