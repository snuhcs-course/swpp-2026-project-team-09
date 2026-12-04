# Naming set C's sittings (brief for one batch)

Each event post in your batch already has its sittings labelled: sessions (one sitting within a day) and periods (one
line standing for many days). You add one field to each row, `name`: the sitting's own name as the post writes it.
Work alone: do not read any other labeller's output (`npass1/`, `npass2/`, `labels/c.*names*.yaml`). No network, no model
API calls, no repository edits.

Input: `SCRATCH/names-in/BATCH.md` lists each post id, its title, and its rows (`n`, times, place). Read each post's text
packet `SCRATCH/packets/<id>.txt` (and, if the packet lists none and the post has posters, you may look at
`REPO/main-server/eval/collection/posters/<post>-<k>.*`, where `<post>` is the packet's `post:`).

What `name` is:
- The name the post gives that one sitting, copied as written, trimmed of numbering and dates: a programme within an
  event ("토크콘서트", "전공 골든벨"), a round's own lecture title or 강좌명 when the rows' names differ ("1회차: 감정
  다루기" → "감정 다루기"), a performance's own title.
- null when the post names no sitting apart from the event itself, when every sitting has the same name (e.g. "1회차",
  "2회차" or the same class repeated), or when a name would only repeat the post's title.
- Do not invent or translate; do not use the place, the date or the speaker's name alone as a name. A speaker's talk
  title is a name.
- A post with one sitting: name null unless that sitting is a named part of something larger the title names.

Output: one YAML file at OUTPUT with the posts of your batch in order:

```yaml
items:
  - id: c-001
    sessions:
      - n: 1
        name: null
    periods: []
  - id: c-059
    sessions:
      - n: 1
        name: '늦게 피어도 꽃은 핀다: 정체기를 지나 성장하는 법'
```

Every row of the input appears, with its `n`, in the same order; `periods: []` when it has none. Quote names with single
quotes (double a single quote inside). Check it parses: from REPO run
`node -e "const y=require('./main-server/node_modules/yaml');const d=y.parse(require('fs').readFileSync('OUTPUT','utf8'));console.log(d.items.length)"`.
Final message: `done BATCH`, how many rows got a name, and at most three you were least sure of.
