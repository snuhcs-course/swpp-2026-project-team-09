/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-11-25  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-26  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { fireEvent, render, screen, userEvent } from '@testing-library/react-native';

import { ChipRow } from '@/design-system/chip-row';
import { FindBar } from '@/screens/party/find-bar';
import { color } from '@/design-system/tokens';

const CHIPS = [
  { key: 'all', label: '전체', count: 12 },
  { key: 'on', label: '위치 켜짐', count: 10 },
  { key: 'off', label: '위치 꺼짐', count: 0 },
] as const;

describe('ChipRow', () => {
  it('shows each chip with its count, and the selected one as selected', async () => {
    await render(<ChipRow chips={CHIPS} onSelect={jest.fn<void, [string]>()} selected="all" />);

    expect(screen.getByRole('button', { name: '전체 12' })).toBeSelected();
    expect(screen.getByRole('button', { name: '위치 켜짐 10' })).not.toBeSelected();
    expect(screen.getByRole('button', { name: '위치 꺼짐 0' })).toBeVisible();
  });

  it('draws the filters as word tabs, the selected one without the ✓ of a picking chip', async () => {
    await render(<ChipRow chips={CHIPS} onSelect={jest.fn<void, [string]>()} selected="on" />);

    expect(screen.getByRole('button', { name: '위치 켜짐 10' })).toBeSelected();
    // The tab itself is the light blue, where a picking chip's toggle sits inside its bordered pill.
    expect(screen.getByRole('button', { name: '위치 켜짐 10' })).toHaveStyle({ backgroundColor: color.blue100 });
    expect(screen.getByRole('button', { name: '전체 12' })).not.toHaveStyle({ borderWidth: 1 });
    expect(screen.queryByTestId('chip-check', { includeHiddenElements: true })).toBeNull();
  });

  it('draws a chip without a count as its label alone', async () => {
    const boards = [
      { key: 'all', label: '전체' },
      { key: 'meal', label: '식사' },
    ] as const;
    await render(<ChipRow chips={boards} onSelect={jest.fn<void, [string]>()} selected="meal" />);

    expect(screen.getByRole('button', { name: '식사' })).toBeSelected();
    expect(screen.getByRole('button', { name: '전체' })).toHaveTextContent('전체', { exact: true });
  });

  it('passes on the chip that is pressed', async () => {
    const onSelect = jest.fn<void, [string]>();
    await render(<ChipRow chips={CHIPS} onSelect={onSelect} selected="all" />);

    await userEvent.press(screen.getByRole('button', { name: '위치 켜짐 10' }));

    expect(onSelect).toHaveBeenCalledWith('on');
  });

  it('can hide the chips whose count is 0, except the selected one', async () => {
    await render(<ChipRow chips={CHIPS} hideEmpty onSelect={jest.fn<void, [string]>()} selected="all" />);
    expect(screen.queryByRole('button', { name: '위치 꺼짐 0' })).toBeNull();

    await screen.rerender(<ChipRow chips={CHIPS} hideEmpty onSelect={jest.fn<void, [string]>()} selected="off" />);
    expect(screen.getByRole('button', { name: '위치 꺼짐 0' })).toBeSelected();
  });
});

describe("ChipRow's height", () => {
  // The user (2026-11-28): "전체 탭의 첫 항목 높이랑 파티 모집중 탭의 첫 항목 높이가 미세하게 달라 보이네." Under a long list
  // the column overflowed and Yoga shrank the row (a scroll view shrinks by default), so the chips and the list rose a
  // few points with 전체 and not with a filter that leaves one row. The row never shrinks.
  it('keeps its height whatever the list under it holds', async () => {
    await render(<ChipRow chips={CHIPS} onSelect={jest.fn<void, [string]>()} selected="all" />);

    expect(screen.getByTestId('chip-row')).toHaveStyle({ flexGrow: 0, flexShrink: 0, paddingVertical: 10 });
  });
});

// The row laid out `view` wide around tabs `content` wide, scrolled right by `offset`.
async function laidOut(view: number, content: number, offset: number): Promise<void> {
  const row = screen.getByTestId('chip-row');
  await fireEvent(row, 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: view, height: 60 } } });
  await fireEvent(row, 'contentSizeChange', content, 40);
  await fireEvent.scroll(row, {
    nativeEvent: {
      contentOffset: { x: offset, y: 0 },
      contentSize: { width: content, height: 40 },
      layoutMeasurement: { width: view, height: 60 },
    },
  });
}

describe('ChipRow wider than its room', () => {
  // Partitions: the tabs fit; they overflow, at the start and scrolled to the end. The 새내기 가이드's five
  // categories cut "문화·여가" at the right edge with nothing to say the row scrolls (the persona test of 2026-11-30, P06
  // ticket 91).
  it('fades its right edge while more tabs lie past it', async () => {
    await render(<ChipRow chips={CHIPS} onSelect={jest.fn<void, [string]>()} selected="all" />);

    await laidOut(300, 480, 0);

    expect(screen.getByTestId('chip-row-fade')).toBeOnTheScreen();
  });

  it('has no fade once scrolled to the end, nor when the tabs fit', async () => {
    await render(<ChipRow chips={CHIPS} onSelect={jest.fn<void, [string]>()} selected="all" />);

    await laidOut(300, 480, 180);
    expect(screen.queryByTestId('chip-row-fade')).toBeNull();

    await laidOut(300, 280, 0);
    expect(screen.queryByTestId('chip-row-fade')).toBeNull();
  });
});

// The fade's stops as "#RRGGBB": the drawing keeps each stop's colour as a number with its opacity on top.
function stopColours(): string[] {
  const gradients = screen.container.queryAll((node) => node.type === 'RNSVGLinearGradient');
  return gradients.flatMap((node) => {
    const stops: unknown = node.props.gradient;
    return Array.isArray(stops)
      ? stops
          .filter((_, index) => index % 2 === 1)
          .map((stop) => `#${(Number(stop) & 0xff_ff_ff).toString(16).toUpperCase().padStart(6, '0')}`)
      : [];
  });
}

// #842's review: the fade was white on every screen, and 찾기, on the 파티 tab's grey, laid its own grey fade over a white
// one (P06 ticket 91).
describe("ChipRow's fade", () => {
  it('fades into white unless the screen gives its ground', async () => {
    await render(<ChipRow chips={CHIPS} onSelect={jest.fn<void, [string]>()} selected="all" />);
    await laidOut(300, 480, 0);

    expect(new Set(stopColours())).toEqual(new Set([color.surface.toUpperCase()]));
  });

  it("has 찾기 fade once, into the 파티 tab's grey", async () => {
    await render(<FindBar board="all" onBoard={jest.fn<void, [string]>()} />);
    await laidOut(300, 480, 0);

    expect(screen.getAllByTestId('chip-row-fade')).toHaveLength(1);
    expect(screen.queryByTestId('find-filters-fade')).toBeNull();
    expect(new Set(stopColours())).toEqual(new Set([color.surfaceSubtle.toUpperCase()]));
  });
});
