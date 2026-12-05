/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { now } from '@/clock';
import { koreaDaysAfter } from '@/korea-time';
import { FRAME_NOW } from './mock/data/frame';
import { mockClient } from './mock/client';
import { resetMockPlanQuests } from './mock/plan-quest';
import type { ShownClient } from './quest-parts-types';
import { withQuestParts } from './quest-parts/with-parts';
import { setPracticeOn } from './practice-on';

// Practice (ADR 0016): while the Tour runs, the app's one client answers from the Practice client below, and nothing
// Practice does reaches the main server.

// The operations that are not Practice's and keep going to the main server during the Tour: the User's own position
// under Location Sharing, the phone's push registration, and the Lobby, which holds the account's state and the Master
// Switch that position sending reads.
const PASSED_ON = ['uploadPosition', 'registerPushToken', 'enterLobby'] as const;

// "2026-10-01", alone or at the head of an instant such as "2026-10-01T04:37:00.000Z".
const DATED = /^(\d{4})-(\d{2})-(\d{2})(?=$|T)/u;
const DAY_MS = 24 * 60 * 60 * 1000;

function shiftedDay(words: string, days: number): string {
  const match = DATED.exec(words);
  if (match === null) {
    return words;
  }
  const [head, year, month, day] = match;
  const shifted = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)) + days * DAY_MS);
  return `${shifted.toISOString().slice(0, 10)}${words.slice(head.length)}`;
}

// Every date and instant in what the mock holds moved by whole days, its times of day kept: the mock is made for one
// moment, the frame's (1 October 2026), and Practice is dated to the phone's day. Only plain data is walked.
export function redated(value: unknown, days: number): unknown {
  return days === 0 ? value : walk(value, days);
}

function walk(value: unknown, days: number): unknown {
  if (typeof value === 'string') {
    return shiftedDay(value, days);
  }
  if (Array.isArray(value)) {
    return value.map((each: unknown) => walk(each, days));
  }
  if (typeof value === 'object' && value !== null && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([key, each]) => [key, walk(each, days)]));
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

// An operation of the mock, asked with the dates moved back to the frame's and answering with them moved to the
// phone's day.
function redatedOperation(operation: Operation, days: number): Operation {
  return (...args) => {
    const asked = redated(args, -days);
    const answer = operation(...(Array.isArray(asked) ? (asked as unknown[]) : args));
    return answer instanceof Promise ? answer.then((value: unknown) => redated(value, days)) : redated(answer, days);
  };
}

// The Practice client: the mock client with its parts, re-dated, and the operations that are not Practice's passed on
// to the client the app chose otherwise. It implements the same interface as the other two, as the mock does.
export function practiceClientOf(real: () => ShownClient): ShownClient {
  const days = daysFromFrame();
  const mock = withQuestParts(mockClient, 'mock');
  // Each operation of the mock as it is asked, re-dated; on the frame's own day, the mock as it is.
  const dated =
    days === 0
      ? mock
      : new Proxy(mock, {
          get: (target, name, receiver): unknown => {
            const value: unknown = Reflect.get(target, name, receiver);
            return isOperation(value) ? redatedOperation(value, days) : value;
          },
        });
  const passedOn: Pick<ShownClient, (typeof PASSED_ON)[number]> = {
    uploadPosition: (position) => real().uploadPosition(position),
    registerPushToken: (token) => real().registerPushToken(token),
    enterLobby: () => real().enterLobby(),
  };
  return { ...dated, ...passedOn };
}

// Whether Practice is on, and the client it answers with, made anew for each Tour so that it is dated to that day.
let practice: ShownClient | null = null;

export function startPractice(real: () => ShownClient): void {
  practice = practiceClientOf(real);
  setPracticeOn(true);
}

// What Practice made in the mock's memory is forgotten with it.
export function endPractice(): void {
  practice = null;
  setPracticeOn(false);
  resetMockPlanQuests();
}

export function practiceClient(): ShownClient | null {
  return practice;
}
