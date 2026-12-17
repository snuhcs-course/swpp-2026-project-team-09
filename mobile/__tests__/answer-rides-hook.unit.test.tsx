/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-17  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { renderHook, waitFor } from '@testing-library/react-native';
import type { MapScene } from '@/api/assistant-types';
import { apiClient } from '@/api/client';
import { routeLineId } from '@/features/assistant/answer-walks';
import type { MapLine } from '@/map';
import { useAnswerWalks } from '@/screens/main/use-answer-walks';
import { freshWrapper } from './support/queries';

// The answer's map asks for the shuttle's road when its scene has a ride, and draws the ride along it (the owner's
// phone, 2026-12-17).

const A = { latitude: 37.45, longitude: 126.95 };
const B = { latitude: 37.45, longitude: 126.952 };
const C = { latitude: 37.452, longitude: 126.952 };
const D = { latitude: 37.452, longitude: 126.95 };
const RIDE = { color: '#6B46C1', width: 4 };

const stop = (id: string, at: typeof A): { id: string; name: string; latitude: number; longitude: number } => ({
  id,
  name: id,
  ...at,
});
const SHUTTLE = { serviceHours: '', stops: [stop('a', A), stop('b', B), stop('d', D)], line: [A, B, C, D, A] };

const ROUTES: MapScene['routes'] = [
  { userId: 'u', role: 'shuttle', from: A, to: B, minutes: 2 },
  { userId: 'u', role: 'shuttle', from: B, to: D, minutes: 3 },
];
const LINES: MapLine[] = ROUTES.map(({ from, to }, index) => ({
  id: routeLineId(index),
  points: [from, to],
  style: RIDE,
}));

afterEach(() => {
  jest.restoreAllMocks();
});

it("draws a scene's ride along the shuttle's road once the road is known", async () => {
  const getShuttle = jest.spyOn(apiClient, 'getShuttle').mockResolvedValue(SHUTTLE);

  const { result } = await renderHook(() => useAnswerWalks(LINES, ROUTES), { wrapper: freshWrapper() });

  await waitFor(() => {
    expect(result.current).toEqual([{ id: routeLineId(0), points: [A, B, C, D], style: RIDE }]);
  });
  expect(getShuttle).toHaveBeenCalledTimes(1);
});

it("keeps the ride's straight stretches when the road cannot be had", async () => {
  jest.spyOn(apiClient, 'getShuttle').mockRejectedValue(new Error('no road'));

  const { result } = await renderHook(() => useAnswerWalks(LINES, ROUTES), { wrapper: freshWrapper() });

  await waitFor(() => {
    expect(apiClient.getShuttle).toHaveBeenCalled();
  });
  expect(result.current).toEqual(LINES);
});

it('asks for no road for a scene without a ride', async () => {
  const getShuttle = jest.spyOn(apiClient, 'getShuttle').mockResolvedValue(SHUTTLE);
  const walked: MapLine[] = [];

  await renderHook(() => useAnswerWalks(walked, []), { wrapper: freshWrapper() });

  expect(getShuttle).not.toHaveBeenCalled();
});
