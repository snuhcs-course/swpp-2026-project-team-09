# 110: Every campus map goes out until the whole campus is in view

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for review)
Blocked by: None.

Native files: none. Releases: an app OTA update only.

## What happens now

The user on 2026-11-30: "지도를 조금 더 축소할 수 있었으면 좋겠다는 생각이 들어. 내 메인 UI에서 서울대 전체가 한 화면에 여유롭게 보일 수 있는데까지 되면 좋을 것 같아." At the furthest zoom the campus does not fit: its north is cut.

Two limits held it: the camera's rules went no further out than the zoom at which the view fits _inside_ the on-campus rectangle (`lowestZoom`, about 15.0 on a 411-point phone), and a pinch out stopped at Kakao's level 15 (`NATIVE_MIN_LEVEL`, about 15.2–15.5).

## What changes

| Place                             | Was                                     | Now                                                                       |
| --------------------------------- | --------------------------------------- | ------------------------------------------------------------------------- |
| Every campus map's furthest zoom  | the view inside the campus (about 15.0) | `WHOLE_CAMPUS_ZOOM` 14.3: the whole campus with room                      |
| A pinch out on a native map       | stops at Kakao's level 15               | stops at level 13 (`WHOLE_CAMPUS_LEVEL`); the rules hold the view at 14.3 |
| The area the camera may move over | half a campus past each edge            | unchanged                                                                 |
| The marks' detail                 | counted from the fit zoom               | unchanged: further out than it, the overview (dots, merged pins)          |
| A 새내기 가이드 quest's guide     | the answer's limits (level 14, 14.765)  | the same limits as every campus map                                       |
| Closing an answer                 | glided back in to the fit zoom          | stays where it rests: an answer goes no further out than 14.765           |

Only JS: the native module takes any whole level through its `minLevel` prop. The everyday map, 장소 선택, 개인 영역 and the map check share `CAMPUS_CAMERA`.

## Acceptance

- [x] At its furthest zoom a 360-point view holds the whole campus with 16 points of room, and Kakao's level stops under that zoom (`whole-campus-zoom.unit`, failing before).
- [ ] Checked on the phone: the whole campus in one screen; the marks at that zoom.

## Comments

The user, after his phone check of 725d55e: "연주대는 포기하자 … 어차피 서울대 밖이긴 했으니까." 연주대 left out of the PR; the zoom and level are unchanged, so his picture stands.
