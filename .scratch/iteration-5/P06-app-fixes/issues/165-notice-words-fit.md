# 165: Every notice's words fit two lines at a large font

Parent: [P06 spec](../spec.md)
Status: ready-for-agent (built; waits for review)
Based on: #947 (ticket 156), #950 (ticket 159)

Native files: none. Migrations: none. Releases: an app OTA update only.

## What was wrong

A notice is at most two lines (ticket 156). On the emulator the shuttle's notice, "지금은 셔틀버스가 운행하지 않아요 ·
평일 08:00–21:00", took two full lines on the map at the usual font size, and its words were cut at a larger one.
Measured against Pretendard's widths, 13 notices take three lines at font scale 1.3 in the narrowest place, the map
with no card on a phone 360 wide (158 for the words beside an icon, 184 without one).

## What changes

The words, so that each fits two lines at 1.3 and, where it can, one line at 1.0. `NoticeLine` and the notice's
place are unchanged. Most failures drop "잠시 후 다시 시도해 주세요": the alert icon already says it failed.

| Where | Was | Now |
| --- | --- | --- |
| 셔틀버스 on outside the hours | 지금은 셔틀버스가 운행하지 않아요 · 평일 08:00–21:00 | 지금은 셔틀 운행 시간이 아니에요 |
| A chat's 초대 failed | 초대하지 못했어요. 잠시 후 다시 시도해 주세요 | 초대하지 못했어요. 다시 시도해 주세요 |
| A taken Plan's 다시 고르기 failed | 다시 고르지 못했어요. 잠시 후 다시 시도해 주세요 | 다시 고르지 못했어요. 다시 시도해 주세요 |
| An asked answer failed (a card's ask, interest marks, "여기로") | 답을 가져오지 못했어요. 잠시 후 다시 시도해 주세요 | 답을 가져오지 못했어요 |
| Hiding the guide's pill failed | 지금은 바꿀 수 없어요. 잠시 후 다시 시도해 주세요 | 지금은 바꿀 수 없어요 |
| Consent not saved | 동의를 저장하지 못했어요. 잠시 후 다시 눌러 주세요. | 동의를 저장하지 못했어요 |
| An answer not recalculated | 다시 계산하지 못했어요. 잠시 후 다시 시도해 주세요 | 다시 계산하지 못했어요 |
| A 파티 changed meanwhile | 파티가 그사이 바뀌었어요. 다시 물어봐 주세요 | 파티가 바뀌었어요. 다시 물어봐 주세요 |
| A guide's Quest not added | 퀘스트에 넣지 못했어요. 잠시 후 다시 시도해 주세요 | 퀘스트에 넣지 못했어요 |
| A 비공개 구역 saved | 저장했어요 · 이 안에서는 친구에게 시간표만 보여요 | 저장했어요 · 여기선 시간표만 보여요 |
| Sharing for all at 건물 | 모든 친구에게 지금 있는 건물까지만 보여요 | 모든 친구에게 건물까지만 보여요 |

## Acceptance

- [x] `notice-words-fit.unit`: every notice whose words the code writes out (a string or a constant) takes at most
      two lines at 1.3 in 158 beside an icon or 184 without, measured with Pretendard SemiBold's own advance widths
      (failing before: 13 notices).
- [x] Tests and the README use the new words.
- [ ] Words made by a function (a refusal's, a name's) are not measured.
