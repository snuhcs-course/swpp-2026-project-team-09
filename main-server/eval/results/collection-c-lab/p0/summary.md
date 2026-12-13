# Set C's lab, development part (60 posts), today's publish policy

Spent in the last run: USD 0.112. Cost is for the 60 posts (the Judgement is asked where the rules miss); time is the median per call.

| Variant | Model | ③ Found (SNU · extra) | ③ Wrong | ① Precision | ① Recall | ② Start · end · place · title right | ② Found | Cost | Time | Failed calls |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A-today | haiku-5.5 | 32/50 (20/27 · 12/23) | 10 | 47/53 | 47/47 | 70/81 · 69/81 · 70/81 · 53/81 | 81/87 | $0.032 | 5.2 s | 0 |
| B1-criterion | haiku-5.5 | 32/50 (20/27 · 12/23) | 8 | 46/47 | 46/47 | 69/75 · 68/75 · 64/75 · 47/75 | 75/87 | $0.030 | 3.8 s | 0 |
| B2-examples | haiku-5.5 | 32/50 (20/27 · 12/23) | 8 | 46/47 | 46/47 | 69/75 · 67/75 · 68/75 · 53/75 | 75/87 | $0.035 | 3.5 s | 0 |
| B3-effort | haiku-5.5 | 31/50 (19/27 · 12/23) | 8 | 46/47 | 46/47 | 58/75 · 57/75 · 64/75 · 41/75 | 75/87 | $0.030 | 4.3 s | 0 |
| C1-place-list | haiku-5.5 | 35/50 (19/27 · 16/23) | 8 | 46/47 | 46/47 | 62/74 · 61/74 · 72/74 · 46/74 | 74/87 | $0.042 | 4.9 s | 0 |
| C2-place-tool | haiku-5.5 | 34/50 (18/27 · 16/23) | 8 | 45/46 | 45/47 | 68/70 · 62/70 · 64/70 · 46/70 | 70/87 | $0.040 | 5.2 s | 1 |
| G-rules-hints | haiku-5.5 | 30/50 (18/27 · 12/23) | 8 | 46/47 | 46/47 | 74/76 · 73/76 · 69/76 · 48/76 | 76/87 | $0.030 | 3.9 s | 0 |

## Wrongly published, by variant

- **A-today** (10): c-157: no event ×8; c-180: no event ×2
- **B1-criterion** (8): c-157: no event ×8
- **B2-examples** (8): c-157: no event ×8
- **B3-effort** (8): c-157: no event ×8
- **C1-place-list** (8): c-157: no event ×8
- **C2-place-tool** (8): c-157: no event ×8
- **G-rules-hints** (8): c-157: no event ×8
