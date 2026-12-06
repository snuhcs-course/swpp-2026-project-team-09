/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type PlanInput } from './dto/answer.dto.js';
import { outOfReach } from './free-time/tool-parts.js';
import { koreaDate } from './korea-time.js';
import { studyOutOfReach } from './lookup/study-group.js';

// Whether `POST /assistant/answers` refuses the input's day. Recruiting Quests are each on the day of their own step.
// Events the app names, an interest mark's, are planned on their own day however far ahead it is: the map draws every
// published event, and a mark of one weeks ahead was refused (backlog row 9, 2026-12-04).
export function recalculationOutOfReach(input: PlanInput, now: Date): boolean {
  if (input.kind === 'quests') {
    return false;
  }
  if (input.kind === 'study') {
    return studyOutOfReach(input, now);
  }
  if (input.kind === 'events' && input.eventIds !== null) {
    return input.date < koreaDate(now);
  }
  return outOfReach(input.date, now);
}
