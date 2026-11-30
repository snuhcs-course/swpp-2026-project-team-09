/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import { pass, screen } from './support/app';
import { AI_INPUT } from './support/lists';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { LIST, openAsFreshman, rowName } from './support/tutorial';
import { apiClient } from '@/api/client';
import type { AssistantReply } from '@/api/assistant-types';
import type { ShownAssistantReply } from '@/api/quest-parts-types';

// Asked for the 새내기 가이드 or what one of its quests answers (the user's choice of 2026-11-30, P06 ticket 94), the
// Assistant answers in a sentence and the app opens that quest's guide, or the list, with the chat lowered; closing
// the guide brings the chat back.

const SAID = '관정도서관 예약은 가이드에서 차례대로 볼 수 있어요.';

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

function replyOf(guide: AssistantReply['guide']): ShownAssistantReply {
  return {
    text: SAID,
    mapButtons: [],
    cards: [],
    proposal: null,
    answer: null,
    lookup: null,
    refusal: null,
    offers: [{ kind: 'ask', label: '가는 길 보기', text: '관정도서관 예약하기 가는 길' }],
    guide,
  };
}

type User = Awaited<ReturnType<typeof openAsFreshman>>;

async function send(user: User): Promise<void> {
  await user.type(screen.getByLabelText(AI_INPUT), '관정 예약 어떻게 해?');
  await user.press(screen.getByRole('button', { name: '보내기' }));
}

async function ask(guide: AssistantReply['guide']): Promise<User> {
  jest.spyOn(apiClient, 'askAssistant').mockResolvedValue(replyOf(guide));
  const user = await openAsFreshman();
  await send(user);
  await pass(1000);
  return user;
}

describe('a reply that names a guide', () => {
  it("opens that quest's guide with the chat lowered, and closing it brings the chat back", async () => {
    const user = await ask({ questKey: 'kwanjeong' });

    expect(within(screen.getByTestId('guide-top-card')).getByText(rowName('kwanjeong'))).toBeVisible();
    expect(screen.queryByTestId('answer-card')).toBeNull();

    await user.press(within(screen.getByTestId('guide-top-card')).getByRole('button', { name: '닫기' }));
    await pass(500);

    expect(screen.queryByTestId('tutorial-guide')).toBeNull();
    expect(within(screen.getByTestId('answer-card')).getByText(SAID)).toBeVisible();
    // The guide has the way there: the reply does not also offer it.
    expect(screen.queryByRole('button', { name: '가는 길 보기' })).toBeNull();
  });

  it('opens the list for the guide itself', async () => {
    await ask({ questKey: null });

    expect(screen.getByLabelText(LIST)).toBeVisible();
    expect(screen.queryByTestId('answer-card')).toBeNull();
  });
});

describe('a reply that names a guide, against what else is on screen', () => {
  // #854's review: the card selected behind the frame made the guide give way at once.
  it('opens over a card that was open on the map, which closes', async () => {
    jest.spyOn(apiClient, 'askAssistant').mockResolvedValue(replyOf({ questKey: 'kwanjeong' }));
    const user = await openAsFreshman();
    const [friend] = screen.getAllByRole('button', { name: /지도에서 보기$/u });
    if (friend === undefined) {
      throw new Error('no Friend on the map');
    }
    await user.press(friend);
    await pass(500);
    await send(user);
    await pass(1000);

    expect(within(screen.getByTestId('guide-top-card')).getByText(rowName('kwanjeong'))).toBeVisible();
  });

  // #854's review: a reply that came while the frame was hidden took the whole map unasked.
  it('stays a reply when it comes after the frame was closed', async () => {
    jest.spyOn(apiClient, 'askAssistant').mockImplementation(
      () =>
        new Promise((resolve) => {
          setTimeout(() => {
            resolve(replyOf({ questKey: 'kwanjeong' }));
          }, 3000);
        }),
    );
    const user = await openAsFreshman();
    await send(user);
    await pass(500);
    await user.press(screen.getByRole('button', { name: '답 닫기' }));
    await pass(4000);

    expect(screen.queryByTestId('tutorial-guide')).toBeNull();
  });
});
