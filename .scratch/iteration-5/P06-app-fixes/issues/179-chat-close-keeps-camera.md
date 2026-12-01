# 179: Leaving the chat leaves the map where it is

Parent: [P06 spec](../spec.md)
Status: in progress

Blocked by: none.

Native files: none. Releases: an over-the-air update.

## What happens now

Leaving the answer frame by ✕, Android's back button or a card's "닫기" moves the map twice:

- it goes back to the camera the everyday map had when the frame was shown (`use-camera-back.ts`);
- when the answer's camera is further out than the fit zoom, the everyday map glides back in to the fit zoom (`useEverydayLimits`). This glide also follows a received invitation's way and a guide.

The glide was there because the answer could go further out than the everyday map. Since P06 ticket 110 the everyday map goes out to the whole campus (zoom 14.3), further than an answer may (14.765), so no camera an answer leaves is out of the everyday map's reach.

## What changes

| | Was | Now |
| --- | --- | --- |
| ✕, back, "닫기" | back to the camera from before the chat | stays where the answer put it |
| answer further out than the fit zoom | glides in to the fit zoom | stays |
| a way or a guide closed further out | glides in to the fit zoom | stays (a guide still goes back by its own `useGuideCameraBack`) |
| the everyday map's limits | the answer's until the glide ends | the everyday map's at once |

`use-camera-back.ts`, `useEverydayLimits` and `drawsItsOwnMap` are gone; the everyday view takes `EVERYDAY_LIMITS`.

## Acceptance

- [x] `answer-camera-kept` (✕ and back) fails before the change and passes after it.
- [x] `answer-map-level` passes: Kakao's lowest level is 13 again at once after ✕.
- [x] Tests of the removed code are removed: `answer-map-closing.unit`, `guide-map-limits.unit`.
- [ ] Checked on the phone.
