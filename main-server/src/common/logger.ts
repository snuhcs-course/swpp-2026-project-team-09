/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-23  Opus 5.5   prompted by TaeHyun79
 * 2026-11-24  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { ConsoleLogger, type LogLevel } from '@nestjs/common';
import { z } from 'zod';
import { requestContext } from './request-context.js';
import { settingsSchema } from './settings.js';

// The same in both formats (README.md: Logging): no code logs at debug or verbose.
const LOG_LEVELS: LogLevel[] = ['log', 'warn', 'error', 'fatal'];

// The app's flow and session ids on a log line (P08 ticket 19): built and left off. The privacy policy's part "사용
// 기록" says where usage data's ids are kept (PostHog), and names no log of this server.
export const LOG_POLICY: { flowAndSession: boolean } = { flowAndSession: false };

// A JSON line written while a request is handled names it and its User, and, once `LOG_POLICY.flowAndSession` is on,
// the app's session and flow when the request named a session (README.md: Logging).
export class RequestContextLogger extends ConsoleLogger {
  // getJsonLogObject is not in NestJS's documentation (12.1): check it when NestJS is upgraded.
  protected override getJsonLogObject(
    message: unknown,
    options: { context: string; logLevel: LogLevel; errorStack?: unknown; params?: Record<string, unknown> },
  ): { [key: string]: unknown; level: LogLevel; pid: number; timestamp: number; message: unknown } {
    const line = super.getJsonLogObject(message, options);
    const values = requestContext.getStore();
    if (values !== undefined) {
      line.req_id = values.reqId;
      if (values.userId !== undefined) {
        line.user_id = values.userId;
      }
      // The app names its session only for a User who chose usage data, and its flow whatever the choice (as since
      // P08 ticket 18): a request with no session is taken to be of a User who did not choose, and gets neither id.
      if (LOG_POLICY.flowAndSession && values.sessionId !== undefined) {
        line.session_id = values.sessionId;
        if (values.contextId !== undefined) {
          line.context_id = values.contextId;
        }
      }
    }
    return line;
  }
}

// Chosen from LOG_FORMAT before the Nest application is created, so that a start's first lines are already in that
// format. A plain object given with a message puts its fields on the JSON line: logger.log(message, { req_body }).
export function createLogger(env: Record<string, string | undefined>): ConsoleLogger {
  const { LOG_FORMAT } = z.object({ LOG_FORMAT: settingsSchema.shape.LOG_FORMAT }).parse(env);
  return new RequestContextLogger({ json: LOG_FORMAT === 'json', logLevels: LOG_LEVELS, flattenParams: true });
}
