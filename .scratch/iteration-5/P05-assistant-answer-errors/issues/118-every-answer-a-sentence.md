# 118: Every answer starts with a sentence

Parent: [P05 spec](../spec.md)
Status: done

Blocked by: none.

Native files: none. Releases: the app and the main server, each alone: an older server's stand-in is no words to the app, and an older app draws the server's new sentence as the model's.

## What happens now

The decision of 2026-12-01 ("AI 답변의 한 틀" 2). A meal, study, events or 파티 answer draws a sentence over its list: the model's words, else the app's "302동식당을 추천해요.". A meet, a new 파티 or any other single Plan draws only its lines, with the model's words behind a press on them. With no lines, nothing is drawn: the low sheet is the header alone. For a list of events or 파티, the app's line names the building ("학생회관을 추천해요."), not the event. A wordless reply from the main server says the stand-in "아래에서 확인해 보세요." over an events, 파티, new 파티 or meet answer.

## What changes

- Every answer's card draws its sentence first, through one part (`AnswerWords`, `answerWordsOf` in `answer/meal-words.ts`). It is the model's words, else the app's line from the reply's own facts (`recalculatedWords`). It is skipped only:
  - over a restaurant's menu;
  - under a refusal's lines over the Plan;
  - while a later bubble holds the slot;
  - for a study answer's group study room, which says its own.
- The lines open to the words only for an answer with no Plan, whose lines say why in place of the sentence. A sentence one of the lines already says gives way. `SetQuestLine` keeps only how 바꾸기 / 그대로 두기 went, since the card says the words.
- The app's line names a meal's or a study's Plan by its place, an event's, a 파티's or a meet's by its own title, and a new 파티 by its place and title ("체육관에서 배드민턴 파티를 모집할 수 있어요."). It invents nothing.
- The main server's wordless reply over an events, 파티, new 파티 or meet answer with Plans says the same sentence (`wordlessPlanSentence` in `wordless-reply.ts`). The stand-in stays for an answer with none. No prompt changes.

## Acceptance

- [x] Every kind's sentence is the model's words, else the app's line naming its Plan (`answer-words-every-kind.unit`, new; failing before).
- [x] A meet asked from a Friend's card shows the app's line first in the card (`answer-meet.integration`, new case; failing before).
- [x] The main server's wordless reply names the first Plan of an events, 파티, new 파티 or meet answer (`main-server/test/assistant-wordless-plan-sentence.unit`, new; failing before).
- [x] Every test that pinned the old words is changed (listed in the PR).

## Comments
