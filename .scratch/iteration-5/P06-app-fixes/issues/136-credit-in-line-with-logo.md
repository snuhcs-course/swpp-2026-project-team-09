# 136: The map's credit stands on one line with Kakao's logo

Status: ready-for-human

Native files: none. Migrations: none. Releases: an app OTA update only.

## What happens now

On the phone the map's credit, "© OpenStreetMap · 국토지리정보원" at the bottom left, reads a few pixels higher than Kakao's `kakao` logo at the bottom right, so the two do not read as one line. It is the same in all three states: the everyday map, a card up, and an answer low.

Both are placed from the same `inset` bottom with the same 8: the app puts the credit's text box 8 above it (`mobile/src/map/map.tsx`), and the native view puts the logo's picture 8 above it (`LOGO_MARGIN` in `SnuNowMapView.kt`, `logoMargin` in `SnuNowMapView.swift`). The logo's picture comes from the Kakao SDK and its height and inner padding are not in the repository, so the difference was measured on the phone's pictures (1032×2000 px for a 344 pt wide screen, 3 px per pt). It is the row profile of dark pixels under "OpenStreetMap" and under "kakao":

| Picture       | Credit x-height top / baseline | Logo x-height top / baseline | Baseline | x-height band centre |
| ------------- | ------------------------------ | ---------------------------- | -------- | -------------------- |
| Everyday map  | 1478 / 1494                    | 1490 / 1504                  | 10 px    | 11 px                |
| A card up     | 629 / 646                      | 641 / 656                    | 10 px    | 11 px                |
| An answer low | 1221 / 1238                    | 1233 / 1248                  | 10 px    | 11 px                |

The logo stands 10.5 px, 3.5 pt, lower in every state.

## What changes

The credit's text stands 4.5 above the inset's bottom instead of 8 (`CREDIT_BOTTOM`), 3.5 lower. Nothing else moves: the logo, `mapInset`, and the credit's size, weight and colour stay. `CREDIT_ROOM` stays 22, so the lists over the credit keep their rows; the credit's line now ends 3.5 inside that strip. Every map takes it, as every one draws its credit through `Map` (`mobile/src/map/map.tsx`): the main screen's, the place map, the Private Zone map, the map check screen and the small map in the place sheet of a 파티 post, an invitation and a room (`OpeningMap`), where the inset is 0 and the credit and the logo stand on the same bottom. The credit's button reaches 8 round it at the top and the sides and only 4.5 below, so it never reaches below the inset onto the 이어서 chip, the AI input, a card or the navigation.

## Acceptance

- [x] The credit stands 4.5 above the whole map's bottom and 4.5 above an inset's (`map.unit`, failing before).
- [x] The credit's button takes no press below the inset (`map.unit`, failing before).
- [x] On the main screen the credit stands 4.5 above the row of buttons, a card and the AI input (`main-controls.integration`, failing before).
- [ ] On the phone, the everyday map, a card up and an answer low: the credit's text and the `kakao` logo read as one line.
- [ ] On the phone, the small map in a 파티 post's place sheet: the credit and the logo on one line, and whether the credit is still cut by the map's edge (not found in the code: the box is 220 high with a radius of 16, and the credit's left 8 stays clear of the corner).

## Comments

### Agent usage (2026-12-01)

- Agent time: about 2 h 10 min in one session (00:33–02:44), most of it local jest runs on a heavily loaded Mac; the work itself was about 40 min. An estimate.
- Tokens: an estimate, as the app shows only the context, not the totals. Input about 7.5 M, of which about 7.2 M cache reads and 0.2 M cache writes; output about 30 k. No subagents.
