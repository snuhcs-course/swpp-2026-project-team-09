# Set C's lab, development part (60 posts), today's publish policy

Product head 14ab64cf0 (claude/collection-rules-3d8089, merged at 911c64bee); gold `c.gold.yaml` at dd5625415 (after the audit). Spent in the last run: USD 0.187. Cost is for the 60 posts (the Judgement is asked where the rules miss); time is the median per call.

| Variant | Model | ③ Found (SNU · extra) | ③ Wrong | ① Precision | ① Recall | ② Start · end · place · title right | ② Found | Cost | Time | Failed calls |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A-k1 | haiku-5.5 | 37/50 (21/27 · 16/23) | 14 | 46/49 | 46/47 | 69/80 · 65/80 · 78/80 · 53/80 | 80/87 | $0.031 | 4.6 s | 0 |
| A-k2 | haiku-5.5 | 37/50 (21/27 · 16/23) | 14 | 47/50 | 47/47 | 66/77 · 61/77 · 75/77 · 51/77 | 77/87 | $0.031 | 4.9 s | 0 |
| A-k3 | haiku-5.5 | 40/50 (24/27 · 16/23) | 14 | 46/49 | 46/47 | 71/77 · 61/77 · 75/77 · 57/77 | 77/87 | $0.030 | 4.1 s | 0 |
| A-today-r2 | haiku-5.5 | 40/50 (24/27 · 16/23) | 14 | 47/50 | 47/47 | 71/78 · 66/78 · 76/78 · 52/78 | 78/87 | $0.032 | 4.4 s | 0 |
| A-today-r3 | haiku-5.5 | 41/50 (24/27 · 17/23) | 14 | 46/49 | 46/47 | 71/77 · 67/77 · 75/77 · 54/77 | 77/87 | $0.031 | 4.3 s | 0 |
| A-today | haiku-5.5 | 39/50 (22/27 · 17/23) | 14 | 46/49 | 46/47 | 67/73 · 57/73 · 71/73 · 58/73 | 73/87 | $0.030 | 4.1 s | 0 |
| B1-criterion-r2 | haiku-5.5 | 40/50 (24/27 · 16/23) | 12 | 46/48 | 46/47 | 70/81 · 65/81 · 75/81 · 43/81 | 81/87 | $0.030 | 4.0 s | 0 |
| B1-criterion | haiku-5.5 | 40/50 (24/27 · 16/23) | 12 | 45/47 | 45/47 | 66/72 · 62/72 · 70/72 · 49/72 | 72/87 | $0.032 | 4.0 s | 0 |
| B1-k1 | haiku-5.5 | 40/50 (24/27 · 16/23) | 12 | 45/47 | 45/47 | 59/76 · 50/76 · 74/76 · 47/76 | 76/87 | $0.032 | 3.8 s | 0 |
| B1-k2 | haiku-5.5 | 40/50 (24/27 · 16/23) | 12 | 45/47 | 45/47 | 70/76 · 65/76 · 70/76 · 50/76 | 76/87 | $0.031 | 3.4 s | 0 |
| B1-k3 | haiku-5.5 | 40/50 (24/27 · 16/23) | 12 | 46/48 | 46/47 | 61/73 · 56/73 · 71/73 · 49/73 | 73/87 | $0.032 | 4.1 s | 0 |
| B2-examples+E2-second | haiku-5.5 | 39/50 (23/27 · 16/23) | 12 | 44/46 | 44/47 | 74/75 · 70/75 · 73/75 · 59/75 | 75/87 | $0.070 | 3.6 s | 0 |
| B2-examples-r3 | haiku-5.5 | 38/50 (22/27 · 16/23) | 12 | 45/47 | 45/47 | 70/76 · 66/76 · 74/76 · 55/76 | 76/87 | $0.036 | 3.8 s | 0 |
| B2-examples | haiku-5.5 | 45/50 (24/27 · 21/23) | 12 | 44/46 | 44/47 | 74/75 · 70/75 · 73/75 · 59/75 | 75/87 | $0.035 | 3.6 s | 0 |
| B4-screening | haiku-5.5 | 24/50 (15/27 · 9/23) | 12 | 46/58 | 46/47 | 44/46 · 41/46 · 44/46 · 37/46 | 46/87 | $0.028 | 4.2 s | 0 |
| C1-place-list | haiku-5.5 | 40/50 (24/27 · 16/23) | 12 | 44/46 | 44/47 | 65/71 · 61/71 · 69/71 · 54/71 | 71/87 | $0.044 | 4.7 s | 0 |
| C2-place-tool | haiku-5.5 | 40/50 (24/27 · 16/23) | 12 | 44/46 | 44/47 | 74/75 · 70/75 · 73/75 · 46/75 | 75/87 | $0.043 | 5.3 s | 0 |
| E1-two-calls | haiku-5.5 | 38/50 (22/27 · 16/23) | 12 | 40/42 | 40/47 | 55/61 · 50/61 · 59/61 · 47/61 | 61/87 | $0.036 | 6.2 s | 0 |
| E2-second | haiku-5.5 | 39/50 (23/27 · 16/23) | 12 | 44/46 | 44/47 | 69/75 · 65/75 · 73/75 · 55/75 | 75/87 | $0.035 | 3.5 s | 0 |
| F-haiku-posters | haiku-5.5 | 40/50 (24/27 · 16/23) | 12 | 45/47 | 45/47 | 78/80 · 74/80 · 79/80 · 54/80 | 80/87 | $0.038 | 3.8 s | 1 |
| F-opus | opus-5.5 | 40/50 (24/27 · 16/23) | 12 | 46/48 | 46/47 | 70/81 · 66/81 · 79/81 · 57/81 | 81/87 | $1.081 | 4.8 s | 0 |
| F-sonnet-posters | sonnet-5.5 | 45/50 (24/27 · 21/23) | 12 | 44/46 | 44/47 | 82/83 · 78/83 · 82/83 · 53/83 | 83/87 | $0.592 | 4.2 s | 2 |
| F-sonnet | sonnet-5.5 | 40/50 (24/27 · 16/23) | 12 | 45/47 | 45/47 | 64/76 · 60/76 · 74/76 · 55/76 | 76/87 | $0.564 | 3.7 s | 0 |
| G-rules-hints | haiku-5.5 | 40/50 (24/27 · 16/23) | 12 | 45/47 | 45/47 | 70/76 · 60/76 · 70/76 · 44/76 | 76/87 | $0.031 | 3.8 s | 0 |

