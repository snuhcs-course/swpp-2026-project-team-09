/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type LaunchClock, launchClock } from '@/telemetry/launch-timing';

function started(): { clock: LaunchClock; lines: string[]; tick: (ms: number) => void; drawFrame: () => void } {
  let at = 1000;
  const lines: string[] = [];
  let frames: (() => void)[] = [];
  const clock = launchClock({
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

describe('launchClock, a cold launch', () => {
  it('ends a cold launch at the frame after both the map and the marks, in either order', () => {
    const { clock, lines, tick, drawFrame } = started();
    tick(400);
    clock.marksKnown();
    drawFrame();
    expect(lines).toEqual([]);
    tick(300);
    clock.mapDrawn();
    tick(20);
    drawFrame();
    expect(lines).toEqual(['SNUNOW_LAUNCH kind=cold shown=1720 js=1000 map=1700 marks=1400']);
  });

  it('prints one line for a cold launch, whatever is reported again', () => {
    const { clock, lines, tick, drawFrame } = started();
    clock.mapDrawn();
    clock.marksKnown();
    clock.mapDrawn();
    tick(16);
    drawFrame();
    clock.mapDrawn();
    clock.marksKnown();
    drawFrame();
    expect(lines).toEqual(['SNUNOW_LAUNCH kind=cold shown=1016 js=1000 map=1000 marks=1000']);
  });
});

describe('launchClock, a warm launch', () => {
  it('ends a warm launch at the frame after the foreground', () => {
    const { clock, lines, tick, drawFrame } = started();
    clock.mapDrawn();
    clock.marksKnown();
    drawFrame();
    clock.background();
    tick(5000);
    clock.foreground();
    tick(30);
    drawFrame();
    expect(lines[1]).toBe('SNUNOW_LAUNCH kind=warm shown=6030 js=6000');
  });
});

describe('launchClock, a launch put in the background', () => {
  it('drops a launch put in the background before it was shown, and the warm one waits for what it lacked', () => {
    const { clock, lines, tick, drawFrame } = started();
    clock.marksKnown();
    clock.background();
    tick(2000);
    clock.foreground();
    drawFrame();
    expect(lines).toEqual([]);
    tick(500);
    clock.mapDrawn();
    drawFrame();
    expect(lines).toEqual(['SNUNOW_LAUNCH kind=warm shown=3500 js=3000']);
  });

  it('drops the frame of a launch that went to the background while its frame was awaited', () => {
    const { clock, lines, drawFrame } = started();
    clock.mapDrawn();
    clock.marksKnown();
    clock.background();
    drawFrame();
    expect(lines).toEqual([]);
  });

  it('shows a warm launch that came back while the dropped one awaited its frame', () => {
    const { clock, lines, tick, drawFrame } = started();
    clock.mapDrawn();
    clock.marksKnown();
    clock.background();
    tick(100);
    clock.foreground();
    drawFrame();
    tick(16);
    drawFrame();
    expect(lines).toEqual(['SNUNOW_LAUNCH kind=warm shown=1116 js=1100']);
  });
});

describe('launchClock, a foreground without a background', () => {
  it('starts no second warm launch on a foreground without a background', () => {
    const { clock, lines, tick, drawFrame } = started();
    clock.mapDrawn();
    clock.marksKnown();
    drawFrame();
    tick(100);
    clock.foreground();
    drawFrame();
    expect(lines).toHaveLength(1);
  });
});
