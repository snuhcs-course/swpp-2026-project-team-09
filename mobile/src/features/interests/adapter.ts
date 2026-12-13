/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { WatchedInterest } from '@/api/interest-types';

// One row of 관심사's 맡겨 둔 관심: the words as the User said them, and the line under them: the list topics they are
// matched by ("→ 운동 주제로 맞춰요"), or, for words kept before the list, the topics they were read as, null where the
// only topic is the words themselves.
export interface InterestRow {
  id: string;
  title: string;
  topics: string | null;
}

// As the main server compares topics: lowercased, without spaces and without a leading '#'.
function normalised(words: string): string {
  return words.replaceAll(/\s/gu, '').replace(/^#+/u, '').toLowerCase();
}

export function interestRow({ id, words, topics }: WatchedInterest, names: readonly string[]): InterestRow {
  const listed = topics.filter((topic) => names.includes(topic));
  if (listed.length > 0) {
    return { id, title: words, topics: `→ ${listed.join(', ')} 주제로 맞춰요` };
  }
  const read = topics.filter((topic) => topic !== normalised(words));
  return { id, title: words, topics: read.length === 0 ? null : read.join(' · ') };
}

// The topic name a watched interest's words are, compared as the main server compares words (`#운동` is 운동), or
// undefined for other words.
export function topicOf({ words }: WatchedInterest, names: readonly string[]): string | undefined {
  return names.find((name) => normalised(name) === normalised(words));
}

// A chosen topic of 관심 주제: a watched interest whose words are a topic's name.
export function isChosenTopic(interest: WatchedInterest, names: readonly string[]): boolean {
  return topicOf(interest, names) !== undefined;
}

// The topics chosen, by name, with the interest that holds each.
export function chosenTopics(interests: readonly WatchedInterest[], names: readonly string[]): Map<string, string> {
  const chosen = new Map<string, string>();
  for (const interest of interests) {
    const name = topicOf(interest, names);
    if (name !== undefined) {
      chosen.set(name, interest.id);
    }
  }
  return chosen;
}

// The profile keeps its hashtags without the '#', which they are shown with.
export function hashtagChips(hashtags: readonly string[]): string[] {
  return hashtags.map((hashtag) => `#${hashtag}`);
}
