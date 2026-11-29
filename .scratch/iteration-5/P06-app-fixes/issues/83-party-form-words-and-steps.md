# 83: 파티 만들기 keeps its words, a step needs only 내용, and a Quest taken alone lands in 내 파티

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for review)
Blocked by: None. The first app part of [82](82-party-form-steps.md); 82's 일정 list in 파티 만들기 follows in its own PR.

Native files: none. Releases: an app OTA update only.

## What happens now

- **The words flip.** At 인원 1 under 비공개 the form's section reads 퀘스트 설정 and its hint 어떤 퀘스트인지 적어 주세요.
- **A step demands a time.** The room's 일정 추가 cannot be saved without a time.
- **A Quest taken alone leaves the 파티 tab.** The user on 2026-11-29: "파티 만들기에서 혼자 비공개인 것을 만들면 퀘스트 앱으로 가네? 여전히 파티에 남아야지 이거는". Made from 파티 만들기 or from a Proposal, it opened the main map's 퀘스트 list, where a 파티 opens 내 파티.

## What changes

| Place                                  | Was                                     | Now                                            |
| -------------------------------------- | --------------------------------------- | ---------------------------------------------- |
| 파티 만들기's section, hint and header | 퀘스트 설정 / 어떤 퀘스트인지 at 인원 1 | always 파티 설정 / 어떤 파티인지 소개해 주세요 |
| The toast after making alone           | 퀘스트를 만들었어요                     | unchanged                                      |
| The room's 일정 추가 / 수정            | 추가 waits for 내용 and a time          | 추가 waits for 내용 alone                      |
| A step without a time or a place       | an empty line                           | 시간 미정 / 장소 미정 in grey                  |
| After making a Quest alone (form)      | the main map's 퀘스트 list              | 파티 tab, 내 파티, as for a 파티               |
| After making a Quest alone (Proposal)  | the main map's 퀘스트 list              | 파티 tab, 내 파티                              |

Swept: every place that sends a Quest's owner somewhere after making, deleting or leaving. Only `showMade` routed by `alone`; it is removed. Leaving or deleting a room goes the same way for both kinds already.

## Acceptance

- [x] The words stay 파티's at 인원 1 (`private-solo-quest`, `solo-quest-edit`, `text-input-focus`; failing before).
- [x] A step is saved with only 내용 and shows 시간 미정 / 장소 미정 (`room-plan-untimed`, new; failing before).
- [x] A Quest taken alone, made from the form, opens `/party?tab=mine` (`private-solo-quest`; failing before), and from a Proposal (`answer-frame-closed-proposal`).

## Comments
