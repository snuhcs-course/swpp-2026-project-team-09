/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-13  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { type PlanInput } from './dto/answer.dto.js';
import { outOfReach } from './free-time/tool-parts.js';
import { koreaDate } from './korea-time.js';
import { studyOutOfReach } from './lookup/study-group.js';

// Whether a day is refused for a Plan that names its event: only a day past. An interest mark's events and a new Quest
// for a Global Event are planned on the event's own day however far ahead it is, and so are that answer's own buttons
// and a follow-up over it; every other Plan keeps today to a week ahead.
export function dayOutOfReach(date: string, namesEvent: boolean, now: Date): boolean {
  return namesEvent ? date < koreaDate(now) : outOfReach(date, now);
}

export function namesEvent(input: PlanInput): boolean {
  return (
    (input.kind === 'events' && input.eventIds !== null) || (input.kind === 'new-quest' && input.globalEventId !== null)
  );
}

// Whether `POST /assistant/answers` and `POST /plans` refuse the input's day. Recruiting Quests are each on the day of their own step.
// Events the app names, an interest mark's, are planned on their own day however far ahead it is: the map draws every
// published event, and a mark of one weeks ahead was refused (backlog row 9, 2026-12-04).
export function recalculationOutOfReach(input: PlanInput, now: Date): boolean {
  if (input.kind === 'quests') {
    return false;
  }
  if (input.kind === 'study') {
    return studyOutOfReach(input, now);
  }
  return dayOutOfReach(input.date, namesEvent(input), now);
}
