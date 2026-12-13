/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { fireEvent, render, screen, userEvent } from '@testing-library/react-native';
import { ActionRow, ButtonRow, color, rowFits } from '@/design-system';

// The card button rules of 2026-12-01: two cells at most, one of the row's width or two of one width; the main one on
// the right, filled; the other on the left, outlined; what cannot be undone outlined in the danger colour; 40 high,
// words on one line. Partitions: main and other, main alone, other alone, neither, danger, busy, disabled, a third
// action as a row; the answer's row (P01 ticket 21, P04 ticket 50): the bar size, the armed ✕, long words stacked.

function noop(): void {
  // A stub's press does nothing.
}

const MAIN = { label: '참여하기', onPress: noop };
const OTHER = { label: '자세히 보기', onPress: noop };

describe('the button row', () => {
  it('stands the other on the left, outlined, and the main on the right, filled, in two cells of one width', async () => {
    await render(<ButtonRow main={MAIN} other={OTHER} />);

    const cells = [screen.getByTestId('button-row-other'), screen.getByTestId('button-row-main')];
    expect(screen.getAllByRole('button')).toHaveLength(2);
    expect(screen.getAllByText(/./u).map(({ props }): unknown => props.children)).toEqual(['자세히 보기', '참여하기']);
    for (const cell of cells) {
      expect(cell).toHaveStyle({ flexGrow: 1, flexShrink: 1, flexBasis: 0 });
    }
    expect(screen.getByRole('button', { name: '참여하기' })).toHaveStyle({
      backgroundColor: color.snuBlue,
      minHeight: 40,
    });
    expect(screen.getByRole('button', { name: '자세히 보기' })).toHaveStyle({
      backgroundColor: color.surface,
      borderColor: color.borderStrong,
      minHeight: 40,
    });
  });

  it('keeps each cell’s words on one line', async () => {
    await render(<ButtonRow main={MAIN} other={OTHER} />);

    for (const words of screen.getAllByText(/./u)) {
      expect(words.props.numberOfLines).toBe(1);
    }
  });

  it('gives the row’s whole width to one main action, filled', async () => {
    await render(<ButtonRow main={MAIN} />);

    expect(screen.queryByTestId('button-row-other')).toBeNull();
    expect(screen.getByRole('button', { name: '참여하기' })).toHaveStyle({
      alignSelf: 'stretch',
      backgroundColor: color.snuBlue,
    });
  });
});

describe("the button row's single cell and states", () => {
  // P06-173 (the owner on a Friend's card, 2026-12-01): a button alone is the main one, filled, whichever it was given as.
  it('draws a lone button as the main one, filled, the row’s width', async () => {
    await render(<ButtonRow other={{ label: '바꾸기', onPress: noop }} />);

    expect(screen.getByTestId('button-row-main')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: '바꾸기' })).toHaveStyle({
      alignSelf: 'stretch',
      backgroundColor: color.snuBlue,
    });
  });

  it('keeps a lone button that cannot be undone outlined in the danger colour', async () => {
    await render(<ButtonRow other={{ label: '나가기', onPress: noop, danger: true }} />);

    expect(screen.getByRole('button', { name: '나가기' })).not.toHaveStyle({ backgroundColor: color.snuBlue });
  });

  it('draws nothing without an action', async () => {
    await render(<ButtonRow />);

    expect(screen.queryByTestId('button-row')).toBeNull();
  });

  it('outlines what cannot be undone in the danger colour', async () => {
    await render(<ButtonRow other={{ label: '철회', onPress: noop, danger: true }} />);

    expect(screen.getByRole('button', { name: '철회' })).toHaveStyle({
      backgroundColor: color.surface,
      borderColor: color.danger,
    });
  });

  it('shows the busy action’s dots and takes no press on it, and none on a disabled one', async () => {
    const press = jest.fn<void, []>();
    await render(
      <ButtonRow
        main={{ label: '참여하기', onPress: press, busy: true }}
        other={{ label: '거절', onPress: press, disabled: true }}
      />,
    );

    expect(screen.getByRole('button', { busy: true })).toBeDisabled();
    expect(screen.getByRole('button', { name: '거절' })).toBeDisabled();
    await userEvent.press(screen.getByRole('button', { name: '거절' }));
    expect(press).not.toHaveBeenCalled();
  });
});

describe('an action past the two cells', () => {
  it('is a row of the card, its words and "›", that does what the action does', async () => {
    const press = jest.fn<void, []>();
    await render(<ActionRow action={{ label: '같이 갈 파티', onPress: press }} />);

    await userEvent.press(screen.getByRole('button', { name: '같이 갈 파티' }));

    expect(press).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('action-row')).toHaveStyle({ minHeight: 44 });
  });
});

