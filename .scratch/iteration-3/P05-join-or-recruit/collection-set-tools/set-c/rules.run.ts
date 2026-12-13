/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Set C, step 5: the rules alone on the saved posts, no model. Run with rules.vitest.config.ts from main-server. Writes
// rules.json beside the pool given in SET_C_OUT.
import { writeFileSync } from 'node:fs';
import { labelledPlaces, savedPage, savedPosts } from '../../../../../main-server/eval/collection/gold.ts';
import { readPost, workerParsers } from '../../../../../main-server/eval/collection/read-post.ts';
import { readCollectionFile } from '../../../../../main-server/eval/collection/sets.ts';
import { setCSchema } from '../../../../../main-server/eval/collection/sets-c.ts';

it('reads set C with the rules', async () => {
  const parsers = await workerParsers();
  const places = labelledPlaces();
  const saved = savedPosts();
  const rows = readCollectionFile('set-c.yaml', setCSchema).map(({ id, post }) => {
    const record = saved.get(post);
    if (record === undefined) throw new Error(`${post} is not in posts.yaml`);
    try {
      const html = savedPage(post);
      const read = readPost(record, html, parsers, places);
      // What the worker's parser wrote, before the message's schema: where each time was read, and as what.
      const raw = (record.source === 'snu_events' ? parsers.snuEvents(html, record.key) : parsers.extraSnu(html, record.key)) as {
        title: string;
        sessions: { start: string | null; end: string | null; readFrom: string | null }[];
      };
      return {
        id,
        post,
        source: record.source,
        title: read.title,
        // The post's own title, before the worker adds "(n회차)" to each session's.
        postTitle: raw.title,
        descriptionLength: read.description.length,
        description: read.description,
        sessions: read.sessions.map(({ number, startsAt, endsAt, place, placeId, readByRules }, index) => ({
          start: raw.sessions[index]?.start ?? null,
          end: raw.sessions[index]?.end ?? null,
          readFrom: raw.sessions[index]?.readFrom ?? null,
          number,
          startsAt,
          endsAt,
          place,
          placeId,
          readByRules,
        })),
      };
    } catch (error) {
      return { id, post, source: record.source, unreadable: String(error).slice(0, 300) };
    }
  });
  writeFileSync(String(process.env.SET_C_OUT), JSON.stringify(rows, null, 1));
});
