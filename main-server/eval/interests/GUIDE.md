# How an item is labelled against the interests

Each item is an event of set C or a written 파티 post. Each interest is one of the 22 list topics in `src/interests/list.ts` (written first in `topics.yaml`, which moved there unchanged)
or one of the 20 free words in `words.yaml`. Every item gets a verdict for all 42 interests.

## The question

A student has named this interest in the app, as a list topic or as the word itself. Would they be glad to be told
about this item: marked on their map, or sent a notification?

- **fits**: yes. The item is mainly about the interest, or a large, plain part of it is (a session, the activity
  itself, or what people go there for). A student with the interest would plausibly want to go or join.
- **does not fit**: no. The interest is not what the item is about. It only names the interest in passing, or the
  interest is only its venue, organiser, audience or a free extra. Examples: 밥·맛집 for a seminar with free
  sandwiches; 외국어·교류 for a talk held in English; 의료·생명 for a talk at the medical school about law.
- **unclear**: reasonable students would disagree. Use it sparingly, for a real split, not for doubt about the text.

Judge the item as its text says, not as a better post would. Read the free words in their plain everyday sense:
축구 is football, not every sport; 헬스 is working out at a gym; 영화 is watching or making films; 노래방 is karaoke.
A word fits only what is about the word itself, so 축구 does not fit badminton, even though both fit 운동.

## How to write it

Only `fits` and `unclear` are written. Every interest not listed under either does not fit. Each entry quotes the
words of the item that decide it, copied exactly (a short phrase, at most about 15 words). An `unclear` entry adds
after the quote `|` and one short English sentence on why it is split.

```yaml
- id: c-024
  fits:
    사회·정치: 「우리가 몰랐던 북한」
    북한: 「우리가 몰랐던 북한」
  unclear: {}
```

Write the 42 names exactly as `src/interests/list.ts` and `words.yaml` spell them.
