/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-17  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { apiClient } from '@/api/client';
import { pass, screen } from './support/app';
import { mapLines } from './support/answer-map';
import { STUDENT_HALL, tapGround, touchAndLift } from './support/building';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { DINNER, press } from './support/markers';
import { startFresh, withoutInterestMarks } from './support/mocks';

// A tap on empty map clears the walking route (P15 ticket 55), over the mocks: a tap that no mark keeps and where no
// Place is found, or the main server cannot answer, drops the line a "길찾기" drew. The screen draws none by itself
// (2026-12-17). A press on the mark whose card drew the way leaves it; a tap that opens another card takes the way with
// the card it belonged to (P06-189).

jest.mock('expo-location');
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

const LINE = 'walking-route';

let findWalkingRoute = jest.spyOn(apiClient, 'findWalkingRoute');
let findPlaceAt = jest.spyOn(apiClient, 'findPlaceAt');

beforeEach(async () => {
  jest.useFakeTimers();
  findWalkingRoute = jest.spyOn(apiClient, 'findWalkingRoute');
  findPlaceAt = jest.spyOn(apiClient, 'findPlaceAt').mockResolvedValue({ place: null, relation: 'none' });
  await startFresh();
  withoutInterestMarks();
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

type User = Awaited<ReturnType<typeof openMain>>;

// The screen opened on campus, with the way the dinner's card drew for its "길찾기".
async function openWithRoute(): Promise<User> {
  givePhone({ permission: 'granted', position: ON_CAMPUS });
  const user = await openMain();
  await press(user, DINNER);
  await press(user, '길찾기');
  await pass(500);
  expect(mapLines()).toContain(LINE);
  return user;
}

// Partitions: no Place found, and no answer.
describe('a tap on empty map', () => {
  it('clears the route a "길찾기" on a card drew, and closes the card', async () => {
    await openWithRoute();

    await tapGround();

    expect(mapLines()).not.toContain(LINE);
    expect(screen.queryByTestId('map-card')).toBeNull();
  });

  it('clears the route when the main server cannot say what is there', async () => {
    findPlaceAt.mockRejectedValue(new TypeError('Network request failed'));
    await openWithRoute();

    await tapGround();

    expect(mapLines()).not.toContain(LINE);
  });

  it('lets a "길찾기" draw a route again after it', async () => {
    const user = await openWithRoute();
    await tapGround();

    await press(user, DINNER);
    await press(user, '길찾기');
    await pass(500);

    expect(mapLines()).toContain(LINE);
  });
});

// Partitions: no route drawn or asked.
describe('a tap on empty map with no route', () => {
  it('draws nothing, also when a position comes after it', async () => {
    const phone = givePhone({ permission: 'granted' });
    await openMain();
    await pass(500);

    await tapGround();
    await phone.moveTo(ON_CAMPUS);
    await pass(500);

    expect(mapLines()).not.toContain(LINE);
    expect(findWalkingRoute).not.toHaveBeenCalled();
  });
});

// Partitions: a press on the mark whose card drew the way; a tap on a building.
describe('a tap that is not on empty map', () => {
  it("is a press on the way's own mark, which keeps its card and the route", async () => {
    const user = await openWithRoute();

    await touchAndLift();
    await press(user, DINNER);
    await pass(500);

    expect(findPlaceAt).not.toHaveBeenCalled();
    expect(screen.getByTestId('map-card')).toBeVisible();
    expect(mapLines()).toContain(LINE);
  });

  it("is on a building, which opens the Place's card: the way goes with the card it belonged to", async () => {
    findPlaceAt.mockResolvedValue({ place: STUDENT_HALL, relation: 'inside' });
    await openWithRoute();

    await tapGround();
    await pass(500);

    expect(screen.getByTestId('map-card')).toBeVisible();
    expect(mapLines()).not.toContain(LINE);
  });
});
