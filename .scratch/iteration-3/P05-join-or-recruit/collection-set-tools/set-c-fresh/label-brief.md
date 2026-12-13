# Labelling set C's new posts (brief for one batch)

You label event posts of Seoul National University for an evaluation set. Work alone: do not look for, read or ask about
any other labeller's output (any `pass*/` folder, `labels/c*.yaml`, `eval/results/`). Do not call any model API, do not
fetch anything from the network, do not download or open images. Do not edit any file in the repository.

## Read first
- The rules: section "Set C: 에이전트 라벨 (2026-12-03)" of
  `/Users/fyoon/Developments/IdeaProjects/swpp-2026-project-team-09/.claude/worktrees/collection-set-2-151e0d/main-server/eval/collection/labels/GUIDE.md`
  (Korean), the whole section including "규칙". Follow it exactly; the summary below is only a reminder and the guide
  wins where they differ.
- The Place list: `.../main-server/eval/collection/labels/places.tsv` (columns: label, number, name, id). A `place` value
  is the `label` column verbatim (e.g. `63 학생회관`, `62-1 중앙도서관 관정관`), or `none`.
- Your posts: one text packet per post in `PACKETS/<id>.txt`: the page's text as the collector's parser reads it, the
  fetch time (Seoul), the SNU Now header date, and how many images or attachments the body has (which you cannot read).
  For extra.snu the text starts with the session table rows and the application period, then the main text. If a packet
  is unclear you may open the saved HTML named in its `file:` line under `.../main-server/eval/collection/`, text only.

## Shape
Per item: id, title, url, file (copy from the packet), isEvent, sessions[], periods[], irregular, evidence[], note.
- isEvent: by the guide's `isEvent` rules: a day people gather must be given; no sign-up, or a sign-up anyone may make
  (first come, a capacity, a draw included) is an event; a body that says participants are picked (선정, 선발, 심사,
  면담, screening, 합격자) is not (the extra.snu 선정방법 column alone decides nothing); a gathering only for those
  already chosen is not; an open recruiting talk or a contest's open briefing is, and only that sitting counts. When it
  is not an event: `sessions: []`, `periods: []`.
- sessions[]: one sitting within one day. n, start (YYYY-MM-DD or YYYY-MM-DDTHH:MM), end (same forms or none), place
  (label or none), online (true when it can be joined online; a hybrid has a place AND online: true), placeText (the
  place as written when place is none and something is written; else null), name (the sitting's own name as written,
  else null, by the guide's `name` rules). If a sitting is announced but its day is given nowhere, start: none, end: none.
- periods[]: one line that stands for many days. n, from, to (YYYY-MM-DD), weekdays (`all` or a list such as [월] or
  [화, 목]; never `unknown`: a span with no day people gather is no event), hours ("HH:MM-HH:MM" or none), except (list
  of YYYY-MM-DD or YYYY-MM-DD..YYYY-MM-DD, [] if none), place, online, placeText, name.
- irregular: true when the shape still cannot say the facts (the guide's list). Then label the best reading and explain
  in note, quoting the line.
- evidence: for every time and every place that is not none, the line of the packet you read it from, quoted verbatim
  (trimmed to the relevant part, at most ~120 characters each). [] when there is nothing.
- note: your reasoning when anything was a judgement call, else null. If a time or place is evidently only in a poster
  or attachment, start note with `poster: unread`.

## Output
Write ONE YAML file at OUTPUT with exactly this top level and the items in id order FIRST..LAST:

```yaml
items:
  - id: c-201
    title: '...'
    url: '...'
    file: posts/....html
    isEvent: true
    sessions:
      - n: 1
        start: 2026-11-23T14:00
        end: 2026-11-23T16:00
        place: 63 학생회관
        online: false
        placeText: null
        name: null
    periods: []
    irregular: false
    evidence:
      - '일시: 2026. 11. 23.(월) 14:00~16:00'
      - '장소: 학생회관(63동) 2층'
    note: null
```

Quote strings with single quotes when they contain `:` `#` or start with a special character (double a single quote
inside). Then check it, from the repository root
`/Users/fyoon/Developments/IdeaProjects/swpp-2026-project-team-09/.claude/worktrees/collection-set-2-151e0d`:

    zsh -lc 'node --no-warnings .scratch/iteration-3/P05-join-or-recruit/collection-set-tools/set-c-fresh/check-batch.ts OUTPUT FIRST LAST'

Fix until it prints `ok, N items`. Your final message: one line `done FIRST–LAST`, then the ids you were least sure of
with a few words each (at most five).
