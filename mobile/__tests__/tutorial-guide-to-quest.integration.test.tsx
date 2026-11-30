/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import { pass, screen } from './support/app';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { button } from './support/lists';
import { openGuide, rowName } from './support/tutorial';
import { apiClient } from '@/api/client';

// 퀘스트에 넣기 on a quest's guide (the user's choice of 2026-11-30, P06 ticket 94): the quest becomes a Quest of the
// User's own, taken alone, with no time yet, at the guide's places, a step each; then the button says it is done.

const ADD = '퀘스트에 넣기';
const ADDED = '퀘스트에 넣었어요';

jest.mock('expo-location');
jest.mock('expo-web-browser', () => ({ openBrowserAsync: jest.fn(() => Promise.resolve({ type: 'opened' })) }));
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

jest.setTimeout(150000);

beforeEach(async () => {
  jest.useFakeTimers();
  await startFresh();
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

// The quest's buttons, one row over the sheet's bottom (P06 ticket 94).
function card(): ReturnType<typeof within> {
  return within(screen.getByTestId('guide-actions'));
}

describe('퀘스트에 넣기', () => {
  it("makes a quest of several steps a Quest of the User's own with a step each, taken alone and with no time", async () => {
    const make = jest.spyOn(apiClient, 'makeQuest');
    const user = await openGuide('kwanjeong');

    await user.press(card().getByRole('button', { name: ADD }));
    await pass(500);

    expect(make).toHaveBeenCalledTimes(1);
    const [making] = make.mock.calls[0] ?? [];
    expect(making).toMatchObject({ title: rowName('kwanjeong'), takenAlone: true, joinPolicy: 'closed', capacity: 1 });
    expect(making?.subQuests?.map(({ title, startsAt }) => [title, startsAt])).toEqual([
      ['좌석 예약', null],
      ['30분 안에 확인', null],
      [expect.any(String), null],
    ]);
    expect(making?.subQuests?.[0]?.place).toMatchObject({ label: '관정도서관' });
    expect(card().getByRole('button', { name: ADDED })).toBeDisabled();
  });

  it('makes a quest of one step a Quest of one step at its place', async () => {
    const make = jest.spyOn(apiClient, 'makeQuest');
    const user = await openGuide('lost-and-found');

    await user.press(card().getByRole('button', { name: ADD }));
    await pass(500);

    const [making] = make.mock.calls[0] ?? [];
    expect(making?.subQuests).toHaveLength(1);
    expect(making?.subQuests?.[0]?.place).toMatchObject({ label: '분실물센터' });
    expect(card().getByRole('button', { name: ADDED })).toBeDisabled();
  });
});

describe('퀘스트에 넣기 after a failure', () => {
  // #854's review: a press after a failed answer made the Quest under a new key, so twice when the first was kept.
  it('asks again under the same key after a failure', async () => {
    const make = jest.spyOn(apiClient, 'makeQuest').mockRejectedValueOnce(new Error('lost'));
    const user = await openGuide('lost-and-found');

    await user.press(card().getByRole('button', { name: ADD }));
    await pass(500);
    await user.press(card().getByRole('button', { name: ADD }));
    await pass(500);

    expect(make).toHaveBeenCalledTimes(2);
    expect(make.mock.calls[1]?.[1]).toBe(make.mock.calls[0]?.[1]);
    expect(card().getByRole('button', { name: ADDED })).toBeDisabled();
  });

  // #854's review: the same key with another body is refused as a reused key, so a changed body takes a new one.
  it('takes a new key when what it makes changed after a failure', async () => {
    const make = jest.spyOn(apiClient, 'makeQuest').mockRejectedValueOnce(new Error('lost'));
    const user = await openGuide('s-card');

    await user.press(card().getByRole('button', { name: ADD }));
    await pass(500);
    await user.press(button('금융 학생증 (체크카드)'));
    await user.press(card().getByRole('button', { name: ADD }));
    await pass(500);

    expect(make).toHaveBeenCalledTimes(2);
    expect(make.mock.calls[1]?.[1]).not.toBe(make.mock.calls[0]?.[1]);
  });
});
