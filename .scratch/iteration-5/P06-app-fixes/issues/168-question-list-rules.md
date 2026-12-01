# 168: The list of questions' rules of 2026-12-01

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; pictures from the emulator or the phone)

Native files: none. Releases: an app OTA update only.

## What happens now

The owner's pictures of 2026-12-01 (308–311) show the caption's list of questions under the title "이전 질문":

- The current conversation's trash stands outside the tinted row, at the right of its shade.
- A kept conversation's row shows its first question, with the last turn's time and outcome under it.
- A trash erases at once, and nothing brings the conversation back.
- "모두 지우기" asks in a dialog first.
- Once the current conversation is erased while others are kept, the map shows "지난 대화 N ▾". It opens a second copy of the list over the map, on a scrim.
- While an old turn is on screen, nothing says so. A message sent there is added at the conversation's end, and the request carries the later turns too.

## What changes

These are the rules he decided on 2026-12-01, from the proposal in `notes-ko/handoff/question-list/` (the section "모두 정해졌습니다" and its eight rules).

| What                                                                   | Was                                                                                                        | Now                                                                                                                                                                                                                                                                                                                                                                               |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The list's title                                                       | "이전 질문"                                                                                                | none; the groups "지금 대화" and "이전 대화" stay                                                                                                                                                                                                                                                                                                                                 |
| The current conversation's trash                                       | beside the latest question's row, outside its shade                                                        | always on the top row, the latest question, inside the row. While the latest answer is on screen that row is tinted, so the trash is inside the shade. While an old turn is on screen, the tint moves to that row, which has nothing at its right, and the trash stays on the top row. It always erases the whole conversation                                                    |
| A kept conversation's trash                                            | beside its row                                                                                             | inside its row, on the same vertical line as the current one's trash and the other rows' chevrons                                                                                                                                                                                                                                                                                 |
| A kept conversation's row                                              | its first question; under it "질문 N개 · …" (just the outcome for one question), with the last turn's time | its last question; under it "질문 N개 · <that turn's outcome>", for one question too, with that turn's time                                                                                                                                                                                                                                                                       |
| After a trash (current or kept)                                        | erased, nothing said                                                                                       | erased, and the notice "대화를 지웠어요" offers "되돌리기" for its 3 s (the shared notice part's action, P06 ticket 156). 되돌리기 brings the conversation back as it was: its bubbles, so its scene, and its place in the list. The current one is current and on screen again, and any conversation started meanwhile is kept. A question that was on its way is not sent again |
| "모두 지우기"                                                          | a dialog first                                                                                             | erases at once; the notice "이전 대화를 모두 지웠어요" offers the same "되돌리기"                                                                                                                                                                                                                                                                                                 |
| An old turn on screen                                                  | nothing says so; the input says "이어서 말하기" or the reply's example                                     | one line over the answer, "N개 중 k번째 질문의 답" ("첫" for the first), with "최신으로 ›", which puts the latest turn back. The input says "여기서 이어 말하기"                                                                                                                                                                                                                  |
| A message sent while an old turn is on screen                          | added at the conversation's end; the request carries every turn                                            | goes on from that turn. The current conversation becomes the turns up to that one plus the message, and the request carries only those. The conversation as it was, with its later turns, is kept under "이전 대화" with no mark. From the latest turn nothing changes. A card's button on an old answer is no message, so the conversation stays whole                           |
| What was made from a conversation (a Quest in the schedule, a booking) | stays                                                                                                      | stays, whatever happens to the conversation: a branch or an erase undoes nothing. The Assistant already knows the User's schedule                                                                                                                                                                                                                                                 |
| The map's chip                                                         | "이어서 · …" of the current conversation, or else "지난 대화 N ▾" opening the list over the map            | always the most recent conversation: "이어서 · <last question> ›" of the current one or, when there is none, of the kept one left last. A press takes it up again. With no conversation at all there is no chip                                                                                                                                                                   |
| The list over the map                                                  | `past-chats.tsx`'s card and scrim                                                                          | removed. The list lives only in the answer's card, so its card form (`flat` false, its own "＋ 새 대화") is gone too                                                                                                                                                                                                                                                              |
| The bar's middle count                                                 | 1 for the current conversation                                                                             | the same; a kept one the chip offers counts nothing                                                                                                                                                                                                                                                                                                                               |
| A kept conversation's id                                               | its first bubble's                                                                                         | a number given when it is kept, since a branch and the conversation it came from share their first bubbles                                                                                                                                                                                                                                                                        |

Unchanged on purpose:

- Every conversation is kept when left, a greeting-only one too.
- Conversations are kept while the app runs, with no limit.

## Acceptance

- [ ] `answer-question-list-rules.integration` covers 9 cases for the trash, the kept row, the undo, and the chip.
  - Seven failed before the change.
  - Two already held and stay as guards: ＋ 새 대화 only closes the answer, so the chip was already "이어서 · …"; with no conversation left there is no chip (P06 ticket 157).
- [ ] `answer-question-list-branch.integration` covers 6 cases: the trash on the top row while an old turn is on screen, the line over an old turn and its placeholder, a message from an old turn and one from the latest, no title, and 모두 지우기 with its 되돌리기.
  - Five failed before the change.
  - The message from the latest turn already held and stays as a guard.
- [ ] Updated the tests that pinned the old rules: `answer-clear-earlier` (labels, no dialog), `answer-question-list` (labels, no title), and `answer-remove-current` (the chip).
- [ ] Pictures:
  - the list with the trash in the shade;
  - a kept row's title;
  - the undo notice;
  - the map's chip after a delete;
  - the line over an old turn.

## Comments

### Agent usage (2026-12-01)

- Agent time: about 2 h 30 min, one session (open-jump), an estimate. Most of it was integration tests running slowly while several sessions shared the Mac.
- Tokens: not readable from this session's tools. The session also covers tickets 134, 152 and 157, so they can't be split per ticket.

PR: #968.
