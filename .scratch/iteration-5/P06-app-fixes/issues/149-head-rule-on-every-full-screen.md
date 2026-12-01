# 149: Every full screen's head has the rule under it

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for the phone)

Native files: none. Releases: an app OTA update only.

## What happens now

The user's phone on 2026-11-30: "‹ 파티 모집글" and "‹ 친구 7" have no line under their head, while the same post as a sheet, the 행사 detail sheet and the tabs ("파티") have one. The user wants every full screen with a head to match.

`FullScreenPanel` passed `line={tabHead}` to the shared `AppBar`, so only a tab-like head (메뉴) drew the rule. A grey body (`subtle`) drew its own top border instead. Screens that use `AppBar` directly kept its default rule.

## What changes

`FullScreenPanel` always draws the `AppBar`'s rule: `color.border`, 1 thick, across the bar's whole width, the rule the tabs' heads use. The grey body's own top border goes, so it has one line, not two. No screen passes anything for it, so none can be without it. `AppBar`'s `line={false}` stays for the friend panel only: a glass panel over the map, not a full screen.

| Screen                               | Head drawn by              | Right under the head                | Was                   | Now                                                                  |
| ------------------------------------ | -------------------------- | ----------------------------------- | --------------------- | -------------------------------------------------------------------- |
| 파티 모집글                          | `FullScreenPanel`          | the post                            | no rule               | rule                                                                 |
| 친구                                 | `FullScreenPanel`          | a search field                      | no rule               | rule                                                                 |
| 친구 추가, 친구 초대, 친구 요청      | `FullScreenPanel`          | content                             | no rule               | rule                                                                 |
| 파티 만들기, 파티 수정               | `FullScreenPanel`          | the form                            | no rule               | rule                                                                 |
| 관련 행사 고르기 (in 파티 만들기)    | `FullScreenPanel`          | the event rows                      | no rule               | rule                                                                 |
| 장소 선택 (in 파티 만들기)           | `FullScreenPanel`          | a search field (its own line under) | no rule               | rule                                                                 |
| The room                             | `FullScreenPanel`          | the room's head box                 | no rule               | rule                                                                 |
| 퀘스트 (over the map)                | `FullScreenPanel` glass    | chips                               | no rule               | rule                                                                 |
| 지도 데이터 출처                     | `FullScreenPanel`          | content                             | no rule               | rule                                                                 |
| 프로필 편집, 관심사, 알림, 위치 공유 | `FullScreenPanel` grey     | cards on grey                       | the body's top border | the head's rule, once                                                |
| 시간표, 수업 추가/편집               | `FullScreenPanel` grey     | cards on grey                       | the body's top border | the head's rule, once                                                |
| 메뉴                                 | `FullScreenPanel` tab head | day tiles, then the meal tabs       | rule                  | unchanged; the meal tabs have no underline of their own, so one line |
| 비공개 구역                          | `AppBar`                   | content                             | rule                  | unchanged                                                            |
| The legal documents (`legal-screen`) | `AppBar`                   | the document                        | rule                  | unchanged                                                            |
| 관정도서관 로그인                    | `AppBar`                   | a note, then the library's page     | rule                  | unchanged                                                            |
| The tab screens                      | `TabScreen`'s `AppBar`     | each tab's content                  | rule                  | unchanged                                                            |
| The friend panel over the map        | `AppBar`, `line={false}`   | the Friend, on glass                | no rule               | unchanged: a panel, not a full screen                                |
| A place's map screen                 | its own floating head      | the map                             | no rule               | unchanged: a pill over a full-bleed map                              |

Onboarding and consent have no head with a way back. The bottom buttons' top border is not touched.

## Acceptance

- [x] Every kind of `FullScreenPanel` head (back, close, tab head, glass, a field under it) draws the rule, and a grey body draws no second one (`full-screen-panel.unit`, failing before but for the tab head).
- [x] 파티 모집글 and 친구 draw the rule under their head (`party-post.integration`, `friends-list.integration`, failing before).

## Comments
