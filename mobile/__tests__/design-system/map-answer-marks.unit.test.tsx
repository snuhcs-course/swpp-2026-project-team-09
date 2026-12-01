/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen } from '@testing-library/react-native';

import { ANSWER_SYMBOL_BOX, type AnswerLabel, CAPSULE, MapAnswerMark, markHalo } from '@/design-system';
import { color, font, kindTone, mapMark } from '@/design-system/tokens';

// P06-131: an answer's numbered marks on the one mark part (the map-marks design of 2026-11-30), as the meal answer
// draws them: the chosen place filled at 32, the standard size (P06-163), with the halo, a candidate not chosen pale at 24, a dropped one a dot of 14.
describe("an answer's chosen place", () => {
  it.each([
    ['a meal', { meal: true }, kindTone.meal.ink],
    ['a 파티', {}, kindTone.party.ink],
    ['a 행사', { kind: 'event' }, kindTone.event.ink],
  ] as const)('is %s filled at 32 with the halo in its tone and a white Bold number of 13', async (_, how, ink) => {
    await render(<MapAnswerMark label={null} symbol={{ type: 'dot', role: 'pick', number: 1, ...how }} testID="m" />);

    expect(screen.getByTestId('m:dot')).toHaveStyle({
      width: 32,
      height: 32,
      borderWidth: 2,
      borderColor: color.surface,
      backgroundColor: ink,
      boxShadow: `${markHalo(ink)}, ${mapMark.chosenShadow}`,
    });
    expect(screen.getByText('1')).toHaveStyle({ fontFamily: font.bold, fontSize: 13, color: color.onPrimary });
  });

  it('holds a step glyph of 16 in place of a number', async () => {
    await render(
      <MapAnswerMark
        label={null}
        symbol={{ type: 'dot', role: 'pick', number: null, kind: 'meal', icon: 'meal' }}
        testID="m"
      />,
    );

    expect(screen.getByTestId('m:icon')).toBeOnTheScreen();
    expect(screen.getByTestId('m:dot')).toHaveStyle({ width: 32 });
  });

  it('has a symbol box as wide as the chosen mark', () => {
    expect(ANSWER_SYMBOL_BOX).toBe(mapMark.size.chosen);
  });
});

describe('a candidate not chosen', () => {
  it.each([
    ['a meal', { meal: true }, kindTone.meal],
    ['a 파티', {}, kindTone.party],
    ['a 행사', { kind: 'event' }, kindTone.event],
  ] as const)(
    'is %s pale at 24: its soft ground, a rim of 1.5 and a Bold number of 11 in its tone',
    async (_, how, tone) => {
      await render(
        <MapAnswerMark label={null} symbol={{ type: 'dot', role: 'candidate', number: 3, ...how }} testID="m" />,
      );

      expect(screen.getByTestId('m:dot')).toHaveStyle({
        width: 24,
        height: 24,
        borderWidth: 1.5,
        borderColor: tone.ink,
        backgroundColor: tone.soft,
      });
      expect(screen.getByText('3')).toHaveStyle({ fontFamily: font.bold, fontSize: 11, color: tone.ink });
    },
  );

  it('is the same pale round inside its minutes capsule, which is 24 high', async () => {
    const minutes: AnswerLabel = { side: 'right', tone: 'minutes', title: '26분', line: null, number: 4, meal: true };
    await render(<MapAnswerMark label={minutes} symbol={null} testID="m" />);

    expect(CAPSULE).toBe(mapMark.chip.height);
    expect(screen.getByTestId('m:label:dot')).toHaveStyle({ width: 24, height: 24, borderWidth: 1.5 });
    expect(screen.getByTestId('m:label')).toHaveStyle({ minHeight: 24 });
    expect(screen.getByTestId('m:label:minutes')).toHaveStyle({ fontFamily: font.bold, fontSize: 12 });
  });
});

describe('the small marks and the chips of an answer', () => {
  it.each([
    ['dropped', kindTone.dropped.soft],
    ['stop', color.svcShuttle],
    ['kept', color.inkMuted],
  ] as const)('draws a %s place as a dot of 14', async (role, ground) => {
    await render(<MapAnswerMark label={null} symbol={{ type: 'dot', role, number: null }} testID="m" />);

    expect(screen.getByTestId('m:dot')).toHaveStyle({ width: 14, height: 14, backgroundColor: ground });
  });

  it.each(['leg', 'legOn', 'leave', 'late', 'shuttle', 'meeting'] as const)(
    'draws a %s chip 24 high in Bold 12',
    async (tone) => {
      const chip: AnswerLabel = { side: 'right', tone, title: '6분', line: null, number: null };
      await render(<MapAnswerMark label={chip} symbol={null} testID="m" />);

      expect(screen.getByTestId('m:label')).toHaveStyle({ minHeight: 24 });
      expect(screen.getByText('6분')).toHaveStyle({ fontFamily: font.bold, fontSize: 12 });
    },
  );
});
