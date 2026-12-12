/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-13  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { readFileSync } from 'node:fs';
import { z } from 'zod';
import { restaurantsNamed } from '../src/menus/restaurant-names.js';

// What a person calls each Restaurant on the map, against the seed's names. Found in the beta (2026-12): 기숙사 식당
// found nothing, and only 생협기숙사 did. Partitions: the Co-op's own name, the name with 식당 added or left out, a
// building number with 식당, what students call it, a name two Restaurants share, no Restaurant's name, a building
// whose name ends as another's short name does, and a word too general to name one.

const seed = z
  .object({ restaurants: z.record(z.string(), z.string()) })
  .parse(JSON.parse(readFileSync(new URL('../seed/restaurant-places.json', import.meta.url), 'utf8')));
const NAMES = Object.keys(seed.restaurants);

const DORMITORY = '생협기숙사(919동)';

describe('The Restaurants a person names', () => {
  it.each<[string, string[]]>([
    ['생협기숙사', [DORMITORY]],
    ['기숙사', [DORMITORY]],
    ['기숙사 식당', [DORMITORY]],
    ['기숙사식당', [DORMITORY]],
    ['기숙사 학식', [DORMITORY]],
    ['919동 식당', [DORMITORY]],
    ['관악사 식당', [DORMITORY]],
    ['긱사 식당', [DORMITORY]],
    ['긱식', [DORMITORY]],
    ['901동 식당', ['아워홈(901동)']],
    ['아워홈', ['아워홈(901동)']],
    ['학생회관 식당', ['학생회관식당']],
    ['학관', ['학생회관식당']],
    ['학관 식당', ['학생회관식당']],
    ['3식당', ['3식당']],
    ['제3식당', ['3식당']],
    ['농식', ['3식당']],
    ['삼식당', ['3식당']],
    ['동원 식당', ['동원관식당']],
    ['수의대', ['수의대식당']],
    ['예술계 식당', ['예술계식당']],
    ['301동식당', ['301동식당']],
    ['자하연', ['자하연식당 2층', '자하연식당 3층']],
    ['자하연 식당', ['자하연식당 2층', '자하연식당 3층']],
    ['없는식당', []],
    ['제2공학관 식당', []],
    ['제1공학관', []],
    ['약학관 식당', []],
    ['사회과학관', []],
    ['학생식당', []],
    ['생협 식당', []],
    ['식당', NAMES.filter((name) => name.includes('식당'))],
    ['학식', []],
  ])('%s', (said, named) => {
    expect(restaurantsNamed(NAMES, said)).toEqual(named);
  });
});
