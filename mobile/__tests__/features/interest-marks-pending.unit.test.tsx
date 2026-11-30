/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { renderHook } from '@testing-library/react-native';
import { useInterestMarks } from '@/features/map/use-interest-marks';
import { freshWrapper, settle } from '../support/queries';

// #852's review: at each start the opened marks were drawn and then left, since the marks did not wait for what the
// phone opened, the kept Notifications and the Quests the User holds. Nothing that will leave is drawn: until the
// phone has said what was opened, the marks are pending and none stands.

jest.mock('@/storage/opened-marks', () => ({
  readOpenedMarks: (): Promise<string[]> =>
    new Promise(() => {
      // Never answered: the phone has not said what was opened.
    }),
  keepOpenedMarks: jest.fn(),
}));

describe("the map's interest marks at the start", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('are pending, with none drawn, until the phone has said what was opened', async () => {
    const { result } = await renderHook(useInterestMarks, { wrapper: freshWrapper() });

    await settle();

    expect(result.current.pending).toBe(true);
    expect(result.current.marks).toBeNull();
  });
});
