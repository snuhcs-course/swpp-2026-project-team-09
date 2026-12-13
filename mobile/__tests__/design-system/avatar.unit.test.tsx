/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen } from '@testing-library/react-native';

import { Avatar } from '@/design-system/avatar';

describe('Avatar', () => {
  it('shows the last two syllables of a Korean name', async () => {
    await render(<Avatar name="홍길동" />);

    expect(screen.getByText('길동')).toBeVisible();
  });

  it('shows the initials of a name in Latin letters', async () => {
    await render(<Avatar name="jane van doe" />);

    expect(screen.getByText('JV')).toBeVisible();
  });

  it('is read by the name and the status', async () => {
    await render(<Avatar name="홍길동" status="on" />);

    expect(screen.getByLabelText('홍길동 · 위치 켜짐')).toBeVisible();
  });
});
