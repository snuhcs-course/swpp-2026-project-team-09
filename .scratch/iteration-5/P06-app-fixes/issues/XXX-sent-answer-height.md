# XXX: The answer sheet is as tall as what it shows right after a question

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for review)
Blocked by: None.

Native files: none. Releases: an app OTA update only.

## What happens now

The user's phone on 2026-11-30: "AI 채팅도 질의한 직후에 비슷한 증상이 나타나. 순간적으로 시트 높이가 높았다가 낮아져". Right after a question is sent, the answer's sheet stands at the height of the answer before, then drops to the reply's.

The sheet's content kept its last height while a reply was on its way (`useHeldHeight`, `hold={waiting}`), so that the waiting dots stood where the reply would. The sheet's height follows the content's, so it showed the old answer's height around the dots, and dropped when the reply was laid out. #866 (the map card's frame) did not cause it and does not touch it.

## What changes

| Place                                    | Was                                           | Now                                              |
| ---------------------------------------- | --------------------------------------------- | ------------------------------------------------ |
| The answer sheet while a reply is coming | the old answer's height around the dots       | as tall as the question and the dots             |
| Its scroll when a question is sent       | back to the top                               | unchanged                                        |
| The invitation's and a made 파티's sheets | never held a height (same `OpenCard`, no hold) | unchanged                                        |

Left as they are, each a decided hold of a content still under the one shown: a menu opened over the meal list pads the list's height so that closing it comes back to the pressed row (P04 ticket 87); 파티 만들기's page keeps its tallest height so rows that leave do not pull the page (P06 ticket 66).

## Acceptance

- [x] While a reply is on its way, the content keeps no height of the answer before and goes back to its top (`answer-sent-height.unit`, failing before: it held 640).

## Comments
