/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { isElsewhere } from '../../src/global-events/named-place.js';
import { daysFrom, type GoldItemC, type GoldUnit, goldUnits, mayPublish, type Policy, titlesOf } from './c-sittings.ts';

// Set C's scores (README, Set C) in three steps: ① is the post an event, ② is each sitting read right, ③ what the app
// publishes. The gold side is in c-sittings.ts; the tables in c-tables.ts.

// A sitting as a system reads it: every one it reports, and whether it publishes it.
export interface SystemSitting {
  start: Date | null;
  end: Date | null;
  placeId: string | null;
  overPeriod: boolean;
  published: boolean;
  // The title the system stores, each day of a period having the period's; computed as the decisions say when absent.
  title?: string;
}

export interface SystemPost {
  id: string;
  title: string;
  takenAsEvent: boolean;
  sittings: SystemSitting[];
}

// A system's sitting, one per day of a sitting over several, as the app shows a period, with its title.
export interface Expanded {
  start: string;
  end: string;
  day: string;
  placeId: string | null;
  published: boolean;
  title: string;
}

const KOREA_OFFSET = 9 * 60 * 60 * 1000;

// A time as a label writes it: a day alone when it is 00:00 in Seoul.
export function writtenTime(at: Date | null): string {
  if (at === null) {
    return 'none';
  }
  const local = new Date(at.getTime() + KOREA_OFFSET).toISOString();
  return local.slice(11, 16) === '00:00' ? local.slice(0, 10) : local.slice(0, 16);
}

function clockOf(time: string): string {
  return time.length > 10 ? time.slice(10) : '';
}

function daysOf(sitting: SystemSitting): Omit<Expanded, 'title'>[] {
  const start = writtenTime(sitting.start);
  if (start === 'none') {
    return [];
  }
  const end = writtenTime(sitting.end);
  const days =
    sitting.overPeriod && end !== 'none' ? daysFrom(start.slice(0, 10), end.slice(0, 10)) : [start.slice(0, 10)];
  const { placeId, published } = sitting;
  if (days.length === 1) {
    return [{ start, end, day: days[0], placeId, published }];
  }
  const endClock = clockOf(end);
  return days.map((day) => ({
    start: `${day}${clockOf(start)}`,
    end: endClock === '' ? 'none' : `${day}${endClock}`,
    day,
    placeId,
    published,
  }));
}

// A system without titles of its own has no names: one sitting is the post's title; several, and the days of a period,
// "(n회차)" by date. One that gives its titles is scored on them.
export function expandedSittings(post: SystemPost): Expanded[] {
  const rows = post.sittings.flatMap((sitting, index) => {
    const days = daysOf(sitting);
    const period = days.length === 1 ? null : index;
    return days.map((day) => ({ row: day, own: sitting.title, titled: { name: null, period, start: day.start } }));
  });
  const titles = titlesOf(
    post.title,
    rows.map(({ titled }) => titled),
  );
  return rows.map(({ row, own }, index) => Object.assign(row, { title: own ?? titles[index] }));
}

function isOnDay(sitting: Expanded, unit: GoldUnit): boolean {
  return unit.day !== null && unit.lastDay !== null && sitting.day >= unit.day && sitting.day <= unit.lastDay;
}

// Published right: on the sitting's day, at its Place, at its minute or with no time when it has none.
export function isRightFor(sitting: Expanded, unit: GoldUnit, placeIds: Map<string, string>): boolean {
  if (!isOnDay(sitting, unit) || sitting.placeId !== placeIds.get(unit.place)) {
    return false;
  }
  return sitting.start === unit.start;
}

export interface Rate {
  k: number;
  n: number;
}

export interface Steps {
  // ① Per post.
  events: { found: number; missed: number; wronglyTaken: number; rightlyLeft: number; recall: Rate; precision: Rate };
  // ② Per sitting of the posts that announce an event; start, end, place and title among those found.
  sittings: { found: Rate; start: Rate; end: Rate; place: Rate; title: Rate; invented: number; everyRight: Rate };
  // ③ What the app publishes.
  published: { right: Rate; found: Rate; missed: number; wronglyPublished: number; offCampus: string[] };
}

