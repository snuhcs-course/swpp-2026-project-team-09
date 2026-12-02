/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { ROUTE_PADDING, routePaddingOver } from '@/screens/main/layout';

// The way is fitted into the map the card leaves free: above the card, as high as it is laid out (P06-189).
it('fits a way above the open card, by its height', () => {
  expect(routePaddingOver({ cardHeight: null }).bottom).toBe(ROUTE_PADDING.bottom);
  expect(routePaddingOver({ cardHeight: 240 }).bottom).toBeGreaterThan(240 + ROUTE_PADDING.bottom - 142);
  expect(routePaddingOver({ cardHeight: 300 }).bottom - routePaddingOver({ cardHeight: 240 }).bottom).toBe(60);
});
