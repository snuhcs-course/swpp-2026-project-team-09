# 187: One footer floor

Parent: [P06 spec](../spec.md)
Status: ready-for-human

Native files: none. Releases: an app OTA update only.

## What happens now

The ground under bottom buttons is drawn three ways. The map's cards (answer, scene, guide, made Quest) let the content pass under the footer and fade it out (`open-card.tsx`). Every `BottomSheet` with buttons cuts its content hard above them, with no line and no fade, so a reader cannot tell more lies below. Every `FullScreenPanel` footer, and the onboarding foot, cuts it under a 1px line on white (or a shadow). Each footer also orders and sizes its buttons its own way.

## The rule (option 가, fade, approved)

One shared part, `FooterFloor` with `FloorButtons` (`design-system/footer-floor.tsx`), under every surface with bottom buttons.

1. Its ground is the surface's own, through `SurfaceBehind`: the glass panel's white over the map, `color.surface` elsewhere. No caller picks a colour.
2. Content scrolls above it and fades out over its top edge (12 high) only while more lies below (`useMoreBelow`). Content that fits, or is scrolled to its end, has no fade and no line. Short sheets with no scroll look as before.
3. No line over it.
4. Sides 16, 12 above the buttons, the safe area and 16 below. The card button rule (P06-173): the other on the left, outlined and as wide as its words; the main on the right, filled navy, filling the rest; a button alone is the main one; a danger one stays outlined red. Button words do not change.

Not in scope: the tab bar; the map cards' low band.

## What changes

| Place                                                                                                       | Was                                                       | Now                                                            |
| ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- | -------------------------------------------------------------- |
| Map cards (answer, scene, guide, made Quest; `open-card.tsx`)                                               | own gradient to the glass white                           | the same fade through `FloorFade`; no visible change           |
| Event detail sheet                                                                                          | content cut above the buttons                             | fades over the floor while more lies below                     |
| 모집글 sheet (찾기)                                                                                         | cut                                                       | fade                                                           |
| 모집 중인 파티 sheet                                                                                        | cut, button at 20 from the sides                          | fade, floor at 16                                              |
| 친구 초대 sheet, 장소 sheet                                                                                 | cut; the count line and the chosen place above the button | fade; those lines stand on the floor above the button          |
| Join, confirm, settings, 시간 고르기, 날짜·시간, push ask, plan levels, off question, end friendship sheets | buttons under the content, no scroll                      | on the floor; no fade (nothing scrolls), as before             |
| `FullScreenPanel` footer (모집글, 방, 파티 만들기/수정, 프로필 편집, 수업 넣기, 시간표)                     | 1px top line on white                                     | no line; the body fades over the floor while more lies below   |
| Onboarding foot                                                                                             | shadow on white                                           | no shadow; the form fades over the floor while more lies below |

### Buttons that change side or fill (rule 4)

| Place                                         | Was                                                         | Now                                                                       |
| --------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------- |
| Event detail, "원문 보기" alone               | outlined, full width                                        | filled navy, full width                                                   |
| Event detail, 파티 만들기's "행사 빼기"       | outlined, on the right                                      | filled navy, on the right                                                 |
| 모집글, the Leader's "파티 없애기 / 수정하기" | two cells of one width                                      | "파티 없애기" outlined red, as wide as its words; "수정하기" fills        |
| 모집글, a waiting request                     | the note and an outlined "신청 취소" side by side           | the note above a filled "신청 취소" across the floor                      |
| Join sheet "취소 / 참여하기"                  | two cells of one width                                      | "취소" as wide as its words, the join fills                               |
| Confirm sheet                                 | two cells of one width; a danger confirm filled red         | "취소" as wide as its words; the confirm fills, a danger one outlined red |
| Push ask                                      | "알림 받기" filled over "나중에" outlined, both full width  | "나중에" on the left, as wide as its words; "알림 받기" fills             |
| Plan levels "넘기기"                          | a text-only (ghost) button                                  | filled navy, full width                                                   |
| Onboarding                                    | "저장하고 시작하기" filled over a grey text-only "로그아웃" | "로그아웃" outlined on the left; "저장하고 시작하기" fills                |
| 수업 넣기 "삭제 / 저장"                       | already the other on the left; now from the shared part     | unchanged in look                                                         |

### Kept apart

- 방's activation bar keeps its buttons and caption as they are, as the approved proposal says ("버튼과 설명 줄은 그대로"); only its line goes. In its "위치 공유 켜고 참여" state the main button stays on the left of "끄기".
- The off question keeps its three answers of one width: the two-button rule has no case for three.

## What it takes over from #900 (P06-116)

#900 is closed in favour of this ticket, which carries its whole change: the room the map's sheets keep over their footer is the side margin 16 (`OPEN_EDGE`), not 12. That is `barRoom={inputTop + OPEN_EDGE}` in `answer-frame.tsx`, and `footer + OPEN_EDGE` in `scene-frame.tsx` (the party scene, the received invitation, and the quest scene). With it come #900's two tests, `answer-raise.integration` and `invitation-card.integration`. Low counts the same 16 (`MAIN_FOOTER` in `card-caps.ts`, from #986's review), so its words show as before and its top edge stands 4 higher. The arithmetic, at the usual font size:

- Low's content is its top padding 12, two lines of 24 and the fade of 12: 72, the same as on Main.
- The footer under it was the meal answer's 132: the input's 12 and 50, a gap of 8, the main button's row of 50, and 12 over them. It is now 136, with 16 over them.
- So low's top edge stands 136 + 72 = 208 over the stage's bottom, where it stood at 204.
- Keeping the edge at 204 would leave 44 for words and fade, so floor(44 / 24) = 1 line. That is the review's must-fix: the second line gone and a band of 32 over the button.
- With the edge 4 higher, low shows two lines with a band of 12, as on Main.

The owner chose this on 2026-12-02: 16 over the footer and two lines at low are both rules, and the edge 4 higher follows from them. The tests that read low's place were updated to the frame's real numbers: `frame-card-sheet.unit`, `answer-raise.integration` and `answer-send-sheet-one-move.integration`. #964's band rule is untouched.

## Acceptance

- [x] More content below fades over the floor; content that fits, or is scrolled to its end, has none; the fade is the glass white over the map and the surface elsewhere (`design-system/footer-floor.unit`, failing before the part existed).
- [x] A full screen's footer has no line, and its body fades over the floor only while more lies below (`design-system/full-screen-panel.unit`, failing before it was wired).
- [x] Two buttons: the other on the left as wide as its words, the main filling the rest; one alone is the filled main; danger stays outlined red (`design-system/footer-floor.unit`).
- [ ] The owner's phone: the event detail and 모집글 sheets fade over their buttons while more lies below and not at the end; 파티 만들기 has no line over its button; the map's answer card looks as before.

## Comments
