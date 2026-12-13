# 186: The app's own question sheets follow the tab in front

Parent: [P06 spec](../spec.md)
Status: ready-for-human

Native files: none. Releases: an app OTA update only.

## What happens now

Since P06-183 (#980) a sheet is glass only when the map is behind it. The app's own question sheets are an exception. The push question ("나설 시각을 휴대폰으로 알려 드릴까요?") and the plan-levels question ("○○에게 평소에 어디까지 보일까요?") are drawn by the app's providers, outside every screen. So they cannot see `MainScreen`'s `SurfaceBehind` and stay opaque, even over the map. The owner asked that they follow what is behind them too.

## What changes

| Place                                          | Was           | Now                                              |
| ---------------------------------------------- | ------------- | ------------------------------------------------ |
| The push question (`push/push-ask-host.tsx`)   | always opaque | glass while the map tab is in front, else opaque |
| The plan-levels question (`app-providers.tsx`) | always opaque | the same                                         |

One rule, `FrontSurface` (`navigation/front-surface.tsx`), reads the route's segments. It gives `SurfaceBehind` the value `map` while the map tab is in front, the same test as the tab tour's, and `screen` otherwise. No sheet picks a surface.

## Acceptance

- [x] On the map the plan-levels question is the glass panel, and on 내 정보 it is opaque white (`plan-levels-question.integration`; the glass case failing before).
- [ ] The owner's phone: the question after an AI plan is glass on the map.

## Comments
