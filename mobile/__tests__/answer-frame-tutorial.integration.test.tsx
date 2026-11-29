/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-19  Opus 5.5   prompted by fyoon46
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-23  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { pass, screen } from './support/app';
import { AI_INPUT, button } from './support/lists';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { openAsFreshman, PILL } from './support/tutorial';

// The answer frame and the 새내기 가이드 (P02 ticket 01, "What gives way"), against the mocks: the pill gives way to the
// frame. A guide's ask is `tutorial-guide.integration.test.tsx`'s.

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

function closeButton(): ReturnType<typeof screen.getByRole> {
  return screen.getByRole('button', { name: '답 닫기' });
}

// Partitions: the pill before asking, while the frame is shown, and after ✕.
describe("the 새내기 가이드's pill and the frame", () => {
  it('gives way while the frame is shown, and comes back after ✕', async () => {
    const user = await openAsFreshman();
    expect(button(PILL)).toBeVisible();

    await user.type(screen.getByLabelText(AI_INPUT), '배고파');
    await user.press(screen.getByRole('button', { name: '보내기' }));
    await pass(1000);
    expect(screen.queryByRole('button', { name: PILL })).toBeNull();

    await user.press(closeButton());
    expect(button(PILL)).toBeVisible();
  });
});
