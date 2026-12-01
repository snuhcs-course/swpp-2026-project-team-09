/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-09  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-17  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { act } from '@testing-library/react-native';
import { router } from 'expo-router';
import { pass, screen } from './support/app';
import { MAIN_GATE } from '@/map';
import { EXPLANATION, givePhone, NEAR_LIBRARY, OFF_CAMPUS, ON_CAMPUS, openMain } from './support/main';
import { DINNER, FRIEND, lookOf, press, ROUTE } from './support/markers';
import { startFresh, withoutInterestMarks } from './support/mocks';
import { apiClient } from '@/api/client';
import { QUESTS } from '@/api/mock/data/quests';

// A spied operation answers in the client's place, so its answers carry a Quest's mocked parts themselves.
const NO_PARTS = { photo: null, tags: [], faces: [] };

jest.mock('expo-location');
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

// Where the mock's Quests are: the class 자료구조, the dinner and the Quest of the AI event.
const CLASS = { latitude: 37.45016, longitude: 126.95259 };
const DINNER_PLACE = { latitude: 37.45907, longitude: 126.95023 };
const AI_QUEST_PLACE = { latitude: 37.45091, longitude: 126.95289 };
const AI_QUEST = '파티 · AI 커리어 설명회';
const GUIDING = '저녁 약속까지 길 안내';
// The two ends of a drawn way, as a screen reader names them.
const ROUTE_START = '출발';
const ROUTE_END = '도착';

let findWalkingRoute = jest.spyOn(apiClient, 'findWalkingRoute');

