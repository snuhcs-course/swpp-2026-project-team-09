/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-26  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { ApiError } from '@/api/errors';
import { isLibraryError, type LibraryFailure } from '@/library/errors';
import { type Failure, type LibraryCode, type ServerCode, serverCode } from './events';

// Why an action failed, as its `_failed` says it (README.md, "Usage data"): worked out from what the request threw,
// by its kind only. Moved out of `actions.ts` as it was (P08 ticket 19).

// Why a request to the main server failed, or null for one its caller gave up, which is no failure:
// - status 0 given up by its own timer: `timeout`; status 0 otherwise: `network`;
// - a 4xx with the main server's code: `refused`, with that code;
// - a 5xx, a 4xx without a code, an answer of an unknown shape (status 0 with UNEXPECTED_ANSWER), or anything that is
//   not an `ApiError`: `server_error`.
export function serverFailure(error: unknown): Failure<ServerCode> | null {
  if (!(error instanceof ApiError)) {
    return { reason: 'server_error' };
  }
  if (error.status === 0) {
    if (error.givenUp === 'caller') {
      return null;
    }
    if (error.givenUp === 'timeout') {
      return { reason: 'timeout' };
    }
    return error.code === null ? { reason: 'network' } : { reason: 'server_error' };
  }
  const code = error.status >= 400 && error.status < 500 ? serverCode(error.code) : null;
  return code === null ? { reason: 'server_error' } : { reason: 'refused', code };
}

const LIBRARY_CODES: Readonly<Record<Exclude<LibraryFailure, 'network'>, LibraryCode>> = {
  sessionEnded: 'session_ended',
  noSession: 'no_session',
  notAllowed: 'not_allowed',
};

// Why a call to 관정도서관 failed, by the `LibraryError`'s kind only: nothing of the library but these fixed words.
// Anything else thrown is `server_error`.
export function libraryFailure(error: unknown): Failure<LibraryCode> {
  if (!isLibraryError(error)) {
    return { reason: 'server_error' };
  }
  return error.kind === 'network' ? { reason: 'network' } : { reason: 'refused', code: LIBRARY_CODES[error.kind] };
}
