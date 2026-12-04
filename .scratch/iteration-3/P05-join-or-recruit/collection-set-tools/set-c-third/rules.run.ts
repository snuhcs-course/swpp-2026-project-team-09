/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Third held-out sample, for the packets: set-c-fresh's rules.run.ts on the posts after c-330 only, no model. No
// labelled places are read (labels/ stays unread), so `placeId` and `readByRules` here are as with no places; the
// packets use neither. Run with rules.vitest.config.ts from main-server. Writes the file given in SET_C_OUT.
import { writeFileSync } from 'node:fs';
import { savedPage, savedPosts } from '../../../../../main-server/eval/collection/gold.ts';
import { readPost, workerParsers } from '../../../../../main-server/eval/collection/read-post.ts';
import { readCollectionFile } from '../../../../../main-server/eval/collection/sets.ts';
import { setCSchema } from '../../../../../main-server/eval/collection/sets-c.ts';

it('reads the third held-out posts of set C with the rules', async () => {
  const parsers = await workerParsers();
  const places: Parameters<typeof readPost>[3] = [];
  const saved = savedPosts();
  const rows = readCollectionFile('set-c.yaml', setCSchema).filter(({ id }) => Number(id.slice(2)) > 330).map(({ id, post }) => {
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