beforeEach(async () => {
  jest.useFakeTimers();
  findWalkingRoute = jest.spyOn(apiClient, 'findWalkingRoute');
  await startFresh();
  withoutInterestMarks();
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

describe('the route drawn when the main screen opens', () => {
  it("goes from the User's position on campus to the next Quest by time, as the frame's dashed line", async () => {
    givePhone({ permission: 'granted', position: ON_CAMPUS });
    await openMain();
    await pass(500);

    expect(findWalkingRoute).toHaveBeenCalledWith(ON_CAMPUS, CLASS);
    expect(screen.getByLabelText(ROUTE)).toBeVisible();
    const dashes = screen.getAllByTestId('route-stroke');
    expect(dashes.length).toBeGreaterThan(12);
    // A dash of 2 with round ends, 3 wide, in the Quest's colour, the party's navy (the user's rule of 2026-11-28).
    expect(dashes[0]).toHaveStyle({ width: 5, height: 3, backgroundColor: '#001A72' });
    expect(screen.queryByText(/길 안내/u)).toBeNull();
  });

  it('is drawn once: a new position asks for no other', async () => {
    const phone = givePhone({ permission: 'granted', position: ON_CAMPUS });
    await openMain();
    await pass(500);

    await phone.moveTo(NEAR_LIBRARY);
    await pass(500);

    expect(findWalkingRoute).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText(ROUTE)).toBeVisible();
  });

  it('comes when the position comes', async () => {
    const phone = givePhone({ permission: 'granted' });
    await openMain();
    await pass(500);
    expect(screen.queryByLabelText(ROUTE)).toBeNull();

    await phone.moveTo(ON_CAMPUS);
    await pass(500);

    expect(screen.getByLabelText(ROUTE)).toBeVisible();
  });
});

describe('the route when the main screen opens without a position on campus', () => {
  it.each([
    ['off campus', { permission: 'granted', position: OFF_CAMPUS }],
    ['without the permission', { permission: 'refused' }],
  ] as const)('is not drawn %s', async (_where, phone) => {
    givePhone(phone);
    await openMain({ locationExplained: true });
    await pass(500);

    expect(findWalkingRoute).not.toHaveBeenCalled();
    expect(screen.queryByLabelText(ROUTE)).toBeNull();
  });
});

describe('a Quest whose place is words alone', () => {
  it('shows its words in the Quest list, has no marker on the map and no route', async () => {
    const dinner = QUESTS.find(({ id }) => id === 'q-dinner');
    const [step] = dinner?.subQuests ?? [];
    if (dinner === undefined || step === undefined) {
      throw new Error('No dinner in the mock');
    }
    const station = { placeId: null, label: '서울대입구역', latitude: null, longitude: null };
    jest
      .spyOn(apiClient, 'listQuests')
      .mockResolvedValue([{ ...dinner, ...NO_PARTS, subQuests: [{ ...step, place: station }] }]);
    givePhone({ permission: 'granted', position: ON_CAMPUS });

    await openMain();
    await pass(500);

    expect(screen.getByRole('button', { name: /저녁 약속 · 20:10 · 서울대입구역$/u })).toBeVisible();
    expect(screen.queryByRole('button', { name: DINNER })).toBeNull();
    expect(findWalkingRoute).not.toHaveBeenCalled();
    expect(screen.queryByLabelText(ROUTE)).toBeNull();
  });
});

// P06-189, the owner's choice 가 (2026-12-02): a route belongs to its card. 길찾기 keeps the card open and draws the way
// above it, with an open round at its start and a filled one at its end; nothing toasts for a way drawn; the way goes
// with its card; a second press brings the whole way into view again.
describe('"길찾기"', () => {
  it('keeps the card open, draws the way with its two ends, and says nothing', async () => {
    givePhone({ permission: 'granted', position: ON_CAMPUS });
    const user = await openMain();
    await press(user, DINNER);

    await press(user, '길찾기');

    expect(screen.getByTestId('map-card')).toBeVisible();
    expect(findWalkingRoute).toHaveBeenLastCalledWith(ON_CAMPUS, DINNER_PLACE);
    await pass(500);
    expect(screen.getAllByLabelText(ROUTE)).toHaveLength(1);
    // The ends take no press: they are images, named for a screen reader.
    expect(screen.getByRole('image', { name: ROUTE_START })).toHaveProp('testID', 'route-start');
    expect(screen.getByRole('image', { name: ROUTE_END })).toHaveProp('testID', 'route-end');
    expect(screen.queryByText(GUIDING)).toBeNull();
  });
});

describe('"길찾기", with its card', () => {
  it('goes with its card', async () => {
    givePhone({ permission: 'granted', position: ON_CAMPUS });
    const user = await openMain();
    await press(user, DINNER);
    await press(user, '길찾기');
    await pass(500);

    await press(user, '닫기');
    await pass(500);

    expect(screen.queryByLabelText(ROUTE)).toBeNull();
    expect(screen.queryByLabelText(ROUTE_END)).toBeNull();
  });

  it('asks no new way on a second press, and brings the way into view again', async () => {
    givePhone({ permission: 'granted', position: ON_CAMPUS });
    const user = await openMain();
    await press(user, DINNER);
    await press(user, '길찾기');
    await pass(500);
    const asked = findWalkingRoute.mock.calls.length;

    await press(user, '길찾기');
    await pass(500);

    expect(findWalkingRoute).toHaveBeenCalledTimes(asked);
    expect(screen.getAllByLabelText(ROUTE)).toHaveLength(1);
    expect(screen.getByTestId('map-card')).toBeVisible();
  });

  it("goes when another card is chosen, and that card's 길찾기 draws its own", async () => {
    // Without a Party, the Quest of the AI event is a Shared Quest too, with its own "길찾기".
    process.env.EXPO_PUBLIC_MOCK_EMPTY = 'getMyParty,listParties';
    givePhone({ permission: 'granted', position: ON_CAMPUS });
    const user = await openMain();
    await press(user, DINNER);
    await press(user, '길찾기');
    await pass(500);

    await press(user, AI_QUEST);
    await pass(500);
    expect(screen.queryByLabelText(ROUTE)).toBeNull();
    await press(user, '길찾기');
    await pass(500);

    expect(findWalkingRoute.mock.calls.map(([, to]) => to)).toEqual([CLASS, DINNER_PLACE, AI_QUEST_PLACE]);
    expect(screen.getAllByLabelText(ROUTE)).toHaveLength(1);
  });
});

describe('"길찾기" without a position to start from', () => {
  // The owner's phone off campus after Release 26.12.02-2: a card said the way from 정문, and 길찾기 only said "캠퍼스 밖에
  // 있어요". Off campus every 길찾기 walks from the main gate, as the main server measures it.
  it('walks from the main gate off campus', async () => {
    givePhone({ permission: 'granted', position: OFF_CAMPUS });
    const user = await openMain();
    await press(user, DINNER);

    await press(user, '길찾기');

    expect(findWalkingRoute.mock.calls.map(([from]) => from)).toEqual([MAIN_GATE]);
    expect(screen.queryByText(/길 안내/u)).toBeNull();
  });

  it('shows the explanation before the location prompt when the permission is missing', async () => {
    givePhone({ permission: 'refused' });
    const user = await openMain({ locationExplained: true });
    await press(user, DINNER);
    expect(screen.queryByText(EXPLANATION)).toBeNull();

    await press(user, '길찾기');

    expect(screen.getByRole('header', { name: EXPLANATION })).toBeVisible();
    expect(findWalkingRoute).not.toHaveBeenCalled();
    expect(lookOf(FRIEND)).toBe('person:small:on:f1');
  });

  it('says that the position is being looked for when the phone has told none yet', async () => {
    const phone = givePhone({ permission: 'granted' });
    const user = await openMain();
    await press(user, DINNER);

    await press(user, '길찾기');

    expect(screen.getByText('위치를 찾는 중이에요')).toBeOnTheScreen();
    expect(findWalkingRoute).not.toHaveBeenCalled();

    // The position comes: neither the way that was asked nor the opening route to another place is drawn.
    await phone.moveTo(ON_CAMPUS);
    await pass(500);
    expect(findWalkingRoute).not.toHaveBeenCalled();
    expect(screen.queryByLabelText(ROUTE)).toBeNull();
  });
});

describe('leaving the main screen', () => {
  it('drops the route', async () => {
    givePhone({ permission: 'granted', position: ON_CAMPUS });
    await openMain();
    await pass(500);
    expect(screen.getByLabelText(ROUTE)).toBeVisible();

    await act(() => {
      router.push('/legal/terms');
    });
    await pass(500);
    await act(() => {
      router.back();
    });
    await pass(500);

    expect(screen.queryByLabelText(ROUTE)).toBeNull();
    expect(findWalkingRoute).toHaveBeenCalledTimes(1);
  });
});

describe('leaving the main screen before the opening route is drawn', () => {
  it('drops it: a position that comes later, away or back on the screen, draws none', async () => {
    const phone = givePhone({ permission: 'granted' });
    await openMain();
    await pass(500);

    await act(() => {
      router.push('/legal/terms');
    });
    await pass(500);
    await phone.moveTo(ON_CAMPUS);
    await pass(500);
    await act(() => {
      router.back();
    });
    await pass(500);
    await phone.moveTo(NEAR_LIBRARY);
    await pass(500);

    expect(findWalkingRoute).not.toHaveBeenCalled();
    expect(screen.queryByLabelText(ROUTE)).toBeNull();
  });
});
