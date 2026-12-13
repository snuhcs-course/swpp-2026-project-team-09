/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { z } from 'zod';
import { GlobalEventsService } from '../../global-events/global-events.service.js';
import { defineTool, noneFound, type Tool } from '../feature.js';
import { timesForModel } from '../events/event-times.js';
import { othersText } from '../others-text.js';

// The most characters of one event's description the model reads (P05 ticket 124). The longest body of the
// collectors' saved campus pages is 3,634 characters (an extra.snu.ac.kr programme), most under 1,500: this keeps any
// such post whole, while a body of many pages cannot fill the model's context.
export const BODY_MAX = 6000;

// One Global Event by its id, whole: what a question about that one event (a summary, the speaker, how to apply) is
// answered from. A search's candidates give the first 150 characters of each description only.
export function readGlobalEvent(globalEvents: Pick<GlobalEventsService, 'publishedNotEnded'>): Tool {
  return defineTool({
    description:
      "Reads one published Global Event that has not ended by its id, with its whole description (cut only past 6000 characters), its start and end in Korean time, its place, and the address of its post. Use it for a question about that one event, such as one asked from its card ([Card: event id]) or about a candidate a search gave: a summary, the speaker, how or until when to apply. Answers result 'found' with the event, or 'none' with the reason.",
    input: z.object({ id: z.uuid().describe('The id of the event, from a [Card: event id] line or a search.') }),
    run: async ({ id }, { now, found }) => {
      const event = await globalEvents.publishedNotEnded(id, now);
      if (event === null) {
        return noneFound(`No published Global Event that has not ended has the id ${id}.`);
      }
      found.add('globalEvent', [event.id]);
      const cut = event.description.length > BODY_MAX;
      return {
        result: 'found',
        event: {
          id: event.id,
          title: othersText('globalEvent.title', event.title),
          ...timesForModel(event.startsAt, event.endsAt),
          place: event.place === null ? null : othersText('globalEvent.place', event.place),
          description: othersText('globalEvent.description', event.description.slice(0, BODY_MAX)),
          ...(cut ? { descriptionCut: true } : {}),
          post: event.sourceUrl,
        },
      };
    },
  });
}
