# 169: One size for every mark from far away

Status: ready-for-human
Blocked by: 132 (#938, built on its head: the merge rule and its groups).

Native files: none. Migrations: none. Releases: an app OTA update only.

## What was wrong

On the owner's phone (2026-12-01), with the whole campus in view, some 파티 and 퀘스트 marks looked like small circles next to restaurants and pills. The rule was "24 from far away", but five exceptions kept marks at 32 when far: a restaurant, a study building, the shuttle's vehicle, a mark with a Favorite Event's star, and a mark with a received invitation's red dot. 내 일정's light tag used its own sizes, 20 and 26. Only a lone 행사, 파티 or 퀘스트 without a badge was 24.

The owner wants the exceptions gone ("쓸데없는 예외를 다 제거하기 위함"). He chose option 나 on the proposal page "멀리서 본 표시의 크기": far is one step smaller for every mark. He turned down option 가, 32 at every zoom.

## What changes

One rule for every mark, in `lookOf` (`use-things.ts`, `formAt`):

- With the whole campus in view, every mark is the dot form, 24. Closer, it is the pin form, 32.
- This holds whatever its kind and whatever it carries: a count, the star or the red dot.
- A face uses the same two sizes. Its "3/4" was already the 24 token.
- A chosen mark is 32 at every level, as before.
- A shuttle stop is its own look (`stop`, `MapStop`): the 14 square at every level.

| Mark                          | Far, was | Far, now | Near        |
| ----------------------------- | -------- | -------- | ----------- |
| 행사, 파티, 퀘스트            | 24       | 24       | 32          |
| Restaurant, study building    | 32       | 24       | 32          |
| Shuttle vehicle               | 32       | 24       | 32          |
| With the star or the red dot  | 32       | 24       | 32          |
| Merged group (one kind, pill) | 32       | 24       | 32          |
| 내 일정's light tag           | 20       | 24       | 32 (was 26) |
| Shuttle stop                  | 14       | 14       | 14          |

A shuttle stop's square lies under every other marker. A pill or a round that covers it stays whole: the owner on his phone, 2026-12-01, saw the squares drawn over pills.

The shared parts take one `far` flag: `MapPin` (restaurant, study, shuttle and tag), `MapGroupPin` and `MapRestaurant`. `MapDot` and `MapGroupDot` are gone. A count is drawn on the far look too. Restaurants carry the interest marks' red dot and fade as every place does.

### A press on a group goes one level in

On his phone, a press on a merged group went straight to the closest zoom: the fit of its members allowed zoom 19. He asked for one level at a time: "작은은 중간으로 중간은 크게로". Now a press on a group over several places goes one level in, on the group's place. From the whole campus it goes to pins, and from pins to names. From names the group's card opens. The unused `fitGroup` is gone.

## Acceptance

- [x] At the overview level every single mark and every group is the dot form, and closer the pin form (`one-far-size.unit`, failing before for restaurant, study, star, invitation, vehicle, stop and groups).
- [x] Every kind's own part is 24 far and 32 near, with its count, star and red dot kept; 내 일정's tag too (`map-tag.unit`).
- [x] A shuttle stop is the 14 square, chosen with the halo (`map-tag.unit`, `map-person.unit`).
- [x] A stop is drawn under a mark that covers it (`one-far-size.unit`).
- [x] A press on a group goes one level in, and from names opens its card (`group-press-level.unit`).
- [ ] On the phone: the whole campus with every mark at one size.

## Comments
