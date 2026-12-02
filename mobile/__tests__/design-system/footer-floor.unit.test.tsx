/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { ScrollView, Text } from 'react-native';

import {
  FLOOR_FADE,
  FLOOR_REACH,
  FLOOR_SEAM,
  FloorButtons,
  FooterFloor,
  useMoreBelow,
} from '@/design-system/footer-floor';
import { glassPanel } from '@/design-system/glass';
import { SurfaceBehind } from '@/design-system/surface-behind';
import { color } from '@/design-system/tokens';

// The ground under bottom buttons (P06-187): the content scrolls above it and fades out over its top edge only while
// more lies below; its fade is the surface's own ground, by what lies behind it. Partitions: more below, all fits,
// scrolled to the end; over the map, over a screen; two buttons, one, a danger one.

function noop(): void {
  // A stub's press does nothing.
}

// `open` as a sheet's owner, which stays mounted while the sheet draws its content anew at each opening.
function Surface({ open = true }: { open?: boolean }): ReactElement {
  const floor = useMoreBelow(open);
  return (
    <>
      {open ? (
        <ScrollView {...floor.scrollProps} testID="content">
          <Text>내용</Text>
        </ScrollView>
      ) : null}
      <FooterFloor more={floor.more}>
        <FloorButtons main={{ label: '저장', onPress: noop }} />
      </FooterFloor>
    </>
  );
}

const content = (): ReturnType<typeof screen.getByTestId> => screen.getByTestId('content');

async function laidOut(view: number, whole: number): Promise<void> {
  await fireEvent(content(), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 360, height: view } } });
  await fireEvent(content(), 'contentSizeChange', 360, whole);
}

async function scrolledTo(y: number, view: number, whole: number): Promise<void> {
  await fireEvent.scroll(content(), {
    nativeEvent: {
      contentOffset: { x: 0, y },
      contentSize: { width: 360, height: whole },
      layoutMeasurement: { width: 360, height: view },
    },
  });
}

describe("the footer floor's fade", () => {
  it('fades the content out over its top edge while more lies below', async () => {
    await render(<Surface />);

    await laidOut(200, 600);

    expect(screen.getByTestId('footer-floor-fade')).toBeOnTheScreen();
  });

  it('has no fade and no line when everything fits', async () => {
    await render(<Surface />);

    await laidOut(400, 300);

    expect(screen.queryByTestId('footer-floor-fade')).toBeNull();
    expect(screen.getByTestId('footer-floor')).not.toHaveStyle({ borderTopWidth: 1 });
  });

  it('has no fade once the content is scrolled to its end, and fades again scrolled back', async () => {
    await render(<Surface />);
    await laidOut(200, 600);

    await scrolledTo(400, 200, 600);
    expect(screen.queryByTestId('footer-floor-fade')).toBeNull();

    await scrolledTo(100, 200, 600);
    expect(screen.getByTestId('footer-floor-fade')).toBeOnTheScreen();
  });

  // #986's review: the place and friend sheets keep the hook in their owner, so a list scrolled to its end, closed and
  // opened again at its top showed no fade until the first scroll.
  it('fades again in a sheet opened anew after it was scrolled to its end', async () => {
    const shown = await render(<Surface />);
    await laidOut(200, 600);
    await scrolledTo(400, 200, 600);

    await shown.rerender(<Surface open={false} />);
    await shown.rerender(<Surface />);
    await laidOut(200, 600);

    expect(screen.getByTestId('footer-floor-fade')).toBeOnTheScreen();
  });
});

describe("the footer floor's ground and room", () => {
  // Android laid a fade placed by `bottom: '100%'` inside the floor, under its buttons, where nobody saw it (P06-187).
  it("stands the fade on the floor's top edge by a fixed offset, not by a percentage Android places inside the floor", async () => {
    await render(<FooterFloor more />);

    const fade = screen.getByTestId('footer-floor-fade');
    expect(fade).toHaveStyle({ position: 'absolute', top: -FLOOR_FADE });
    expect(fade).not.toHaveStyle({ bottom: '100%' });
  });

  it('fades to the glass panel over the map and to the surface over a screen, chosen by no caller', async () => {
    const map = await render(
      <SurfaceBehind value="map">
        <FooterFloor more />
      </SurfaceBehind>,
    );
    expect(screen.getByTestId('footer-floor-fade').props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          experimental_backgroundImage: expect.stringContaining(glassPanel.backgroundColor) as unknown,
        }),
      ]),
    );
    await map.unmount();

    await render(<FooterFloor more />);
    expect(screen.getByTestId('footer-floor-fade').props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          experimental_backgroundImage: expect.stringContaining(color.surface) as unknown,
        }),
      ]),
    );
  });

  it('keeps the card rule: sides 16, 12 above the buttons, and the room below it is given', async () => {
    await render(<FooterFloor bottom={40} more={false} />);

    expect(screen.getByTestId('footer-floor')).toHaveStyle({
      paddingHorizontal: 16,
      paddingTop: 12,
      paddingBottom: 40,
    });
  });
});

