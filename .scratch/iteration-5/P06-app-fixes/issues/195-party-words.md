# 195: 만들기 goes only with 퀘스트, 모집 only with 파티

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built on `5.0/P06-195-party-words`, on top of `5.0/P06-190-quest-done`; waits for the user's phone check, no PR yet)
Blocked by: 190 (the branch it is built on), which waits for 180 and 187.

Native files: none. Releases: an app OTA update, and the main server for two texts the model reads (below). The app's
words do not wait for the server.

## What happens now

On 2026-12-02 the user set one rule for the words of making (the words page, artifact 1nz6H4q2RMMo7ypsMBuxEU, group
1): "만드는건 퀘스트이고 파티는 같이 할 사람 '모집'이지 만드는게 아니잖아", and then "어 통일해서". A Quest the
User takes alone is made: "퀘스트 만들기". Whenever others are in it, 공개 or 비공개 with Friends invited, it is a 파티
recruited: "파티 모집하기". The nouns and states "모집 중" and "모집글" stay, and so does "파티 찾기/모집", which
names both acts with 파티.

Not in this ticket, still the user's to choose: the words that open the scene and the room (지도에서 보기, 퀘스트
보기, 관리), and the legal text's "파티 만들기, 파티 참여" (`legal-documents.ts:80`).

| Where | Was | Now |
| --- | --- | --- |
| The form's button, 비공개 with Friends invited or for more than one | 파티 만들기 | 파티 모집하기 |
| The form's button, 공개 | 파티 모집하기 | 파티 모집하기 |
| The form's button, a Quest taken alone | 퀘스트 만들기 | 퀘스트 만들기 |
| A Friend's card on the map, and their profile | 파티 만들기 | 파티 모집하기 |
| The Friend panel's calendar button, to a screen reader | {name}님과 파티 만들기 | {name}님과 파티 모집하기 |
| The 모집 중인 파티 sheet's button | + 파티 모집 | + 파티 모집하기 |
| The 행사 sheet's button when no 파티 goes | 파티 찾기/모집 | 파티 찾기/모집 |
| The answer's row under a 파티 or 행사 list, and the words it sends | 새로 모집 | 파티 모집하기 |
| The same with no Plan, and the words it sends | 새로 모집, "{activity} 새로 모집" | 파티 모집하기, "{activity} 파티 모집하기" |
| A new 파티's answer, its main button | 만들고 모집하기 | 파티 모집하기 |
| A Plan with a Friend, its main button | 만들고 초대 보내기 | 파티 모집하기 |
| A Proposal's button, on the map and on its card | 만들고 초대 보내기 / 만들기, 만드는 중, 만들었어요 | 파티 모집하기, 모집하는 중, 모집했어요; 퀘스트 만들기, 만드는 중, 만들었어요 for one taken alone (비공개, for one, nobody invited) |
| A Restaurant card's button | 파티 만들기 | 파티 모집하기 |
| The toast once the form made one with others | 파티를 만들었어요 (비공개), 파티를 올렸어요 (공개) | 파티를 모집했어요 |
| The 파티 tab's pencil, to a screen reader | 파티 만들기 | 퀘스트 만들기 (the form it opens is headed so) |
| The model's instructions: what the app offers when no 파티 fits, and the words that ask for a new one | 새로 모집 | 파티 모집하기 (새로 모집 stays among the examples) |
| The model's description of a Restaurant card | … and 파티 만들기 | … and 파티 모집하기 |

The words come from the app, except the last two rows, which are the main server's text for the model. They change
no word on screen by themselves: the model may name the button in its sentence, which then says the new word only
after a main server Release.

The sending words "보내는 중이에요" and "올리는 중이에요" of the answers' buttons stay: they say the request is on its
way, not what is made.

## Tests

- Failing first: the 65 test files that named the old words were changed to the new ones and failed against the old
  code (four of them run: 12 failed); `assistant-frame-tools.unit` gained "파티 모집하기" as a route to planNewQuest,
  the none rule's "the app offers 파티 모집하기", and a check of the Restaurant card's description (3 failed).
- The sweep: every test and mock was searched for 파티 만들기, 파티 모집 (alone), 새로 모집, 만들고 모집하기, 만들고
  초대 보내기, 만들기 (a Proposal's), 만들었어요 (a Proposal's), 파티를 만들었어요 and 파티를 올렸어요. The mock's row
  copies key on the words the app now sends. The recorded real answer's comment and the legal text's test stay.
- Run: the 68 mobile test files touched pass but five tests that fail the same on `5.0/P06-190-quest-done` without
  this change (screen-data's card list, answer-conversation-kept's camera fit, answer-quest-already-set's button row,
  answer-here-alone's failure path, events-recruiting's row padding). main-server: assistant-frame-tools,
  quests-none and three rule units pass; its integration tests were not run. Lint, format and types of `mobile` and
  `main-server` pass.

## Comments

### Agent usage (2026-12-03)

- Agent time: about 1 h 30 min over one session (an estimate), most of it the test runs.
- Tokens: not split out from the session's other work in this conversation; see the session's usage.
