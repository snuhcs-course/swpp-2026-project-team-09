/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen } from '@testing-library/react-native';
import type { ActivePartyView } from '@/features/parties/adapter';
import { BottomControls } from '@/screens/main/bottom-controls';
import { MAP_CHIP, MAP_CHIP_WORDS, PAST_CHATS } from '@/screens/main/layout';

// The 활성 파티 pill takes the "이어서" chip's measures (the owner, 2026-12-03: "이어서랑 비슷하게"): one height,
// padding, round and words for both, from `MAP_CHIP`. The pill's own data is a stand-in.

const PARTY: ActivePartyView = { id: 'p1', title: '점심 같이', line: '응답 대기' };

jest.mock('@/features/parties/use-active-party', () => ({
  useActiveParty: (): ActivePartyView => PARTY,
}));

describe('the map chips at the left', () => {
  it('give the 활성 파티 pill the 이어서 chip’s height, padding, round and words', async () => {
    await render(<BottomControls cardOpen={false} onActiveParty={jest.fn<undefined, []>()} />);

    expect(screen.getByTestId('active-party')).toHaveStyle(MAP_CHIP);
    expect(PAST_CHATS.height).toBe(MAP_CHIP.height);
    expect(screen.getByText('활성 파티 · 응답 대기')).toHaveStyle(MAP_CHIP_WORDS);
  });
});
