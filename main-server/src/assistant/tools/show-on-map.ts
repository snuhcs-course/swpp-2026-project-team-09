/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-18  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-14  Fable 5.2  prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { z } from 'zod';
import { defineTool, MAP_LAYERS, type Tool } from '../feature.js';

const input = z.object({
  layer: z.enum(MAP_LAYERS).describe('dining for the restaurants, shuttle for the circular shuttle.'),
});

// The chat rule of an app that draws answers: a tool that draws its answer takes the map, and a layer's button would
// only be refused beside it.
export const DRAWN_NO_LAYER =
  ' Never call showOnMap in a message where another tool drew its answer on the map (a meal, a menu, hours, a way, a Friend, a day, study places, events or 파티): that answer already is the map.';

// The first presenter: it puts a button under the reply that shows a layer of the map, rather than the model
// describing the map in words. A layer shown twice gets one button.
export function showOnMap(): Tool {
  return defineTool({
    description:
      'Adds a button under your reply that closes the chat and shows a layer on the map: dining, the restaurants, after an answer of getMenus; shuttle, the circular shuttle, after an answer of getShuttle. Not beside a tool that draws its own answer on the map, such as planMeal, findMenu, restaurantHours, findWay, findFriend, findDay or planStudy: it is refused there.',
    input,
    run: ({ layer }, { presented }) => {
      // An answer or a Lookup drawn on the map takes the map, which a layer's button would replace.
      if (presented.answer !== null || presented.lookup !== null) {
        return Promise.resolve({ result: 'not shown', reason: 'The app already draws the answer on the map.' });
      }
      if (!presented.mapButtons.includes(layer)) {
        presented.mapButtons.push(layer);
      }
      return Promise.resolve({ result: 'shown', layer });
    },
  });
}
