# 119: A question from a guide item's card reaches the Assistant with the item and all its guide shows

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none. The app's part (sending `card`) is ticket 120; the guide's card is P06's guide-map work.

Native files: none. Releases: the main server first, then the app.

## What happens now

The user, 2026-12-01: an open card is the chat's context, and the Assistant's answers are always short. A question asked from the 새내기 가이드's card comes as "「천원의 식사 이용하기」(가이드)에 대해: 주말에도 해?". Nothing on the server reads that form for any kind; getTutorial takes an exact key only and has no title lookup; its description names 5 of the 12 items; it drops the guide's kinds and steps, the hours (`visit`), the category and the places' names, so what the guide's screen shows never reaches the model; no rule ties the live tools to the items; items that share words are not told apart.

## What changes

- The request context takes an optional `card: { kind: 'guide', key }`; the model reads `[Card: guide <key>]` after the User's message. An app without it sends none and nothing changes.
- One rule for the "「name」(kind)에 대해:" form of every kind (`CARD_CONTEXT_RULE`), next to the rule on length.
- getTutorial takes `title` (exact, then a normalised part); a miss lists every item by key, title and category, several fits list those. One item comes whole: category, visit hours, places with their names, and the guide's kinds and steps (title, lines, rows, chips, place by name, sites). Without an item it gives the short list. The description names no fixed subset.
- TUTORIAL_RULES: the key from the line, the items that share words, one or two short sentences, the live tools for what changes by the day, "확인되지 않아요" with the link.

## Acceptance

- [x] `assistant-guide-card.unit`, `assistant-tutorial-opens-guide.unit`, `assistant-tutorial.integration`.
- [ ] Not checked with a model: unit tests of the tool's output and of the built prompt only.

## Comments

### Agent usage (2026-12-01)

- Agent time: about 1 h 10 min (an estimate), one session for tickets 119 and 120 together, from about 03:50 to 05:00, much of it waiting on test runs under load. No subagents.
- Tokens: the app does not report the input/output split or the cache reads and writes for this session. At the end the context held about 292,000 tokens, over roughly 100 turns. Estimate: about 15M input in total, nearly all of it cache reads, about 0.3M cache writes, and about 60,000 output. Split evenly between tickets 119 and 120.
