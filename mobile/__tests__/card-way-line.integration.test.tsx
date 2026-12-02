/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { pass, screen } from './support/app';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { DINNER, press } from './support/markers';
import { startFresh, withoutInterestMarks } from './support/mocks';
import { apiClient } from '@/api/client';
import { mockTap } from '@/api/mock/assistant';
import type { Lookup } from '@/api/lookup-types';

jest.mock('expo-location');
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

const WAY = '걸어서 7분 · 18:50 도착';
const GATE = { placeId: 'gate', label: '정문', latitude: 37.4662, longitude: 126.9481 };
const TO = { placeId: 'to', label: '저녁 장소', latitude: 37.45907, longitude: 126.95023 };

// The building's answer, as the main server gives it: its way line and the "길찾기" that draws that way, from the gate.
function withWay(lookup: Lookup): Lookup {
  const card = lookup.card ?? { title: '건물', subtitle: null, facts: [], note: null };
  return {
    ...lookup,
    card: { ...card, facts: [{ icon: 'route', text: WAY, strong: false, userId: null }] },
    actions: [{ kind: 'guide', to: TO, from: GATE }],
  };
}

beforeEach(async () => {
  jest.useFakeTimers();
  await startFresh();
  withoutInterestMarks();
  jest.spyOn(apiClient, 'answerTap').mockImplementation((tapped) => Promise.resolve(withWay(mockTap(tapped))));
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

describe("a thing's card with 길찾기 (P06-193)", () => {
  it("says the way as its building's card does, and 길찾기 draws that way", async () => {
    givePhone({ permission: 'granted', position: ON_CAMPUS });
    const findWalkingRoute = jest.spyOn(apiClient, 'findWalkingRoute');
    const user = await openMain();
    await press(user, DINNER);
    await pass(500);

    expect(screen.getByText(WAY)).toBeVisible();

    await press(user, '길찾기');
    await pass(500);
    expect(findWalkingRoute).toHaveBeenLastCalledWith(
      { latitude: GATE.latitude, longitude: GATE.longitude },
      { latitude: TO.latitude, longitude: TO.longitude },
    );
  });
});
