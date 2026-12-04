/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// The text a Judgement reads of saved posts named in SET_POSTS (comma-separated `post` names), into SET_C_OUT: for
// choosing worked examples from set A. Run with texts.vitest.config.ts from main-server.
import { writeFileSync } from 'node:fs';
import { labelledPlaces, savedPage, savedPosts } from '../../../../../main-server/eval/collection/gold.ts';
import { readPost, workerParsers } from '../../../../../main-server/eval/collection/read-post.ts';

it('reads the posts', async () => {
  const parsers = await workerParsers();
  const saved = savedPosts();
  const out = String(process.env.SET_POSTS).split(',').map((name) => {
    const record = saved.get(name);
    if (record === undefined) throw new Error(name);
    const read = readPost(record, savedPage(name), parsers, labelledPlaces());
    return { post: name, source: record.source, now: record.fetchedAt, title: read.title, text: read.description };
  });
  writeFileSync(String(process.env.SET_C_OUT), JSON.stringify(out, null, 1));
});