function matchOnDays(units: GoldUnit[], sittings: Expanded[]): Map<GoldUnit, Expanded> {
  const open = new Set(sittings);
  const matched = new Map<GoldUnit, Expanded>();
  for (const unit of units) {
    const onDay = [...open].filter((sitting) => isOnDay(sitting, unit));
    const best = onDay.find(({ start }) => start === unit.start) ?? onDay[0];
    if (best !== undefined) {
      open.delete(best);
      matched.set(unit, best);
    }
  }
  return matched;
}

const FIELDS = ['start', 'end', 'place', 'title'] as const;

class Counts {
  readonly events = [0, 0, 0, 0];
  readonly fields = { start: 0, end: 0, place: 0, title: 0 };
  units = 0;
  found = 0;
  invented = 0;
  announcing = 0;
  everyRight = 0;
  right = 0;
  published = 0;
  publishable = 0;
  readonly offCampus: string[] = [];

  sittings(units: GoldUnit[], sittings: Expanded[], placeIds: Map<string, string>): void {
    const matched = matchOnDays(units, sittings);
    let every = matched.size === units.length && sittings.length === units.length;
    for (const [unit, sitting] of matched) {
      const right = {
        start: sitting.start === unit.start,
        end: sitting.end === unit.end,
        place: sitting.placeId === (placeIds.get(unit.place) ?? null),
        title: sitting.title === unit.title,
      };
      for (const field of FIELDS) {
        this.fields[field] += right[field] ? 1 : 0;
      }
      every &&= FIELDS.every((field) => right[field]);
    }
    this.units += units.length;
    this.found += matched.size;
    this.invented += sittings.length - matched.size;
    this.announcing += 1;
    this.everyRight += every ? 1 : 0;
  }

  // A sitting published wrong whose gold sitting that day is off Gwanak: another campus or outside, as the product's own
  // isElsewhere reads the place the post writes.
  publication(publishable: GoldUnit[], units: GoldUnit[], sittings: Expanded[], placeIds: Map<string, string>): void {
    const open = new Set(publishable);
    this.publishable += open.size;
    for (const sitting of sittings.filter(({ published }) => published)) {
      this.published += 1;
      const unit = [...open].find((candidate) => isRightFor(sitting, candidate, placeIds));
      if (unit === undefined) {
        const away = units.find(
          (candidate) =>
            candidate.day === sitting.day && candidate.placeText !== null && isElsewhere(candidate.placeText),
        );
        if (away !== undefined) {
          this.offCampus.push(`${away.id} ${sitting.start} (${away.placeText})`);
        }
      } else {
        open.delete(unit);
        this.right += 1;
      }
    }
  }

  steps(): Steps {
    const [found, missed, wronglyTaken, rightlyLeft] = this.events;
    const amongFound = (k: number): Rate => ({ k, n: this.found });
    return {
      events: {
        found,
        missed,
        wronglyTaken,
        rightlyLeft,
        recall: { k: found, n: found + missed },
        precision: { k: found, n: found + wronglyTaken },
      },
      sittings: {
        found: { k: this.found, n: this.units },
        start: amongFound(this.fields.start),
        end: amongFound(this.fields.end),
        place: amongFound(this.fields.place),
        title: amongFound(this.fields.title),
        invented: this.invented,
        everyRight: { k: this.everyRight, n: this.announcing },
      },
      published: {
        right: { k: this.right, n: this.published },
        found: { k: this.right, n: this.publishable },
        missed: this.publishable - this.right,
        wronglyPublished: this.published - this.right,
        offCampus: this.offCampus,
      },
    };
  }
}

export function scoreSteps(
  items: GoldItemC[],
  posts: SystemPost[],
  policy: Policy,
  placeIds: Map<string, string>,
): Steps {
  const byId = new Map(posts.map((post) => [post.id, post]));
  const counts = new Counts();
  for (const item of items) {
    const post = byId.get(item.id);
    const taken = post?.takenAsEvent === true;
    counts.events[item.isEvent ? Number(!taken) : 2 + Number(!taken)] += 1;
    const sittings = post === undefined ? [] : expandedSittings(post);
    const units = goldUnits(item);
    if (item.isEvent) {
      counts.sittings(units, sittings, placeIds);
    } else {
      counts.invented += sittings.length;
    }
    const publishable = units.filter((unit) => mayPublish(unit, item.isEvent, policy));
    counts.publication(publishable, units, sittings, placeIds);
  }
  return counts.steps();
}