// Lays the cells out `row` wide and the two labels at their widths.
async function laidOut(row: number, other: number, main: number): Promise<void> {
  await fireEvent(screen.getByTestId('button-row-cells'), 'layout', { nativeEvent: { layout: { width: row } } });
  const [otherWords, mainWords] = screen.getAllByTestId('button-row-measure', { includeHiddenElements: true });
  await fireEvent(otherWords, 'textLayout', { nativeEvent: { lines: [{ width: other }] } });
  await fireEvent(mainWords, 'textLayout', { nativeEvent: { lines: [{ width: main }] } });
}

describe("the answer's row", () => {
  it('is 50 high and fully rounded in the bar size', async () => {
    await render(<ButtonRow main={MAIN} other={OTHER} size="bar" />);

    expect(screen.getByRole('button', { name: '참여하기' })).toHaveStyle({ minHeight: 50, borderRadius: 999 });
  });

  it('puts the armed step’s round ✕ of the row’s height on the left, no words, in the other’s place', async () => {
    const back = jest.fn<void, []>();
    await render(
      <ButtonRow
        back={{ label: '취소하지 않기', onPress: back }}
        main={{ label: '예약 취소', onPress: noop, danger: true }}
        other={OTHER}
        size="bar"
      />,
    );

    expect(screen.getByTestId('confirm-row')).toBeVisible();
    expect(screen.queryByText('자세히 보기')).toBeNull();
    expect(screen.getByTestId('confirm-back')).toHaveStyle({ width: 50, height: 50, borderRadius: 999 });
    expect(screen.getAllByText(/./u).map(({ props }): unknown => props.children)).toEqual(['예약 취소']);
    expect(screen.getByRole('button', { name: '예약 취소' })).toHaveStyle({ borderColor: color.danger });
    await userEvent.press(screen.getByRole('button', { name: '취소하지 않기' }));
    expect(back).toHaveBeenCalledTimes(1);
  });
});

describe("the answer's row's names, place and long words", () => {
  it('gives each cell the testID its action names', async () => {
    await render(<ButtonRow main={{ ...MAIN, testID: 'answer-main' }} />);

    expect(screen.getByTestId('answer-main')).toBeVisible();
  });

  it('applies the row’s own style, such as a footer’s padding', async () => {
    await render(<ButtonRow main={MAIN} style={{ paddingHorizontal: 16 }} />);

    expect(screen.getByTestId('button-row')).toHaveStyle({ paddingHorizontal: 16 });
  });

  it('stacks the two, the other first, each the row’s width, where long words do not fit their half', async () => {
    await render(<ButtonRow main={{ label: '김민수 초대하고 바꾸기', onPress: noop }} other={OTHER} stackWhenLong />);
    expect(screen.getByTestId('button-row-cells')).toHaveStyle({ flexDirection: 'row' });

    await laidOut(300, 60, 160);

    expect(screen.getByTestId('button-row-cells')).not.toHaveStyle({ flexDirection: 'row' });
    expect(screen.getByTestId('button-row-main')).not.toHaveStyle({ flexBasis: 0 });
  });
});

describe("the answer's row's long words", () => {
  // PR 926's review: the room left out the row's own padding and an action's icon.
  it('measures the cells inside the row’s padding, not the padded row', async () => {
    await render(<ButtonRow main={MAIN} other={OTHER} stackWhenLong style={{ paddingHorizontal: 16 }} />);

    expect(screen.getByTestId('button-row')).toHaveStyle({ paddingHorizontal: 16 });
    expect(screen.getByTestId('button-row-cells')).not.toHaveStyle({ paddingHorizontal: 16 });
  });

  it('counts an action’s icon and its gap beside its words', async () => {
    await render(<ButtonRow main={{ ...MAIN, icon: 'send' }} other={OTHER} stackWhenLong />);

    // 110 fits a card's half of 300 (128) alone, but not with the icon and its gap (138).
    await laidOut(300, 60, 110);

    expect(screen.getByTestId('button-row-cells')).not.toHaveStyle({ flexDirection: 'row' });
  });

  it('measures nothing on a card’s row, whose words keep to one line', async () => {
    await render(<ButtonRow main={MAIN} other={OTHER} />);

    expect(screen.queryAllByTestId('button-row-measure', { includeHiddenElements: true })).toHaveLength(0);
  });
});

describe('whether the words fit their half', () => {
  // A row of 300: 146 for each cell, less its sides (18 in a card's, 42 in the bar).
  it('is true until the row and every word are measured', () => {
    expect(rowFits(0, [40, 60], 'card')).toBe(true);
    expect(rowFits(300, [40, undefined], 'card')).toBe(true);
  });

  it('holds while each fits its half less the button’s sides, by the size', () => {
    expect(rowFits(300, [128, 40], 'card')).toBe(true);
    expect(rowFits(300, [129, 40], 'card')).toBe(false);
    expect(rowFits(300, [104, 40], 'bar')).toBe(true);
    expect(rowFits(300, [105, 40], 'bar')).toBe(false);
  });
});
