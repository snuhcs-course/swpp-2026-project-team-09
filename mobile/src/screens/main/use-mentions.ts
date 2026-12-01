/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import { type RefObject, useEffect, useMemo, useRef, useState } from 'react';
import type { TextInputSelectionChangeEvent } from 'react-native';
import type { Mention } from '@/api/mention-types';
import { friendStatusesQuery, friendsQuery } from '@/api/queries';
import {
  editMentions,
  friendsMatching,
  insertMention,
  mentionAtFocus,
  mentionParts,
  mentionQuery,
  mentionsOf,
  type MentionedText,
  type PlacedMention,
  standing,
  untouched,
} from '@/features/assistant/mentions';

// A Friend the "@" list offers: the name, the department that tells two of one name apart, and the face.
export interface MentionFriend {
  userId: string;
  name: string;
  department: string;
  photo: string | null;
}

const NO_FRIENDS: readonly MentionFriend[] = [];

// The User's Friends, only they, in the order GET /friends gives them. None until they are known.
export function useMentionFriends(): readonly MentionFriend[] {
  const { data: friends } = useQuery(friendsQuery);
  const { data: statuses } = useQuery(friendStatusesQuery);
  return useMemo(() => {
    if (friends === undefined) {
      return NO_FRIENDS;
    }
    const photos = new Map((statuses ?? []).map(({ userId, photo }) => [userId, photo]));
    return friends.map(({ id, name, department }) => ({
      userId: id,
      name,
      department,
      photo: photos.get(id) ?? null,
    }));
  }, [friends, statuses]);
}

type Selection = { start: number; end: number } | undefined;

export interface Mentions {
  // The field's words cut into plain parts and mentions, which the field draws in the Friend colour.
  parts: { words: string; mention: boolean }[];
  // Whether a mention stands in the words: only then does the field draw its words as parts.
  shown: boolean;
  // The Friends the "@" being typed matches; empty while the list is closed.
  matches: readonly MentionFriend[];
  // The Friends the words mention, each once, sent with the message.
  mentions: Mention[];
  // The cursor the field is put at after a mention was put in or taken away; undefined otherwise.
  selection: Selection;
  // Whether the field takes words now: only while the User is in it.
  takes: () => boolean;
  onChangeText: (words: string) => void;
  onSelectionChange: (event: TextInputSelectionChangeEvent) => void;
  onFocus: () => void;
  onBlur: () => void;
  choose: (friend: MentionFriend) => void;
  // Puts in the mention of the person of the card open as the field takes the focus, when it takes one (P06 ticket 137).
  mentionOnFocus: (person: string | null) => void;
  // Empties the field when it holds only the mention the focus put in, as the keyboard goes down (P06 ticket 155).
  dropUntouched: () => void;
}

// Whether the User is in the field, as React draws it and at once, so that the first words typed after focusing count
// before the field draws again. Words written into the field while the User is not in it are autofill's, never the
// User's: nobody types or pastes into a field without focusing it, and some autofill services fill fields marked not
// important, as the library login's saved ID was (P04 ticket 94). The field then shows the words it had.
function useInField(): { focused: boolean; inField: RefObject<boolean>; onFocus: () => void; onBlur: () => void } {
  const [focused, setFocused] = useState(false);
  const inField = useRef(false);
  return {
    focused,
    inField,
    onFocus: () => {
      inField.current = true;
      setFocused(true);
    },
    onBlur: () => {
      inField.current = false;
      setFocused(false);
    },
  };
}

// The mention the focus puts in from a person's card, kept as it was put so that, while the User has not edited it, the
// next card's mention replaces it and the keyboard going down takes it away (P06 tickets 137 and 155).
function useAutoMention(
  state: MentionedText,
  friends: readonly MentionFriend[],
  put: (next: MentionedText, at: number, moved: boolean) => void,
): Pick<Mentions, 'mentionOnFocus' | 'dropUntouched'> {
  const auto = useRef<MentionedText | null>(null);
  // Once the field differs from it, by an edit, a pick, or a send, the mention is no longer the card's (P06 ticket 155).
  useEffect(() => {
    if (!untouched(state, auto.current)) {
      auto.current = null;
    }
  });
  return {
    mentionOnFocus: (person) => {
      const inserted = mentionAtFocus(state, person, friends, auto.current);
      if (inserted !== null) {
        auto.current = inserted.state;
        put(inserted.state, inserted.cursor, true);
      }
    },
    dropUntouched: () => {
      if (untouched(state, auto.current)) {
        auto.current = null;
        put({ text: '', placed: [] }, 0, true);
      }
    },
  };
}

// The "@" mention of Friends in the AI input: typing "@" at the start or after a space lists the User's Friends, the
// words after it narrow them by name, and a press puts "@이름 " in as one mention, which one backspace takes away whole.
export function useMentions(
  message: string,
  setMessage: (message: string) => void,
  friends: readonly MentionFriend[],
): Mentions {
  const [placed, setPlaced] = useState<readonly PlacedMention[]>([]);
  const [cursor, setCursor] = useState(message.length);
  const [selection, setSelection] = useState<Selection>();
  const field = useInField();
  const state = { text: message, placed };
  const query = field.focused && friends.length > 0 ? mentionQuery(state, Math.min(cursor, message.length)) : null;
  const put = (next: { text: string; placed: readonly PlacedMention[] }, at: number, moved: boolean): void => {
    setPlaced(next.placed);
    setMessage(next.text);
    setCursor(at);
    setSelection(moved ? { start: at, end: at } : undefined);
  };
  const auto = useAutoMention(state, friends, put);
  return {
    parts: mentionParts(state),
    shown: standing(state).length > 0,
    matches: query === null ? [] : friendsMatching(friends, query.query),
    mentions: mentionsOf(state),
    selection,
    takes: () => field.inField.current,
    onChangeText: (words) => {
      const edited = editMentions(state, words);
      put(edited.state, edited.cursor, edited.whole);
    },
    onSelectionChange: ({ nativeEvent }) => {
      setCursor(nativeEvent.selection.end);
      if (selection !== undefined) {
        setSelection(undefined);
      }
    },
    onFocus: field.onFocus,
    onBlur: () => {
      field.onBlur();
      auto.dropUntouched();
    },
    choose: (friend) => {
      if (query !== null) {
        const inserted = insertMention(state, { start: query.start, cursor }, friend);
        put(inserted.state, inserted.cursor, true);
      }
    },
    ...auto,
  };
}