describe("the footer floor's seam", () => {
  // The owner's capture of the room (P06 ticket 198): a fade ending right on the floor's top edge left a row of pixels
  // of the content, unfaded, between them.
  it("reaches into the floor and is the ground itself from the floor's top edge down, so no seam shows", async () => {
    await render(<FooterFloor more />);

    const fade = screen.getByTestId('footer-floor-fade');
    expect(FLOOR_SEAM).toBeGreaterThan(0);
    expect(fade).toHaveStyle({ top: -FLOOR_FADE, height: FLOOR_FADE + FLOOR_SEAM });
    const solid = `${String(Math.round((FLOOR_FADE / (FLOOR_FADE + FLOOR_SEAM)) * 1000) / 10)}%`;
    expect(fade.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          experimental_backgroundImage: `linear-gradient(to bottom, rgba(255, 255, 255, 0) 0%, ${color.surface} ${solid}, ${color.surface} 100%)`,
        }),
      ]),
    );
  });
});

// The owner's phone (P06 ticket 198): the event's sheet over the map, glass, showed the selected card and the input
// through it again under the fade's band.
describe('the footer floor over the glass while it fades', () => {
  it('lays the fade’s last colour under its buttons down to the screen’s edge, and nothing while all shows', async () => {
    const shown = await render(
      <SurfaceBehind value="map">
        <FooterFloor more />
      </SurfaceBehind>,
    );

    const ground = screen.getByTestId('footer-floor-ground');
    expect(ground).toHaveStyle({ position: 'absolute', top: 0, backgroundColor: glassPanel.backgroundColor });
    expect(FLOOR_REACH).toBeGreaterThanOrEqual(100);
    expect(ground).toHaveStyle({ bottom: -FLOOR_REACH });

    await shown.rerender(
      <SurfaceBehind value="map">
        <FooterFloor more={false} />
      </SurfaceBehind>,
    );
    expect(screen.queryByTestId('footer-floor-ground')).toBeNull();
  });
});

describe("the floor's buttons", () => {
  it('stand the other on the left, outlined and as wide as its words, and the main on the right, filled, filling the rest', async () => {
    await render(
      <FloorButtons main={{ label: '참여하기', onPress: noop }} other={{ label: '관심 없음', onPress: noop }} />,
    );

    expect(screen.getAllByText(/./u).map(({ props }): unknown => props.children)).toEqual(['관심 없음', '참여하기']);
    expect(screen.getByTestId('floor-main')).toHaveStyle({ flex: 1 });
    expect(screen.getByTestId('floor-other')).not.toHaveStyle({ flex: 1 });
    expect(screen.getByRole('button', { name: '참여하기' })).toHaveStyle({ backgroundColor: color.snuBlue });
    expect(screen.getByRole('button', { name: '관심 없음' })).toHaveStyle({
      backgroundColor: color.surface,
      borderColor: color.borderStrong,
    });
  });

  it('makes a lone button the filled main one, whichever it was given as', async () => {
    await render(<FloorButtons other={{ label: '넘기기', onPress: noop }} />);

    expect(screen.getByTestId('floor-main')).toHaveStyle({ flex: 1 });
    expect(screen.queryByTestId('floor-other')).toBeNull();
    expect(screen.getByRole('button', { name: '넘기기' })).toHaveStyle({ backgroundColor: color.snuBlue });
  });

  it('keeps a danger button outlined in red, on either side', async () => {
    await render(
      <FloorButtons
        main={{ label: '나가기', onPress: noop, danger: true }}
        other={{ label: '삭제하기', onPress: noop, danger: true }}
      />,
    );

    for (const name of ['나가기', '삭제하기']) {
      expect(screen.getByRole('button', { name })).toHaveStyle({
        backgroundColor: color.surface,
        borderColor: color.danger,
      });
    }
  });
});
