# 224: A Restaurant is found by what a person calls it

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for review and a server Release)

Native files: none. Releases: a main-server Release; the app does not change.

## What happens now

Found in the beta (2026-12): the Assistant did not find the dormitory's Restaurant for "기숙사 식당", and found it only for "생협기숙사".

The Restaurants are named as the Co-op names them, and the dormitory's is `생협기숙사(919동)`. A Restaurant was matched when its name, without spaces, held the words said. `기숙사식당` is not part of `생협기숙사(919동)`, so `findMenu`, `restaurantHours`, `getMenus` and the missing-Restaurant question answered that no Restaurant has that name. `planMeal` took a Restaurant only by its exact name, so `302동 식당` with a space was refused too.

## What changes

One rule, `restaurantsNamed` (`main-server/src/menus/restaurant-names.ts`), used by every tool that takes a Restaurant's name. A step is tried only when the one before found nothing:

1. the Restaurant whose name the words are, spaces and case aside;
2. those whose name holds the words (as before);
3. those whose name holds the words without `식당` or `학식`, and those students call by them (`관악사`, `긱사`, `긱식`, `기식` for the dormitory's; `학관` for 학생회관식당; `제3식당`, `삼식당`, `농식` for 3식당).

| Said                     | Was         | Now                  |
| ------------------------ | ----------- | -------------------- |
| 기숙사 식당              | none        | 생협기숙사(919동)    |
| 관악사 식당, 긱식        | none        | 생협기숙사(919동)    |
| 919동 식당               | none        | 생협기숙사(919동)    |
| 901동 식당               | none        | 아워홈(901동)        |
| 학관, 학관 식당          | none        | 학생회관식당         |
| 제3식당, 농식            | none        | 3식당                |
| 동원 식당                | none        | 동원관식당           |
| 자하연 식당              | both floors | both floors          |
| 302동 식당 to `planMeal` | refused     | planned at 302동식당 |
| 없는식당                 | none        | none                 |

`planMeal` takes what a person says when the Restaurants so called stand at one Place (`RestaurantPlaces.placeCalled`); a name of Restaurants at two Places is refused as before.

Checked for the same kind of fault: the four places that matched a Restaurant by name (`MenuLookupService.named` for `findMenu`, `restaurantHours` and the missing-Restaurant tool; `getMenus`; `planMeal`'s `restaurant`) now share the rule. Places, Friends and events are matched by their own resolvers and were not changed.

## Acceptance

- [x] Each name a person says for each Restaurant of the seed finds it (`restaurant-names.unit`, against `seed/restaurant-places.json`).
- [x] `getMenus` gives the dormitory's menu for 기숙사 식당 (`assistant.integration`), and `planMeal` plans at 302동식당 for `302동 식당` (`assistant-meal-menu.integration`); both failed before.
- [ ] After the server Release, "기숙사 식당 메뉴 뭐야?" in the app opens the dormitory Restaurant's menu.

## Comments
