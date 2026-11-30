# 112: While a question is open, the everyday map's marks are not drawn

Status: in-progress
Blocked by: nothing.

Native files: none. Migrations: none. Releases: the app (an OTA update).

## What was wrong

- The user's alpha check on his phone (2026-11-30, pictures 231 and 232): "지도 상에 별표라던가 파티라던가 그런거는 안뜨는게 맞는 것 같아. 저런 것들이 질의 직후 기다리는 화면에서도 남아있더라". While a question waited, and under an answer of words only or a question back, the event stars, the 파티 rounds and the pills stayed on the map. Only an answer that draws a map of its own replaced them.

## What changes

- One rule in `useMapView`: while a question is open (`chat.framed`: from the send, through the wait, until the answer sheet is closed), no everyday layer is drawn (marks, halos, the shuttle and 식당 / 공부공간 layers, the everyday lines), whatever the answer is. An answer's own map draws its own marks as before.
- Friends' faces and the User's own dot stay as the answer screens have them; the everyday flags and the shuttle's vehicles go with the marks. On close, everything comes back.

## Acceptance criteria

- [x] `answer-words-only-map.integration` (new): the 파티 mark is gone while the answer waits and under an answer of words only, the Friend and the User stay, and the mark comes back on close. Fails before.
- [ ] Checked on the phone.

## Comments
