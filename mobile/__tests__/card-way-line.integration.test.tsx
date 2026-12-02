/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { pass, screen } from './support/app';
import { givePhone, OFF_CAMPUS, ON_CAMPUS, openMain } from './support/main';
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
const FROM_GATE = '정문에서 걸어서 16분 · 18:59 도착';
const BY_SHUTTLE = ['셔틀로 9분 · 18:52 도착', '18:40에 나서 정문에서 18:43 셔틀'];
const GATE = { placeId: 'gate', label: '정문', latitude: 37.4662, longitude: 126.9481 };
// The building's point, a little apart from the dinner's own mark, where the way ends.
const TO = { placeId: 'to', label: '학생회관', latitude: 37.45932, longitude: 126.95058 };
const DINNER_MARK = { latitude: 37.45907, longitude: 126.95023 };

// The building's answer, as the main server gives it: its way line and the "길찾기" that draws that way, from the gate.
function withWay(lookup: Lookup, lines: readonly string[] = [WAY]): Lookup {
  const card = lookup.card ?? { title: '건물', subtitle: null, facts: [], note: null };
  const facts = lines.map((text, index) => ({
    icon: 'route' as const,
    text,
    strong: false,
    userId: null,
    ...(index > 0 ? { detail: true as const } : {}),
  }));
  return { ...lookup, card: { ...card, facts }, actions: [{ kind: 'guide', to: TO, from: GATE }] };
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
      DINNER_MARK,
    );
  });
});

describe("a thing's way line where the building card's has other words", () => {
  it("off campus says the way from the main gate, as the building's card does, and draws it from there", async () => {
    givePhone({ permission: 'granted', position: OFF_CAMPUS });
    const answerTap = jest
      .spyOn(apiClient, 'answerTap')
      .mockImplementation((tapped) => Promise.resolve(withWay(mockTap(tapped), [FROM_GATE])));
    const findWalkingRoute = jest.spyOn(apiClient, 'findWalkingRoute');
    const user = await openMain();
    await press(user, DINNER);
    await pass(500);

    expect(answerTap).toHaveBeenLastCalledWith(expect.objectContaining({ kind: 'place' }), null, 'off-campus');
    expect(screen.getByText(FROM_GATE)).toBeVisible();
    await press(user, '길찾기');
    await pass(500);
    expect(findWalkingRoute).toHaveBeenLastCalledWith(
      { latitude: GATE.latitude, longitude: GATE.longitude },
      DINNER_MARK,
    );
  });

  it("says the shuttle and how it is taken, in the building card's two lines", async () => {
    givePhone({ permission: 'granted', position: ON_CAMPUS });
    jest
      .spyOn(apiClient, 'answerTap')
      .mockImplementation((tapped) => Promise.resolve(withWay(mockTap(tapped), BY_SHUTTLE)));
    const user = await openMain();
    await press(user, DINNER);
    await pass(500);

    for (const words of BY_SHUTTLE) {
      expect(screen.getByText(words)).toBeVisible();
    }
  });
});
