# 159: The shuttle's notice only on a switch-on by hand, and 운행 종료 on its tile

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for the phone)

Native files: none. Migrations: none. Releases: an app OTA update only.

## What was wrong

"지금은 셔틀버스가 운행하지 않아요 · 평일 08:00–21:00" was said whenever the shuttle layer showed its route outside the service
hours: at every app start with the layer left on, at every switch-on, after a failed fetch recovered, and when the hours
ended while it was on. The user found it annoying. The owner approved the rule on 2026-12-01 (part 6 of the notices
proposal).

## What changes

| When | Was | Now |
| --- | --- | --- |
| The User turns the layer on by hand outside the hours (its tile, or a chat's map button) | the notice | the notice, once |
| The app starts with the layer left on, outside the hours | the notice | nothing |
| The hours end while the layer is on | the notice | nothing; the tile reads 운행 종료 |
| A failed fetch of the route recovers outside the hours | the notice | nothing |
| The layer is turned on in the hours | nothing | nothing |
| The 셔틀버스 tile while the shuttle is not in service | ON or OFF | 운행 종료, by the phone's clock checked every 5 s, whether the layer is on or off, with no request |

The tile's look while the shuttle is not running: the off tile's grey ground; with the layer on, its icon and words in the
shuttle's own colour (no new colour), and with the layer off, the off tile's muted ink.

## Acceptance

- [x] `shuttle-layer.integration`: app start outside the hours with the layer kept on → no notice; a hand switch-on →
      the notice once; the hours end while on → no notice and the tile's word changes; a switch-on in the hours →
      nothing; the tile reads 운행 종료 with the layer off by the clock alone (failing before).
- [x] README § the shuttle layer follows the rule.
- [ ] On the phone: the switch-on at night, and the tile at 21:00.
