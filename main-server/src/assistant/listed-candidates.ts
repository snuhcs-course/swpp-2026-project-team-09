/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type MapScene, type Plan } from './dto/answer.dto.js';

// An answer whose Plans are a list, the events of a day or the 파티 to join, names in each Plan's scene every Plan of
// the list, numbered as the list numbers them and each by its Plan's id, that Plan the pick: what a study answer's
// scene says of its buildings (P10). The id tells apart two Plans at one Place, such as two events in one building.
// The scene's other places stay as they were.
//
// Two Plans at one place called by the same words name no candidate at all: today's released app finds a candidate's
// Plan by its place and words, and hides its "‹ 1/3 ›" once a scene has candidates, so one of them would be out of
// reach (PR 828's review). An app that reads `planId` lists them itself.
export function withListedCandidates(plans: readonly Plan[]): Plan[] {
  const where = plans.map(({ place }) => `${place.placeId} ${place.label}`);
  if (new Set(where).size < where.length) {
    return [...plans];
  }
  return plans.map((plan, index) => {
    const listed: MapScene['places'] = plans.map((other, at) => ({
      place: other.place,
      role: at === index ? 'pick' : 'candidate',
      tag: pickOf(other)?.tag ?? other.title,
      order: at + 1,
      planId: other.id,
    }));
    const rest = plan.scene.places.filter(({ role }) => role !== 'pick' && role !== 'candidate');
    return { ...plan, scene: { ...plan.scene, places: [...listed, ...rest] } };
  });
}

const pickOf = ({ scene }: Plan): MapScene['places'][number] | undefined =>
  scene.places.find(({ role }) => role === 'pick');
