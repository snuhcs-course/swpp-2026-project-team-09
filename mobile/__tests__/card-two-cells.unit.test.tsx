/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react-native';
import type { ReactElement, ReactNode } from 'react';
import { Button } from '@/design-system';
import type { CardDetail, CardView } from '@/features/map/adapter';
import { Card } from '@/screens/main/card';

// P06 ticket 106: a card's buttons are two equal cells at most. 자세히 보기 stands beside the card's own button, but not
// where a lead button, such as a Quest's own "일정 보기", already opens the thing's own view.

jest.mock('@/features/assistant/use-tap-answer', () => ({ useFriendFacts: (): null => null }));
jest.mock('@/features/friends/use-friend-profile', () => ({ useFriendProfile: (): null => null }));

function wrapper({ children }: { children: ReactNode }): ReactElement {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, enabled: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

const DINNER: CardView = {
  id: 'party:q1',
  kind: 'party',
  mark: { type: 'place', place: 'party' },
  marker: { name: '저녁 같이', short: '저녁 같이', count: 0, minutesOld: null },
  subLabel: '파티 · 2/4명',
  title: '저녁 같이',
  lines: [{ icon: 'clock', text: '오늘 19:00–20:00' }],
  primary: { label: '파티 열기', action: 'room', questId: 'q1' },
  secondary: null,
  position: { latitude: 37.4593, longitude: 126.9506 },
  detail: { action: 'room', questId: 'q1' },
};

describe("a card's buttons", () => {
  it('are 자세히 보기 and the card’s own button, in two cells', async () => {
    await render(
      <Card
        card={DINNER}
        onClose={jest.fn<void, []>()}
        onDetail={jest.fn<void, [CardDetail]>()}
        onPrimary={jest.fn<void, []>()}
      />,
      { wrapper },
    );

    expect(screen.getByText('자세히 보기')).toBeVisible();
    expect(screen.getAllByTestId('card-button-cell')).toHaveLength(2);
  });

  it('leave 자세히 보기 out beside a lead button: never three', async () => {
    const lead = <Button onPress={jest.fn<void, []>()}>일정 보기</Button>;
    await render(
      <Card
        card={DINNER}
        lead={lead}
        onClose={jest.fn<void, []>()}
        onDetail={jest.fn<void, [CardDetail]>()}
        onPrimary={jest.fn<void, []>()}
      />,
      { wrapper },
    );

    expect(screen.queryByText('자세히 보기')).toBeNull();
    expect(screen.getByText('일정 보기')).toBeVisible();
    expect(screen.getByText('파티 열기')).toBeVisible();
  });
});
