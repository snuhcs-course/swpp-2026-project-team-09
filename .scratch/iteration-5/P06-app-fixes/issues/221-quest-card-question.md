# 221: A question from the card of a Quest the User holds is not answered as a 파티 search

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for review, a server Release and an app update)

Native files: none. Releases: a main-server Release (a prompt rule) and an app OTA update.

## What happens now

The user's phone on 2026-12-04 23:20 (demo backlog row 12, phone check 20, `phone-shots-2026-12-04/01.jpg` and `02.jpg`): the user put 천원의 식사 이용하기 into 퀘스트 from the 새내기 가이드 ("퀘스트에 넣었어요"), opened that Quest's card on the map and asked "언제 갈 수 있어?". The answer was "맞는 파티가 없어요", and the conversation's chip showed the 파티 square.

A card on the map attaches as the chat's context by its kind (`card-context.ts`). Every card of a Quest, a recruiting 파티 the User does not hold, a 파티 they hold, and a Quest held alone such as one from 퀘스트에 넣기, attached as `party`, so the question went as "「천원의 식사 이용하기」(파티)에 대해: …". The server's card rule sends a 파티's question to `searchRecruitingQuests`, and the recruiting search leaves out every Quest the User holds (`holders: { none: { userId } }`), so it found nothing.

The server already reads a 새내기 가이드 item's question, "(가이드)" with `[Card: guide key]`, through `getTutorial` and the User's day (P05 ticket 119), but no card of the app sent it.

## What changes

| Card asked from                                     | Was sent as | Now sent as                                  |
| --------------------------------------------------- | ----------- | -------------------------------------------- |
| A recruiting 파티 the User has not joined           | (파티)      | (파티)                                       |
| A 파티 the User holds, open or closed               | (파티)      | (퀘스트)                                     |
| A Quest held alone or with others, no 파티          | (파티)      | (퀘스트)                                     |
| A Quest made from a 새내기 가이드 item              | (파티)      | (가이드) with `card: { kind: 'guide', key }` |
| A recruiting 파티 joined from its card (참여했어요) | (파티)      | (퀘스트)                                     |

- App: `contextOfCard` tells a recruiting 파티 (its card offers 참여하기, not yet joined) from a Quest the User holds, and a Quest held without a 파티 whose title is a 새내기 가이드 item's from the rest. The main screen gives it the guide's items. The chip's square has a 퀘스트 look (the Quests' amber, a flag) and a 가이드 look (the guide's rose and compass).
- Server: the card rule reads 퀘스트 as a Quest the User holds, which the recruiting search never finds: `findDay` for its day, else `getMyDay`; and 가이드 also for a Quest made from a 새내기 가이드 item, with the User's day for when they can go.
- No new request field: the guide's `card` was accepted since P05 ticket 119, so an app with this change works against today's server, and the 퀘스트 word reaches an older server as a word it has no rule for.

Checked for the same kind of fault (a card whose kind word sends the question to a tool that cannot find it): 공부공간, 식당, 행사, 정류장 and 건물 cards go to tools that read every such thing; only the Quest cards went to a search that leaves out what they show.

## Acceptance

- [x] A recruiting 파티 attaches as 파티; a held 파티, a Quest held alone and one made from the guide do not (`card-context.unit`, failing before).
- [x] The card rule names 퀘스트 and the guide-made Quest (`card-context-quest.unit`, failing before).
- [x] The map's own Quest "저녁 약속" now goes as 퀘스트 (`answer-frame-giving-way.integration`, updated and passing).
- [ ] Not measured (needs the model): with the server Release, "「천원의 식사 이용하기」(가이드)에 대해: 오늘 언제 갈 수 있어?" calls `getTutorial` with `thousand-won-meals` and `findDay` or `getMyDay`, and names a time that fits the User's day; and "「저녁 약속」(퀘스트)에 대해: 일정 알려줘" calls `findDay`, never `searchRecruitingQuests`. Two eval cases of this shape would measure it.
- [ ] On the phone: phone check 20 again.

## Comments

### Agent usage (2026-12-05)

- Agent time: about 30 minutes in one session that fixed demo backlog rows 9, 8 and 12 together (an estimate; the shared reading and setup are split by share of the work).
- Tokens (estimated from the session's whole run, split the same way; no subagents): input about 14 M, of which cache reads about 13.7 M and cache writes about 160 k; output about 25 k.
- P06-220 (#1038) took about 25 minutes and, estimated the same way, input about 11 M (cache reads about 10.8 M, cache writes about 130 k) and output about 20 k; it is recorded here because #1038 was approved before the record was written.
