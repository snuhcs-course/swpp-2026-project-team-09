/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import { mockClient } from '@/api/mock/client';
import { QUESTS } from '@/api/mock/data/quests';
import type { Quest } from '@/api/types';
import { screen } from './support/app';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { openAt } from './support/party';

// The 내 파티 tab's count is the number of 파티 its list shows (P06 ticket 190): the main server lists a Quest that
// ended today for the Quest list's 완료, which 내 파티 leaves out unless its Party is on, and so must its count.

jest.mock('expo-location');
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

beforeEach(async () => {
  jest.useFakeTimers();
  await startFresh();
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

// The cards of the 파티 the User holds now, which open their room; a past one opens nothing and is not counted.
function cardsShown(): number {
  return within(screen.getByTestId('mine-list'))
    .queryAllByRole('button')
    .filter((card) => !/활성화 (거절|참여)$/u.test(String(card.props.accessibilityLabel))).length;
}

function ended(quest: Quest): Quest {
  return { ...quest, subQuests: quest.subQuests.map((step) => ({ ...step, ended: true })) };
}

describe('the 내 파티 count', () => {
  it('is the number of 파티 on the list', async () => {
    await openAt('/party?tab=mine');

    expect(screen.getByRole('tab', { name: `내 파티 ${cardsShown()}` })).toBeVisible();
  });

  it('leaves out a 파티 that ended today, as the list does', async () => {
    jest
      .spyOn(mockClient, 'listQuests')
      .mockResolvedValue(QUESTS.map((quest) => (quest.id === 'q-dinner' ? ended(quest) : quest)));
    await openAt('/party?tab=mine');

    expect(screen.queryByRole('button', { name: /저녁 약속/u })).toBeNull();
    expect(screen.getByRole('tab', { name: `내 파티 ${cardsShown()}` })).toBeVisible();
  });
});
