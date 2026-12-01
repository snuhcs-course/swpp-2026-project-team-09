# 155: A Friend card's mention the User left as it was gives way to the next card and goes with the keyboard

Status: ready-for-human
Blocked by: nothing (137, PR 928, merged).

Native files: none. Migrations: none. Releases: an app OTA update only.

## What was wrong

Found in the review of PR 928. Open 김민준's card and tap the input: it holds "@김민준 ". Put the keyboard down without writing anything, and the field keeps that mention. Open 서지우's card and tap the input: the field still names 김민준, because the focus puts a mention in only while the field is empty.

## What changes

- The mention the focus puts in belongs to its card for as long as the User leaves it as it was (`untouched` in `features/assistant/mentions.ts`).
- While it is untouched, the next Friend card's focus replaces it with that Friend's mention (`mentionAtFocus` takes the mention it put in last).
- While it is untouched, the keyboard going down or the field letting go empties the field (`dropUntouched` in `use-mentions.ts`, called from the AI input).
- Anything the User typed, even beside the mention, makes it the User's, and it stays as it does now.
- Once the field differs from the mention the focus put in (an edit, a send, a pick by "@"), that mention is forgotten, so a later pick of the same Friend by "@" is the User's (found by TaeHyun79 on PR 940).

## Acceptance

- [x] TaeHyun79's steps: 김민준's card → focus → "@김민준 "; keyboard down → the field is empty; 박지호's card → focus → only "@박지호 " (`stale-card-mention`, failing before).
- [x] The field letting go empties an untouched mention (`stale-card-mention`, failing before).
- [x] Words typed after the mention stay through the keyboard going down and the next card (`stale-card-mention`).
- [x] A pick by "@" of the same Friend, after the card's mention was taken away, stays when the keyboard goes down (`stale-card-mention`, failing before).
- [x] The rule on its own: untouched or not, replaced, kept once typed beside (`mentions.unit`, failing before).

## Comments

### Agent usage (2026-12-01)

- Agent time: about 40 minutes in one session (estimate).
- Tokens: no exact count is available to this session. Roughly 1–2 million input tokens, mostly cache reads, plus about 30k output tokens, with no subagents (estimate).