## Wrongly published, by variant

- **A-k1** (14): c-157: no event ×8; c-160: no event ×4; c-180: no event ×2
- **A-k2** (14): c-157: no event ×8; c-160: no event ×4; c-180: no event ×2
- **A-k3** (14): c-157: no event ×8; c-160: no event ×4; c-180: no event ×2
- **A-today-r2** (14): c-157: no event ×8; c-160: no event ×4; c-180: no event ×2
- **A-today-r3** (14): c-157: no event ×8; c-160: no event ×4; c-180: no event ×2
- **A-today** (14): c-157: no event ×8; c-160: no event ×4; c-180: no event ×2
- **B1-criterion-r2** (12): c-157: no event ×8; c-160: no event ×4
- **B1-criterion** (12): c-157: no event ×8; c-160: no event ×4
- **B1-k1** (12): c-157: no event ×8; c-160: no event ×4
- **B1-k2** (12): c-157: no event ×8; c-160: no event ×4
- **B1-k3** (12): c-157: no event ×8; c-160: no event ×4
- **B2-examples+E2-second** (12): c-157: no event ×8; c-160: no event ×4
- **B2-examples-r3** (12): c-157: no event ×8; c-160: no event ×4
- **B2-examples** (12): c-157: no event ×8; c-160: no event ×4
- **B4-screening** (12): c-157: no event ×8; c-160: no event ×4
- **C1-place-list** (12): c-157: no event ×8; c-160: no event ×4
- **C2-place-tool** (12): c-157: no event ×8; c-160: no event ×4
- **E1-two-calls** (12): c-157: no event ×8; c-160: no event ×4
- **E2-second** (12): c-157: no event ×8; c-160: no event ×4
- **F-haiku-posters** (12): c-157: no event ×8; c-160: no event ×4
- **F-opus** (12): c-157: no event ×8; c-160: no event ×4
- **F-sonnet-posters** (12): c-157: no event ×8; c-160: no event ×4
- **F-sonnet** (12): c-157: no event ×8; c-160: no event ×4
- **G-rules-hints** (12): c-157: no event ×8; c-160: no event ×4
