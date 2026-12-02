/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen, userEvent } from '@testing-library/react-native';

import { MoreMenu, type MoreMenuItem } from '@/design-system/more-menu';
import { color } from '@/design-system/tokens';

// The app's ⋮ (P06 ticket 198): an icon button that opens a small menu of rows; a danger row in the danger colour; a
// row, a press outside or back closes it. Partitions: no rows, rows; a row pressed, outside pressed.

// 수정하기 and the red 삭제하기, each calling its own mock.
function twoRows(edit: jest.Mock, remove: jest.Mock): MoreMenuItem[] {
  return [
    {
      label: '수정하기',
      onPress: (): void => {
        edit();
      },
    },
    {
      label: '삭제하기',
      onPress: (): void => {
        remove();
      },
      danger: true,
    },
  ];
}

describe('the ⋮ menu', () => {
  it('draws no button without rows', async () => {
    await render(<MoreMenu items={[]} />);

    expect(screen.queryByRole('button', { name: '더보기' })).toBeNull();
  });

  it('opens its rows as menu items, the danger one red, and closes before a row acts', async () => {
    const user = userEvent.setup();
    const edit = jest.fn();
    await render(<MoreMenu items={twoRows(edit, jest.fn())} />);

    expect(screen.queryByTestId('more-menu-rows')).toBeNull();
    await user.press(screen.getByRole('button', { name: '더보기' }));
    expect(screen.getAllByRole('menuitem').map(({ props }) => props.accessibilityLabel as unknown)).toEqual([
      '수정하기',
      '삭제하기',
    ]);
    expect(screen.getByText('삭제하기')).toHaveStyle({ color: color.danger });

    await user.press(screen.getByRole('menuitem', { name: '수정하기' }));
    expect(edit).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('more-menu-rows')).toBeNull();
  });

  it('closes at a press outside it, doing nothing', async () => {
    const user = userEvent.setup();
    const remove = jest.fn();
    await render(<MoreMenu items={twoRows(jest.fn(), remove)} />);

    await user.press(screen.getByRole('button', { name: '더보기' }));
    await user.press(screen.getByTestId('more-menu-outside'));

    expect(screen.queryByTestId('more-menu-rows')).toBeNull();
    expect(remove).not.toHaveBeenCalled();
  });
});
