/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { MapMarker, MarkerImage } from '@/map';
import { PLACE_MARK_ORDER, placeMarks } from '@/screens/main/use-pressed-place';

// P06-96: the round of a pressed building was drawn over the marks that stand in it. It goes under every mark, and
// where a mark stands in the Place there is none.

const GRADUATE_HALL = { id: 'p39', number: '39', name: '대학원연구동', latitude: 37.45465, longitude: 126.95157 };
const IMAGE: MarkerImage = {
  look: 'answer:pick',
  view: { kind: 'answer', symbol: { type: 'dot', role: 'pick', number: null }, label: null },
  uri: null,
  width: 32,
  height: 32,
  anchor: { x: 0.5, y: 0.5 },
};

function mark(latitude: number, longitude: number): MapMarker {
  return { id: 'party:1', name: '파티', position: { latitude, longitude }, image: IMAGE };
}

// Partitions: no mark, a mark elsewhere, a mark in the Place, a mark a metre off.
describe("a pressed building's round", () => {
  it('stands under every mark where none stands in the Place', () => {
    const [round] = placeMarks(GRADUATE_HALL, IMAGE, [mark(37.46, 126.95)]);

    expect(round?.order).toBe(PLACE_MARK_ORDER);
    expect(PLACE_MARK_ORDER).toBeLessThan(0);
  });

  it.each([
    ['at the same point', 0],
    ['a metre off', 0.00001],
  ])('is not drawn where a mark stands %s', (_, off) => {
    expect(placeMarks(GRADUATE_HALL, IMAGE, [mark(37.45465 + off, 126.95157)])).toEqual([]);
  });

  it('is not drawn before its picture is made', () => {
    expect(placeMarks(GRADUATE_HALL, undefined, [])).toEqual([]);
  });
});
