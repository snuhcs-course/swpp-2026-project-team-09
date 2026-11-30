/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-31  Opus 5.5   prompted by TaeHyun79
 * 2026-11-01  Opus 5.5   prompted by TaeHyun79
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type RequestContext } from '../dto/answer.dto.js';
import { z } from 'zod';
import { noneFound, type NoneFound } from '../feature.js';
import { koreaDate } from '../korea-time.js';
import { othersText } from '../others-text.js';
import { type DayItem, type FreeInterval } from './free-time.js';

// What the 공강 tools share: the day and the clock times they take, and the items they name.

const DAYS_AHEAD = 7;
const DAY_MS = 24 * 60 * 60 * 1000;

export const CLOCK_TIME = /^(?:[01]\d|2[0-3]):[0-5]\d$|^24:00$/u;

export const clockTime = z.string().regex(CLOCK_TIME, 'Expected HH:MM');

// A window's clock as the app sends it (P05 ticket 91): up to 47:59, an hour past 23 the next day's, for a band dragged
// over midnight. The model's tools keep `clockTime`: the model never writes an hour past 23.
const WINDOW_CLOCK = /^(?:[0-3]\d|4[0-7]):[0-5]\d$/u;

export const windowClock = z.string().regex(WINDOW_CLOCK, 'Expected HH:MM, up to 47:59');

export const dateInput = z.iso.date().describe('The day, a calendar day in Korea as YYYY-MM-DD.');

export const departurePlaceInput = z
  .uuid()
  .optional()
  .describe(
    'Where the User leaves from, as resolvePlace returned it in this message or as [Tapped: place …] gives it, after this tool asked by needs.',
  );

// A departurePlace the resolvers did not return: one the User tapped on the map (지도에서 고르기) is theirs too.
export function unseenDeparture(departurePlace: string | undefined, { tapped }: RequestContext): string[] {
  if (departurePlace === undefined || (tapped?.kind === 'place' && tapped.placeId === departurePlace)) {
    return [];
  }
  return [departurePlace];
}

// Whether a tool's needs asks for the side before, the place they leave from: the one 지도에서 고르기 answers.
export const asksBefore = (needed: object): boolean =>
  'needs' in needed &&
  typeof needed.needs === 'object' &&
  needed.needs !== null &&
  'side' in needed.needs &&
  needed.needs.side === 'before';

export const departureTimeInput = clockTime
  .optional()
  .describe('When the User enters the campus, as HH:MM, given with departurePlace when they come from off campus.');

export const leaveByInput = clockTime
  .optional()
  .describe('By when the User must leave, as HH:MM, after this tool asked by needs.');

export function outOfReach(date: string, now: Date): boolean {
  return date < koreaDate(now) || date > koreaDate(new Date(now.getTime() + DAYS_AHEAD * DAY_MS));
}

export function noDay(date: string): NoneFound {
  return noneFound(`${date} is not between today and a week from today.`);
}

export function itemName({ name }: DayItem): string {
  return othersText('item.name', name);
}

// What an item of the day is, beside its name in every tool result (P05 ticket 97): a Quest's title reads like a
// Class's name, and a Quest is never a 수업.
export const itemKind = ({ isClass }: Pick<DayItem, 'isClass'>): 'class' | 'quest' => (isClass ? 'class' : 'quest');

// What a tool needs to know before it can judge, the earliest stretch's first and the before side first.
export function neededOf(
  parts: readonly Pick<FreeInterval, 'previous' | 'next'>[],
  { departurePlace, leaveBy }: { departurePlace?: string | undefined; leaveBy?: string | undefined },
): object | null {
  for (const { previous, next } of parts) {
    if (previous !== null && previous.placeId === null && departurePlace === undefined) {
      return { result: 'needs', needs: { side: 'before', item: itemName(previous), kind: itemKind(previous) } };
    }
    if (next !== null && next.placeId === null && leaveBy === undefined) {
      return { result: 'needs', needs: { side: 'after', item: itemName(next), kind: itemKind(next) } };
    }
  }
  return null;
}
