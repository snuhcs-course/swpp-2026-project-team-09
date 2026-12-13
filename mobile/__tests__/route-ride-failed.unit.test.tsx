/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactElement, ReactNode } from 'react';
import { apiClient } from '@/api/client';
import { shuttleQuery } from '@/api/queries';
import { SHUTTLE } from '@/api/mock/data/shuttle';
import { useLegs } from '@/screens/main/use-route';

// A way by the shuttle is two walks and the ride between them: when the shuttle's loop cannot be had, the way is not
// found, as when a walk is not (#974's review), so no two walks are left drawn with no ride between. Partitions: the
// loop had, the loop not had.

const START = { latitude: 37.4595, longitude: 126.952 };
const TO = { latitude: 37.4489, longitude: 126.9525 };
const RIDE = {
  board: { latitude: 37.4588, longitude: 126.9518 },
  alight: { latitude: 37.4492, longitude: 126.9521 },
};
const WALK = { status: 'OK' as const, route: { line: [START, RIDE.board], distance: 80, duration: 60 } };

function wrapper({ children }: { children: ReactNode }): ReactElement {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

const getShuttle = jest.spyOn(apiClient, 'getShuttle');
const findWalkingRoute = jest.spyOn(apiClient, 'findWalkingRoute');

beforeEach(() => {
  findWalkingRoute.mockReset().mockResolvedValue(WALK);
});

describe('a way by the shuttle', () => {
  it('draws the two walks and the ride once the loop is had', async () => {
    getShuttle.mockReset().mockResolvedValue(SHUTTLE);
    const { result } = await renderHook(() => useLegs(), { wrapper });
    await act(() => {
      result.current.ask(START, TO, RIDE);
    });

    await waitFor(() => {
      expect(result.current.lines.map(({ id }) => id)).toEqual([
        'walking-route',
        'walking-route:ride',
        'walking-route:on',
      ]);
    });
    expect(result.current.failed).toBe(false);
  });

  it('is not found when the loop cannot be had', async () => {
    getShuttle.mockReset().mockRejectedValue(new Error('offline'));
    const { result } = await renderHook(() => useLegs(), { wrapper });
    await act(() => {
      result.current.ask(START, TO, RIDE);
    });

    await waitFor(() => {
      expect(result.current.failed).toBe(true);
    });
  });
});

describe('a way by the shuttle, its loop kept', () => {
  // #974's review: a refetch that fails while the loop is still had takes no way away.
  it('is still found when a refetch of the loop fails, the loop kept', async () => {
    getShuttle.mockReset().mockResolvedValue(SHUTTLE);
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const kept = ({ children }: { children: ReactNode }): ReactElement => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const { result } = await renderHook(() => useLegs(), { wrapper: kept });
    await act(() => {
      result.current.ask(START, TO, RIDE);
    });
    await waitFor(() => {
      expect(result.current.lines).toHaveLength(3);
    });

    getShuttle.mockRejectedValue(new Error('offline'));
    await act(async () => {
      await client.refetchQueries().catch(() => null);
    });

    expect(client.getQueryState(shuttleQuery.queryKey)?.status).toBe('error');
    await act(async () => {
      await Promise.resolve();
    });
    expect(result.current.failed).toBe(false);
    expect(result.current.lines).toHaveLength(3);
  });
});
