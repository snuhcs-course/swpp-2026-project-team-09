/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type { MadeVersion } from '@/features/timetable/versions';
import { ApiError } from '@/api/errors';
import { type ImportCounts, released, serverFailure, startFlow, track, uuidOrNull, withContextId } from '@/telemetry';
import type { ImportPlan } from './import-plan';
import type { Reading } from './server-reading';

// An import's usage data (P08 ticket 18): `timetable_import_requested` as the picture is sent, then `_completed` with
// how long it took and how many classes it added and left out, by why, or `_failed` with why the main server gave no
// reading. Nothing of the picture or of a class: counts only. Each carries where the import began (P08 ticket 19),
// and a `context_id` of the import's own, on the picture's request too, only while `POLICY.flowOutsideAssistant` is on.

export interface ImportSent {
  // Runs `start`, which sends the picture to the main server at once, as this import's request.
  sending: <T>(start: () => T) => T;
  // The main server read the picture: what the import kept of it, `plan` null when it held no class, `made` null when
  // the version could not be made.
  read: (reading: Reading, plan: ImportPlan | null, made: MadeVersion | null) => void;
  // The main server gave no reading, or the picture could not be sent (`error` undefined).
  failed: (error: unknown) => void;
}

function safely(send: () => void): void {
  try {
    send();
  } catch {
    // The import goes on whatever PostHog does.
  }
}

// What was left out, by why: an uncertain start or end (`unsure`), a block too narrow or against the rules, the
// reader's or the main server's (`rule`), and the cut to 15 (`over_limit`).
export function importCounts(reading: Reading, plan: ImportPlan | null, made: MadeVersion | null): ImportCounts {
  const leftOut = reading.kind === 'read' ? reading.leftOut : [];
  const unsure = leftOut.filter(({ reason }) => reason === 'start-uncertain' || reason === 'end-uncertain').length;
  const ruleRead = leftOut.length - unsure;
  // The plan's own checks of the main server's rules, past what the reading left out.
  const ruleChecked = plan === null ? 0 : plan.leftOut - leftOut.length;
  const ruleMade = made === null ? 0 : made.dropped.classes + made.dropped.times + made.refused;
  const kept = plan?.classes.length ?? 0;
  return {
    classes_added: made === null ? 0 : Math.max(0, kept - made.dropped.classes - made.refused),
    left_out_unsure: unsure,
    left_out_rule: ruleRead + ruleChecked + ruleMade,
    left_out_over_limit: plan === null ? 0 : plan.found - kept,
  };
}

// The ids of the classes the last import added, replaced at the next import; kept for this run only.
let lastImported: ReadonlySet<string> = new Set();

export function keepImported(classIds: readonly string[]): void {
  lastImported = new Set(classIds);
}

// A class of the timetable was added (`classId` null), changed or deleted by hand: sent with whether the last import
// added it. A changed class the main server gave a new id stays the import's.
export function classChanged(change: 'added' | 'changed' | 'deleted', classId: string | null, savedId?: string): void {
  const fromLastImport = classId !== null && lastImported.has(classId);
  if (fromLastImport && savedId !== undefined && savedId !== classId) {
    lastImported = new Set([...lastImported].map((id) => (id === classId ? savedId : id)));
  }
  safely(() => {
    track(`timetable_class_${change}`, { from_last_import: fromLastImport });
  });
}

// The main server's id of the picture's request as an event carries it: nothing while the privacy policy does not
// name it (`POLICY.requestId`).
function answered(id: string | null): { request_id?: string } {
  const sent = released('requestId') ? uuidOrNull(id) : null;
  return sent === null ? {} : { request_id: sent };
}

export function importSent(started = Date.now()): ImportSent {
  const flow = startFlow();
  safely(() => {
    track('timetable_import_requested', flow);
  });
  const took = (): number => Math.max(0, Date.now() - started);
  let requestId: string | null = null;
  return {
    sending: (start) =>
      withContextId(flow.context_id, start, (id) => {
        requestId = id;
      }),
    read: (reading, plan, made) => {
      safely(() => {
        track('timetable_import_completed', {
          ...importCounts(reading, plan, made),
          ...flow,
          ...answered(requestId),
          duration_ms: took(),
        });
      });
    },
    failed: (error) => {
      const failure = serverFailure(error) ?? { reason: 'server_error' as const };
      const id = error instanceof ApiError ? error.requestId : null;
      safely(() => {
        track('timetable_import_failed', { ...flow, ...answered(id ?? requestId), ...failure, duration_ms: took() });
      });
    },
  };
}
