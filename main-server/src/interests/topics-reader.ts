/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { causeOf, type Model } from '../assistant/adapter.js';
import { ModelPort } from '../assistant/model-port.js';
import { type Settings } from '../common/settings.js';
import { LIST_TOPICS } from './list.js';
import { listTopicsOfItem, listTopicsOfWords, normalisedTopic, type TopicsLimits } from './topics.js';

// The most hashtags whose topics are kept in memory.
const HASHTAGS_KEPT = 2000;

// Reads list topics with the model of the key llm.key names, read for each read. It never throws: no key by that name
// or a failed call gives null, and an answer of another shape gives no topics.
@Injectable()
export class TopicsReader {
  private readonly logger = new Logger(TopicsReader.name);
  private readonly limits: TopicsLimits;
  // A hashtag's topics, by its normalised word, as each pod read them; a failed read is not kept.
  private readonly hashtags = new Map<string, string[]>();

  constructor(
    private readonly models: ModelPort,
    settings: ConfigService<Settings, true>,
  ) {
    this.limits = {
      timeoutMs: settings.get('ASSISTANT_TIMEOUT_MS', { infer: true }),
      maxOutputTokens: settings.get('ASSISTANT_MAX_OUTPUT_TOKENS', { infer: true }),
    };
  }

  // Zero to three list topics of a post's title and description.
  readPost(text: string): Promise<string[] | null> {
    return this.asked('a post', async (model) => (await listTopicsOfItem(model, text, LIST_TOPICS, this.limits)).value);
  }

  // One or two list topics of a User's words, or none when no topic fits.
  readWords(words: string): Promise<string[] | null> {
    return this.asked(
      'words',
      async (model) => (await listTopicsOfWords(model, words, LIST_TOPICS, this.limits)).value,
    );
  }

  // The list topics of a User's hashtags, read as typed words, each hashtag once per pod.
  async hashtagTopics(hashtags: readonly string[]): Promise<string[]> {
    const read = await Promise.all(
      hashtags.map(async (hashtag) => {
        const word = normalisedTopic(hashtag);
        const kept = this.hashtags.get(word);
        if (kept !== undefined || word === '') {
          return kept ?? [];
        }
        const topics = await this.readWords(word);
        if (topics !== null) {
          if (this.hashtags.size >= HASHTAGS_KEPT) {
            this.hashtags.clear();
          }
          this.hashtags.set(word, topics);
        }
        return topics ?? [];
      }),
    );
    return [...new Set(read.flat())];
  }

  private async asked(what: string, ask: (model: Model) => Promise<string[]>): Promise<string[] | null> {
    const chosen = this.models.chosen();
    if (chosen === null) {
      return null;
    }
    try {
      return await ask(chosen.model);
    } catch (error) {
      this.logger.warn(`Reading the topics of ${what} failed: ${causeOf(error)}`);
      return null;
    }
  }
}
