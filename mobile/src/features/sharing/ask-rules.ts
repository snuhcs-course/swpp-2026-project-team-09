/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type { SharingAskKept } from '@/storage/sharing-ask';

// The first-run ask to turn the Master Switch on (P06 ticket 223), decided with no screen: a sheet shown once to a
// User whose Master Switch is off, before the Tour's start sheet and before the system's location prompt.

export interface AskFacts {
  // What the phone keeps of the ask for the signed-in User: undefined until it is read, null for nothing.
  kept: SharingAskKept | null | undefined;
  // The Master Switch as the Lobby holds it: `pending` while the Lobby is on its way, `unknown` when it did not come.
  master: 'on' | 'off' | 'pending' | 'unknown';
  // The User answered the question before turning the Master Switch off (`masterOffAsked`), so it is off by their own
  // choice: they are not asked.
  offAsked: boolean;
  // The Tour is in Practice, whose Lobby is not the User's own: nothing is asked, kept or held.
  practising: boolean;
  // A screen outside the tabs is in front, or a new Friend's sheet is open, which has its own 켜기: the sheet waits.
  waits: boolean;
  // The User pressed "위치 공유 켜기": the system's prompt or the change is on its way, or the explanation that leads
  // to the phone's settings is up.
  busy: boolean;
}

export interface AskState {
  // The sheet is up.
  asking: boolean;
  // The ask is not settled: the Tour's start sheet and the map's own explanation of the location wait behind it, so
  // that one thing is on screen at a time.
  holds: boolean;
  // The Master Switch is already on and the phone keeps nothing: it keeps `on`, and the User is never asked.
  marksOn: boolean;
}

const NOTHING: AskState = { asking: false, holds: false, marksOn: false };

export function askOf({ kept, master, offAsked, practising, waits, busy }: AskFacts): AskState {
  if (practising) {
    return NOTHING;
  }
  if (kept === undefined) {
    return { ...NOTHING, holds: true };
  }
  if (kept !== null) {
    return { ...NOTHING, holds: busy };
  }
  if (master === 'on') {
    return { ...NOTHING, marksOn: true };
  }
  if (master === 'off') {
    return offAsked ? NOTHING : { asking: !waits, holds: true, marksOn: false };
  }
  return { ...NOTHING, holds: master === 'pending' };
}
