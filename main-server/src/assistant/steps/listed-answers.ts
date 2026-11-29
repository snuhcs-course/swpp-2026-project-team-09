/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type AnswerReply } from '../dto/answer.dto.js';

// Answers drawn as a list of what there is, not as the steps of a day (PR 835's review): what matches the User's
// interests, events and parties side by side. The steps of a message leave them out, so that neither is judged out of
// reach of the other, nor planned again after it. Kept beside the answers, never in the reply.
const listed = new WeakSet<AnswerReply>();

export function drawnAsList(answer: AnswerReply): void {
  listed.add(answer);
}

export const isListed = (answer: AnswerReply): boolean => listed.has(answer);
