/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { now } from '@/clock';
import { koreaDaysAfter } from '@/korea-time';
import { FRAME_NOW, ME } from './mock/data/frame';
import { mockClient } from './mock/client';
import { resetMockPlanQuests } from './mock/plan-quest';
import type { ShownClient } from './quest-parts-types';
import { withQuestParts } from './quest-parts/with-parts';
import { setPracticeOn } from './practice-on';
import { forgetPracticeStory, storyOf } from './practice-story';

// Practice (ADR 0016): while the Tour runs, the app's one client answers from the Practice client below, and nothing
// Practice does reaches the main server.

// The operations that are not Practice's and keep going to the main server during the Tour: the User's own position
// under Location Sharing, the phone's push registration, and the Lobby, which holds the account's state and the Master
// Switch that position sending reads.
const PASSED_ON = ['uploadPosition', 'registerPushToken', 'enterLobby'] as const;

// The mock's parts Practice leaves out, as the build that asks the main server does (`quest-parts/`): official
// recruiting, which names real organisations that gather nobody, and the people looking for company. The Tour points
// at neither.
const LEFT_OUT: Pick<ShownClient, 'listOfficialRecruiting' | 'listCompanionSeekers'> = {
  listOfficialRecruiting: () => Promise.resolve([]),
  listCompanionSeekers: () => Promise.resolve([]),
};

// "2026-10-01", alone or at the head of an instant such as "2026-10-01T04:37:00.000Z".
const DATED = /^(\d{4})-(\d{2})-(\d{2})(?=$|T)/u;
const DAY_MS = 24 * 60 * 60 * 1000;

function shiftedDay(words: string, days: number): string {
  const match = DATED.exec(words);
  if (match === null) {
    return words;
  }
  const [head, year, month, day] = match;
  const moved = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)) + days * DAY_MS);
  return `${moved.toISOString().slice(0, 10)}${words.slice(head.length)}`;
}

// The signed-in User as others see them: the name and the department of the profile.
export interface PracticeWho {
  name: string;
  department: string;
}

// How the mock's answers are made the User's: dates moved by whole days, and the mock's own User id swapped for the
// signed-in User's, so that the app finds the User among a Quest's Holders and a Party's members as it does outside
// Practice. Where the mock names its own User, as among a room's members, the signed-in User's name and department
// stand instead.
interface Shift {
  days: number;
  // The id put in place of `from` wherever a field named `id` or `…Id` holds it.
  from: string;
  to: string;
  // Put in place of the name and department beside an `id` of `from`; left out, the mock's stay.
  who?: PracticeWho;
}

// Every date and instant in what the mock holds moved by whole days, its times of day kept: the mock is made for one
// moment, the frame's (1 October 2026), and Practice is dated to the phone's day. Only plain data is walked.
export function redated(value: unknown, days: number): unknown {
  return days === 0 ? value : walk(value, { days, from: '', to: '' });
}

// The mock's answers dated to the phone's day and made the signed-in User's.
export function shifted(value: unknown, shift: Shift): unknown {
  return shift.days === 0 && shift.from === shift.to && shift.who === undefined ? value : walk(value, shift);
}

// The signed-in User's name or department, for that field of an object that is the mock's own User.
function ownWord(holder: object, key: string, { from, who }: Shift): string | null {
  const named = who !== undefined && 'id' in holder && holder.id === from && 'name' in holder;
  return named && (key === 'name' || key === 'department') ? who[key] : null;
}

const ID_FIELD = /(?:^id|Id)$/u;

function walk(value: unknown, shift: Shift, field = ''): unknown {
  if (typeof value === 'string') {
    if (shift.from !== shift.to && value === shift.from && ID_FIELD.test(field)) {
      return shift.to;
    }
    return shiftedDay(value, shift.days);
  }
  if (Array.isArray(value)) {
    return value.map((each: unknown) => walk(each, shift, field));
  }
  if (typeof value === 'object' && value !== null && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(
      Object.entries(value).map(([key, each]) => [key, ownWord(value, key, shift) ?? walk(each, shift, key)]),
    );
  }
  return value;
}

// How many days of Korea's calendar the phone's day is after the frame's.
function daysFromFrame(): number {
  return koreaDaysAfter(new Date(FRAME_NOW), now());
}

type Operation = (...args: unknown[]) => unknown;

function isOperation(value: unknown): value is Operation {
  return typeof value === 'function';
}

// An operation of the mock, asked with the dates moved back to the frame's and the User's id back to the mock's, and
// answering with them moved to the phone's day and the signed-in User.
function shiftedOperation(operation: Operation, shift: Shift): Operation {
  // No `who` on the way back: what the app asks with names nobody.
  const back: Shift = { days: -shift.days, from: shift.to, to: shift.from };
  return (...args) => {
    const asked = shifted(args, back);
    const answer = operation(...(Array.isArray(asked) ? (asked as unknown[]) : args));
    return answer instanceof Promise ? answer.then((value: unknown) => shifted(value, shift)) : shifted(answer, shift);
  };
}

// The Practice client: the mock client with its parts, re-dated and made the signed-in User's (`me`, named as
// `who`), and the operations that are not Practice's passed on to the client the app chose otherwise. It implements
// the same interface as the other two, as the mock does.
export function practiceClientOf(real: () => ShownClient, me: string, who?: PracticeWho): ShownClient {
  const shift: Shift = { days: daysFromFrame(), from: ME.id, to: me === '' ? ME.id : me, who };
  // The mock, with the story chapter 파티 tells (`storyOf`), dated in the mock's frame as the rest of it.
  const mock: ShownClient = {
    ...withQuestParts({ ...mockClient, ...storyOf(mockClient, shift.days) }, 'mock'),
    ...LEFT_OUT,
  };
  // Each operation of the mock as it is asked, shifted; on the frame's own day as the mock's User, the mock as it is.
  const own =
    shift.days === 0 && shift.from === shift.to && who === undefined
      ? mock
      : new Proxy(mock, {
          get: (target, name, receiver): unknown => {
            const value: unknown = Reflect.get(target, name, receiver);
            return isOperation(value) ? shiftedOperation(value, shift) : value;
          },
        });
  const passedOn: Pick<ShownClient, (typeof PASSED_ON)[number]> = {
    uploadPosition: (position) => real().uploadPosition(position),
    registerPushToken: (token) => real().registerPushToken(token),
    enterLobby: () => real().enterLobby(),
  };
  return { ...own, ...passedOn };
}

// Whether Practice is on, and the client it answers with, made anew for each Tour so that it is dated to that day.
let practice: ShownClient | null = null;

export function startPractice(real: () => ShownClient, me: string, who?: PracticeWho): void {
  practice = practiceClientOf(real, me, who);
  setPracticeOn(true);
}

// What Practice made in the mock's memory is forgotten with it.
export function endPractice(): void {
  practice = null;
  setPracticeOn(false);
  resetMockPlanQuests();
  forgetPracticeStory();
}

export function practiceClient(): ShownClient | null {
  return practice;
}
