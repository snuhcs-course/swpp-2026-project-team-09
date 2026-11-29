/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type PlanInput, type RequestContext } from './dto/answer.dto.js';
import { type Presented } from './feature.js';
import { ASKED, askPast, offeredWords, type PastAsk } from './past-time.js';
import { withdrawAnswer } from './taken-off.js';

// A request of any kind that is over for today (a meal after its hours, the events of today once every one has ended):
// no plan can be drawn, so its answer leaves the map and the reply asks back as for any time of today that has passed
// (P05 ticket 80). Named by a time, the reply asks whether to plan it tomorrow or today from now; asked for now, with no
// time named, it offers the same buttons beside the reply's sentence.
export function overToday(
  presented: Presented,
  input: PlanInput,
  context: RequestContext,
  { ask, named }: { ask: PastAsk; named: boolean },
): { result: 'asked' | 'none'; reason: string } {
  withdrawAnswer(presented, input, context);
  if (named) {
    askPast(presented, ask);
    return { result: 'asked', reason: ASKED };
  }
  presented.offers = ask.offers;
  return { result: 'none', reason: offeredWords(ask) };
}
