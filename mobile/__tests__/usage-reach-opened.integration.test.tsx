/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 * 2026-12-13  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { fireEvent } from '@testing-library/react-native';
import { pass, screen } from './support/app';
import { AI_INPUT } from './support/lists';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { startFresh } from './support/mocks';
import { fakePostHog, type FakeClient } from './support/posthog';
import { forgetRecorded, outsideRegistry, recorded, sentOf, USAGE_TOKEN } from './support/usage-actions';
import { PILL, pressAndWait, rowName, type User } from './support/tutorial';

// The Assistant's opening and the 새내기 가이드's views in the usage data, on the main screen against the mocks with the
// PostHog stand-in (P08 ticket 18): `assistant_opened` once per opening of the AI input and for each raise of the AI by
// the bar's middle, and `guide_viewed` for the list and for each guide opened. Partitions: the input's focus, the
// keyboard coming up with it, the focus let go and taken again; the bar lowering and raising; the list and a row.

jest.mock('expo-location');
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

const CHOSEN = { version: 3, usage: true } as const;

beforeEach(async () => {
  jest.useFakeTimers();
  await startFresh();
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  for (const client of fakePostHog().clients) {
    expect(outsideRegistry(recorded(client))).toEqual([]);
  }
  delete process.env.EXPO_PUBLIC_POSTHOG_TOKEN;
  jest.restoreAllMocks();
  jest.useRealTimers();
});

// The main screen of a 26학번 User who chose usage data, who is offered the 새내기 가이드; what opening sent is forgotten.
async function openChosen(): Promise<{ user: User; client: FakeClient | null }> {
  process.env.EXPO_PUBLIC_POSTHOG_TOKEN = USAGE_TOKEN;
  const user = await openMain({
    consent: CHOSEN,
    mockAccountConsent: CHOSEN,
    answers: { name: '홍길동', department: '컴퓨터공학부', admissionYear: 2026, hashtags: [], gender: null },
  });
  const client = fakePostHog().clients.at(-1) ?? null;
  if (client !== null) {
    forgetRecorded(client);
  }
  return { user, client };
}

describe('assistant_opened', () => {
  it('is sent once when the AI input takes the focus, however often it is told', async () => {
    const { client } = await openChosen();

    await fireEvent(screen.getByLabelText(AI_INPUT), 'focus');
    await fireEvent(screen.getByLabelText(AI_INPUT), 'focus');
    await pass(100);

    expect(sentOf(client, 'assistant_opened')).toEqual([{ how: 'input_focused' }]);
  });

  it('is sent again once the focus was let go and taken again', async () => {
    const { client } = await openChosen();
    await fireEvent(screen.getByLabelText(AI_INPUT), 'focus');
    await fireEvent(screen.getByLabelText(AI_INPUT), 'blur');

    await fireEvent(screen.getByLabelText(AI_INPUT), 'focus');
    await pass(100);

    expect(sentOf(client, 'assistant_opened')).toEqual([{ how: 'input_focused' }, { how: 'input_focused' }]);
  });

  it("is sent when the bar's middle raises the AI it lowered, and not when it lowers it", async () => {
    const { user, client } = await openChosen();

    await user.press(screen.getByRole('tab', { name: /^지도/u }));
    await pass(100);
    expect(sentOf(client, 'assistant_opened')).toEqual([]);

    await user.press(screen.getByRole('tab', { name: /^지도/u }));
    await pass(100);
    expect(sentOf(client, 'assistant_opened')).toEqual([{ how: 'sheet_raised' }]);
  });
});

describe('guide_viewed', () => {
  // A row opens the item's card on the map (P06 ticket 171), which is no view of the guide; 자세히 보기 opens it.
  it("is sent for the list as it opens, and for a guide by its key as its card's 자세히 보기 opens it", async () => {
    const { user, client } = await openChosen();

    await pressAndWait(user, PILL);
    expect(sentOf(client, 'guide_viewed')).toEqual([{ guide: 'list' }]);

    await pressAndWait(user, rowName('lost-and-found'));
    expect(sentOf(client, 'guide_viewed')).toEqual([{ guide: 'list' }]);

    await pressAndWait(user, '자세히 보기');
    expect(sentOf(client, 'guide_viewed')).toEqual([{ guide: 'list' }, { guide: 'lost-and-found' }]);
  });

  it('sends nothing for a User who chose no usage data', async () => {
    process.env.EXPO_PUBLIC_POSTHOG_TOKEN = USAGE_TOKEN;
    const user = await openMain({
      answers: { name: '홍길동', department: '컴퓨터공학부', admissionYear: 2026, hashtags: [], gender: null },
    });
    for (const client of fakePostHog().clients) {
      forgetRecorded(client);
    }

    await pressAndWait(user, PILL);

    expect(fakePostHog().clients.flatMap((client) => sentOf(client, 'guide_viewed'))).toEqual([]);
  });
});
