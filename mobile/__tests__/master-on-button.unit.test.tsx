/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { fireEvent, render, screen } from '@testing-library/react-native';
import { color } from '@/design-system';
import { MasterOnButton } from '@/screens/master-on-button';

// 켜기 after "전체 위치 공유가 꺼져 있어요" (P06 ticket 222): drawn as a small outlined button, named for a screen
// reader as the blue word was.
describe('MasterOnButton', () => {
  it('is an outlined button named 전체 위치 공유 켜기 that says 켜기', async () => {
    await render(<MasterOnButton onPress={jest.fn<void, []>()} />);

    const button = screen.getByRole('button', { name: '전체 위치 공유 켜기' });
    expect(button).toHaveTextContent('켜기');
    expect(button).toHaveStyle({ borderWidth: 1, borderColor: color.borderStrong, backgroundColor: color.surface });
  });

  it('gives a press on', async () => {
    const onPress = jest.fn<void, []>();
    await render(<MasterOnButton onPress={onPress} />);

    await fireEvent.press(screen.getByRole('button', { name: '전체 위치 공유 켜기' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
