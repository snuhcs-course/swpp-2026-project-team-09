/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen } from '@testing-library/react-native';

import { color, font, InfoBox, InfoLine, infoText } from '@/design-system';

// The one line of a box's time and place, which a 파티's 모집글 and the 행사 detail sheet both draw (P06 ticket 166).
describe('InfoLine', () => {
  it('sets its words in the regular weight, 15 in a box and 14 on a card', async () => {
    await render(
      <InfoBox>
        <InfoLine icon="clock">내일 10:00</InfoLine>
        <InfoLine icon="pin" small>
          301동
        </InfoLine>
      </InfoBox>,
    );

    expect(infoText.words).toEqual({ fontFamily: font.regular, fontSize: 15, lineHeight: 22 });
    expect(screen.getByText('내일 10:00')).toHaveStyle({ ...infoText.words, color: color.ink });
    expect(screen.getByText('301동')).toHaveStyle({
      ...infoText.small,
      fontFamily: font.regular,
      color: color.inkMuted,
    });
  });

  it('keeps the weight on a link, in blue, and reads a named line by its name', async () => {
    await render(
      <InfoBox>
        <InfoLine icon="clock" name="언제">
          내일 10:00
        </InfoLine>
        <InfoLine icon="pin" link name="어디">
          301동
        </InfoLine>
      </InfoBox>,
    );

    expect(screen.getByLabelText('언제, 내일 10:00')).toBeVisible();
    expect(screen.queryByLabelText('어디, 301동')).toBeNull();
    expect(screen.getByText('301동')).toHaveStyle({ ...infoText.words, color: color.blue600 });
  });
});
