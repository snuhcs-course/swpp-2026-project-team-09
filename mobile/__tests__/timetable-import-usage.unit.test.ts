/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { ApiError } from '@/api/errors';
import type { ImportPlan } from '@/features/timetable-ocr/import-plan';
import { classChanged, importSent, keepImported } from '@/features/timetable-ocr/import-usage';
import type { LeftOut, Reading } from '@/features/timetable-ocr/server-reading';
import { forgetUser } from '@/telemetry';
import type { FakeClient } from './support/posthog';
import { actionEvents, outsideRegistry, recorded, startUsage } from './support/usage-actions';

// The timetable's usage data (P08 ticket 18): an import's counts by why a class was left out, a failed import's
// reason, and whether a class changed by hand was one the last import added. Counts only, never a class.

let client: FakeClient;

beforeEach(() => {
  client = startUsage();
  keepImported([]);
});

afterEach(() => {
  expect(outsideRegistry(recorded(client))).toEqual([]);
  forgetUser();
  delete process.env.EXPO_PUBLIC_POSTHOG_TOKEN;
});

const left = (reason: LeftOut['reason']): LeftOut => ({ weekday: null, name: 'x', start: null, end: null, reason });

const READING: Reading = {
  kind: 'read',
  title: null,
  classes: [],
  leftOut: [left('start-uncertain'), left('end-uncertain'), left('too-narrow'), left('unchecked')],
};

// One class of the plan; the counts read only how many.
const CLASS: ImportPlan['classes'][number] = { courseName: '수업', times: [] };

function plan(kept: number, found: number, leftOut: number): ImportPlan {
  return {
    name: '새 시간표',
    classes: Array.from({ length: kept }, () => CLASS),
    cut: found > kept,
    found,
    leftOut,
  };
}

it('sends an import with what it added and what it left out, by why', () => {
  const sent = importSent();
  // Two more refused by the plan's checks, 18 found and cut to 15, one class refused by the main server.
  sent.read(READING, plan(15, 18, 6), { dropped: { classes: 0, times: 0 }, refused: 1 });

  expect(actionEvents(client)).toEqual([
    ['timetable_import_requested', {}],
    ['timetable_import_completed', { classes_added: 14, left_out_unsure: 2, left_out_rule: 5, left_out_over_limit: 3 }],
  ]);
});

it("sends a failed import with the main server's reason and code", () => {
  importSent().failed(new ApiError(429, 'DAILY_LIMIT'));

  expect(actionEvents(client).at(-1)).toEqual(['timetable_import_failed', { reason: 'refused', code: 'DAILY_LIMIT' }]);
});

it("tells a class the last import added from one added by hand, and forgets the earlier import's", () => {
  keepImported(['c1', 'c2']);
  classChanged('changed', 'c1', 'c1b');
  classChanged('deleted', 'c1b');
  classChanged('added', null);
  keepImported(['c3']);
  classChanged('deleted', 'c2');

  expect(actionEvents(client)).toEqual([
    ['timetable_class_changed', { from_last_import: true }],
    ['timetable_class_deleted', { from_last_import: true }],
    ['timetable_class_added', { from_last_import: false }],
    ['timetable_class_deleted', { from_last_import: false }],
  ]);
});
