# 72: the 새내기 튜토리얼 card keeps its top in place as its category changes

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for review)
Blocked by: None.

Native files: none. Releases: an app OTA update only.

## What happens now

The user on 2026-11-29: the card should be "aligned to the top".

- **The jump.** The card stands at the screen's foot, and its height follows the chosen category's rows: 생활 has 4, 공부·학사 has 1.
- **What moves.** Switching tabs moves the card's top, title, progress and tabs up and down.

## What to build

- A shared design-system part, `TabPanes`: the panes of a card's tabs. Every pane is laid out, the chosen one in place and the others hidden under it (no screen reader, no touches), so the panes keep the tallest one's height.
- The tutorial list puts each category's rows in a `TabPanes`.
- The card is then as high as with its tallest category, capped by the screen as before, its rows scrolling inside past the cap. The rows start right under the tabs, and a short category's room stands between its rows and 튜토리얼 그만하기, which stays at the card's foot.

## Checked: other cards with tabs

| Card                                                               | Was                                                   | Now        |
| ------------------------------------------------------------------ | ----------------------------------------------------- | ---------- |
| 새내기 튜토리얼 list (category chips)                              | height follows the category; the top moves            | `TabPanes` |
| Tutorial guide's 단계 tabs (`guide-panel`)                         | steps of one quest, not a list per tab                | unchanged  |
| A restaurant's menu, 아침·점심·저녁 (`meal-menu`)                  | in the answer card, which holds its height while open | unchanged  |
| Full screens with tabs (퀘스트 목록, 파티, 행사, 메뉴, 친구 panel) | the screen's height, not the content's                | unchanged  |

## Acceptance

- [ ] `TabPanes` keeps the tallest pane's height whichever is shown, the others hidden (unit test, failing before).
- [ ] The tutorial list's rows keep 생활's height on 공부·학사 (integration test, failing before).
- [ ] On the phone: switching 생활 ↔ 공부·학사 moves nothing above the rows.

## Comments
