/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { type AskFacts, askOf } from '@/features/sharing/ask-rules';

// The first-run ask to turn the Master Switch on (P06 ticket 223), with no screen: when its sheet is up, when the
// Tour's start sheet and the map's explanation wait behind it, and when the phone keeps that it is not needed.

const OFF: AskFacts = { kept: null, master: 'off', offAsked: false, practising: false, waits: false, busy: false };

describe('askOf', () => {
  it('asks a User whose Master Switch is off and whom the phone keeps nothing of, and holds what comes after', () => {
    expect(askOf(OFF)).toEqual({ asking: true, holds: true, marksOn: false });
  });

  it('holds without asking until the phone has been read and while the Lobby is on its way', () => {
    expect(askOf({ ...OFF, kept: undefined })).toEqual({ asking: false, holds: true, marksOn: false });
    expect(askOf({ ...OFF, master: 'pending' })).toEqual({ asking: false, holds: true, marksOn: false });
  });

  it('holds nothing when the Lobby did not come', () => {
    expect(askOf({ ...OFF, master: 'unknown' })).toEqual({ asking: false, holds: false, marksOn: false });
  });

  it('waits, still holding, while a screen outside the tabs or a new Friend’s sheet is in front', () => {
    expect(askOf({ ...OFF, waits: true })).toEqual({ asking: false, holds: true, marksOn: false });
  });

  it('never asks again once answered, and holds only while the system’s prompt or the change is on its way', () => {
    expect(askOf({ ...OFF, kept: 'answered' })).toEqual({ asking: false, holds: false, marksOn: false });
    expect(askOf({ ...OFF, kept: 'answered', busy: true })).toEqual({ asking: false, holds: true, marksOn: false });
  });

  it('keeps that a User whose Master Switch is already on is not asked, also after they turn it off', () => {
    expect(askOf({ ...OFF, master: 'on' })).toEqual({ asking: false, holds: false, marksOn: true });
    expect(askOf({ ...OFF, kept: 'on' })).toEqual({ asking: false, holds: false, marksOn: false });
  });

  it('does not ask a User who turned the Master Switch off after the question before it, and holds nothing', () => {
    expect(askOf({ ...OFF, offAsked: true })).toEqual({ asking: false, holds: false, marksOn: false });
  });

  it('asks, keeps and holds nothing in Practice, whose Lobby is not the User’s own', () => {
    for (const master of ['on', 'off', 'pending'] as const) {
      expect(askOf({ ...OFF, master, practising: true })).toEqual({ asking: false, holds: false, marksOn: false });
    }
    expect(askOf({ ...OFF, kept: undefined, practising: true }).holds).toBe(false);
  });
});
