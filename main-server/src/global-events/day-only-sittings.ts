/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { GlobalEventState, type Judgement, JudgementOutcome, type Prisma } from '../generated/prisma/client.js';
import { type PostWithOwnSessions } from './judgements.service.js';
import { type PostSession } from './same-event.js';
import { type StepSwitches } from './session-comparison.js';
import { settleOneReadByRules } from './session-settling.js';

const A_DAY_MS = 24 * 60 * 60 * 1000;

// A Draft the worker read as a day alone from the post's own time line, within one day, at a Place, that nobody has
// changed or held.
function isDayAlone({ readByRules, timeStated, heldFor, globalEvent }: PostSession): boolean {
  const { startsAt, endsAt, timeOfDayKnown, latitude, state, version } = globalEvent;
  const withinADay = endsAt === null || startsAt === null || endsAt.getTime() - startsAt.getTime() <= A_DAY_MS;
  return (
    !readByRules &&
    timeStated &&
    heldFor === null &&
    !timeOfDayKnown &&
    startsAt !== null &&
    withinADay &&
    latitude !== null &&
    state === GlobalEventState.draft &&
    version === 1
  );
}

// With DAY_ONLY_PUBLICATION, once no Judgement will settle the post, its days alone are compared and published as the
// rules' sessions are, shown as "시간 미정" (P05-130). A post a Judgement read is left to it: the Judgement publishes a day
// alone too, where it finds no time. The step does not call this for a post the Judgement holds (`holdsRulesReading`:
// called no event, or no answer to be had), so with Judgements on that leaves posts no Judgement was made for. Gives
// whether it published one.
export async function settleDaysAlone(
  tx: Prisma.TransactionClient,
  post: PostWithOwnSessions & { judgement: Judgement | null },
  switches: StepSwitches,
): Promise<boolean> {
  if (post.judgement?.outcome === JudgementOutcome.judged) {
    return false;
  }
  let published = false;
  for (const session of post.sessions) {
    const { startsAt } = session.globalEvent;
    if (isDayAlone(session) && startsAt !== null) {
      // oxlint-disable-next-line no-await-in-loop -- one transaction runs one statement at a time
      published = (await settleOneReadByRules(tx, session, startsAt, switches)) || published;
    }
  }
  return published;
}
