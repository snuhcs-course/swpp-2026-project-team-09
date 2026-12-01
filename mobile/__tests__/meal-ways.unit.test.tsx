/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-23  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react-native';
import type { ReactElement, ReactNode } from 'react';
import { apiClient } from '@/api/client';
import { crowdedMealAnswer } from '@/api/mock/data/crowded-meal';
import { SHUTTLE } from '@/api/mock/data/shuttle';
import type { Plan } from '@/api/assistant-types';
import { STUDY_GROUP_TO_SEND } from '@/api/mock/data/study-group-answers';
import { drawingOf } from '@/features/assistant/answer-marks';
import { routeLineId } from '@/features/assistant/answer-walks';
import { drawsMeal } from '@/features/assistant/meal-marks';
import { useMealWays } from '@/screens/main/use-answer-walks';

// A meal Plan's ways (P04 ticket 41, PR 497's review): only a meal answer asks for walks and the shuttle's route.
const CROWDED = crowdedMealAnswer('2026-10-07', '2026-10-06T04:00:00Z');
const BY_SHUTTLE = CROWDED.plans.find(({ place }) => place.label === '자하연식당 2층');

function wrapper({ children }: { children: ReactNode }): ReactElement {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

const getShuttle = jest.spyOn(apiClient, 'getShuttle');
const findWalkingRoute = jest.spyOn(apiClient, 'findWalkingRoute');

beforeEach(() => {
  getShuttle.mockReset().mockResolvedValue(SHUTTLE);
  findWalkingRoute.mockReset().mockResolvedValue({ status: 'ROUTE_RESULT_NOT_FOUND', route: null });
});

// Partitions: no Plan, as for an answer that is not a meal's; a meal Plan with a leg by the shuttle.
describe('the ways asked for', () => {
  it('are none without a meal Plan', async () => {
    const none: Plan | undefined = CROWDED.plans.find(({ place }) => place.label === '없는 식당');
    const { result } = await renderHook(() => useMealWays(none), { wrapper });

    expect(result.current.legs).toEqual([]);
    expect(getShuttle).not.toHaveBeenCalled();
    expect(findWalkingRoute).not.toHaveBeenCalled();
  });

  it("are the shuttle's route and the walks to and from its stops for a leg by the shuttle", async () => {
    const plan: Plan | undefined = BY_SHUTTLE;
    const { result } = await renderHook(() => useMealWays(plan), { wrapper });

    await waitFor(() => {
      expect(result.current.legs.map(({ board, getOff }) => [board.name, getOff.name])).toEqual([
        ['301동', '기숙사삼거리'],
      ]);
    });
    expect(getShuttle).toHaveBeenCalledTimes(1);
    expect(findWalkingRoute).toHaveBeenCalledTimes(3);
  });
});

// PR 883's review: a group study room is no meal, so its ways are those of no Plan; its way's minutes are drawn all the
// same, as nothing of it was asked for and lost.
// The Plan `useDraws` asks the ways of: none, as a group study room is no meal.
function studyWays(): Plan | undefined {
  return drawsMeal(STUDY_GROUP_TO_SEND) ? STUDY_GROUP_TO_SEND.plans[0] : undefined;
}

describe('the ways of no Plan', () => {
  it("leave a group study room's way its minutes", async () => {
    const { result } = await renderHook(() => useMealWays(studyWays()), { wrapper });

    const ids = drawingOf(STUDY_GROUP_TO_SEND, 0, undefined, null, result.current).things.map(({ id }) => id);

    expect(ids).toContain('answer:leg:0:14분');
  });

  it('leave out the minutes of a way asked for and lost', async () => {
    const { result } = await renderHook(() => useMealWays(studyWays()), { wrapper });
    const ways = { ...result.current, lost: new Set([routeLineId(0)]) };

    const ids = drawingOf(STUDY_GROUP_TO_SEND, 0, undefined, null, ways).things.map(({ id }) => id);

    expect(ids.some((id) => id.startsWith('answer:leg:0:'))).toBe(false);
  });
});
