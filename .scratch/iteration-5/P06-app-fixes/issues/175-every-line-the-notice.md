# 175: Every notice and hint is the one notice line, and the notice stands at the bottom

Parent: [P06 spec](../spec.md)
Status: ready-for-agent (built; waits for the user's check on the phone)
Based on: #947 (ticket 156)

Native files: none. Migrations: none. Releases: an app OTA update only.

## What was wrong

Seen on the phone on 2026-12-01:

- After the 새내기 가이드 was turned off, "편의기능에서 다시 켤 수 있어요" was not the app's notice. It was a line of the
  map's own (`HintLine`), placed where the guide's pill had stood. The "이어서 · …" chip comes down into that place
  once the pill goes, so the chip covered the line. `HintLine` had no other use.
- "놓으면 지도 화면으로 돌아가요" was a solid ink pill of its own, not the notice's see-through line.
- The library login's cover drew the notice's look with a copy of its style.
- In the list of questions, "이전 대화를 모두 지웠어요 되돌리기" stood in the middle of the sheet over the rows: while
  the answer is framed, the notice stood above the sheet's top, however high the sheet was.

## What changes

The rule: a notice or hint is drawn with `NoticeLine`; a message said once after an action is the app's notice
(`useToast`); the notice stands at the bottom of the screen, over no button.

| Where | Was | Now |
| --- | --- | --- |
| Guide off, by the chip's ✕ or the tile | the map's own `HintLine` for 4 s at the pill's place | the app's notice, 3 s; `HintLine` and the guide's `away` removed |
| "놓으면 지도 화면으로 돌아가요" | solid ink pill | `NoticeLine`, one line, at the same place |
| Library login's cover | a copy of the line's style | `NoticeLine` |
| Notice while the answer is framed | above the sheet's top | 16 above the AI input at the screen's bottom |

Unchanged: on the everyday map the notice stands above the credit line, over what stands at the bottom left and over
an open card, so that it covers no button; tabs and footers as before; the keyboard lifts it. The native pop-ups
(library login, seat picker, room consent, version menu) still cover it.

## Acceptance

- [x] `notice-place.unit`: while the answer is framed the notice stands 16 above the AI input, the same for a sheet
      300 and 600 high (failing before).
- [x] `answer-close-hint-look.unit`: the close hint is the notice line, ink at 62%, one line.
- [x] `tutorial-pill-away.integration`: the line after the pill's ✕ is inside the app's notice (`toast-layer`).
- [x] `library-login-cover.integration` reads the cover's look from the shared line.
