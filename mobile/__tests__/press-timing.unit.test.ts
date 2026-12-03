/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type PressClock, pressClock } from '@/telemetry/press-timing';

function started(): { clock: PressClock; lines: string[]; tick: (ms: number) => void; drawFrame: () => void } {
  let at = 0;
  const lines: string[] = [];
  let frames: (() => void)[] = [];
  const clock = pressClock({
    now: () => at,
    afterFrame: (callback) => {
      frames.push(callback);
    },
    print: (line) => {
      lines.push(line);
    },
  });
  return {
    clock,
    lines,
    tick: (ms) => {
      at += ms;
    },
    drawFrame: () => {
      const due = frames;
      frames = [];
      due.forEach((callback) => {
        callback();
      });
    },
  };
}

describe('pressClock', () => {
  it('times a press to the frame after what it opened is shown', () => {
    const { clock, lines, tick, drawFrame } = started();
    clock.pressed('friends');
    tick(120);
    clock.shown('friends');
    tick(30);
    drawFrame();
    expect(lines).toEqual(['SNUNOW_PRESS name=friends ms=150']);
  });

  it('names the line by its label, and times each press once', () => {
    const { clock, lines, tick, drawFrame } = started();
    clock.pressed('map-mark');
    tick(80);
    clock.shown('map-mark', 'event-card');
    clock.shown('map-mark', 'event-card');
    drawFrame();
    expect(lines).toEqual(['SNUNOW_PRESS name=event-card ms=80']);
  });

  it('times from the latest press of a name, and leaves other names alone', () => {
    const { clock, lines, tick, drawFrame } = started();
    clock.pressed('tab-events');
    tick(500);
    clock.pressed('tab-events');
    clock.pressed('quests');
    tick(40);
    clock.shown('tab-events');
    drawFrame();
    expect(lines).toEqual(['SNUNOW_PRESS name=tab-events ms=40']);
  });

  it('prints nothing for what is shown without a press, or after a press too old', () => {
    const { clock, lines, tick, drawFrame } = started();
    clock.shown('quests');
    clock.pressed('quests');
    tick(10_001);
    clock.shown('quests');
    drawFrame();
    expect(lines).toEqual([]);
  });
});
