# Labelling set C (brief for one batch)

You label event posts of Seoul National University for an evaluation set. Work alone: do not look for, read or ask about
any other labeller's output (folders `pass1/`, `pass2/`, `labels/c.*.yaml`). Do not call any model API, do not fetch
anything from the network, do not download or open images. Do not edit any file in the repository.

## Read first
- The rules: section "Set C: 에이전트 라벨 (2026-12-03)" at the end of
  `/Users/fyoon/Developments/IdeaProjects/swpp-2026-project-team-09/.claude/worktrees/collection-set-2-151e0d/main-server/eval/collection/labels/GUIDE.md`
  (Korean). Follow it exactly. A summary in English is below; the guide wins where they differ.
- The Place list: `.../main-server/eval/collection/labels/places.tsv` (columns: label, number, name, id). A `place` value
  is the `label` column verbatim (e.g. `63 학생회관`, `62-1 중앙도서관 관정관`), or `none`.
- Your posts: one text packet per post in `PACKETS/<id>.txt`. It holds the page's text as the collector's parser reads
  it, the fetch time (Seoul), the SNU Now header date, and how many images/attachments the body has (which you cannot
  read). For extra.snu the text starts with the session table rows ("[1] ... 기간: ..., 장소: ...") and the application
  period, then the main text. If a packet is unclear about the page structure you may open the saved HTML named in its
  `file:` line under `.../main-server/eval/collection/`, text only.

## Shape (summary)
Per item: id, title, url, file (copy from the packet), announcesEvent, sessions[], periods[], irregular, evidence[], note.
- announcesEvent: true when the post announces something people attend or connect to at a set time. A recruiting notice
  counts only if it carries sittings anyone may attend (a 설명회); sittings only for selected members do not count.
  Submit-only contests, scholarships, job notices, self-paced courses, one-to-one tutoring by appointment: false, with
  sessions: [] and periods: [].
- sessions[]: one sitting within one day (a night past midnight is one sitting). n, start (YYYY-MM-DD or
  YYYY-MM-DDTHH:MM), end (same forms or none), place (label or none), online (true when it can be joined online; a hybrid
  has a place AND online: true), placeText (the place as written when place is none and something is written; else null).
  If a sitting is announced but its day is not given anywhere, use start: none and end: none.
- periods[]: one line that stands for many days. n, from, to (YYYY-MM-DD), weekdays (`all`, a list such as [월] or
  [화, 목], or `unknown` when only the span is known), hours ("HH:MM-HH:MM" or none), except (list of YYYY-MM-DD or
  YYYY-MM-DD..YYYY-MM-DD, [] if none), place, online, placeText. A weekly class "매주 목 19:00~22:00, 10/8~11/26" is a
  period with weekdays [목]. An exhibition is a period whose weekdays are its open days. A programme span with no
  schedule anywhere is a period with weekdays unknown.
- irregular: true when the shape still cannot say the facts (alternative groups/분반 to choose one of, hours that differ
  by day, an approximate time like "1시경" or "11월 말", a continuous multi-day trip, title and body disagreeing on the
  date). Then label the best reading and explain in note, quoting the line.
- evidence: for every time and every place that is not none, the line of the packet you read it from, quoted verbatim
  (trim to the relevant part, at most ~120 characters each). [] when there is nothing.
- note: your reasoning when anything was a judgement call, else null. If a time or place is evidently only in a poster
  or attachment (the text points to it, or gives no time/place while images exist), start note with `poster: unread`.

## Rules (summary of the guide)
1. 신청·접수·모집 기간 is never a session or a period.
2. 00:00 in an extra.snu table means no time of day; a table row spanning several days is usually a placeholder: read
   the body and the title for the real sittings.
3. Table vs body: the body's explicit sitting wins; note the conflict. Title vs body on the date: irregular: true.
4. When the body lists a series whose other sittings have their own pages, label only this page's sitting.
5. Sub-times inside one sitting (등록 09:30, 본행사 10:00) are one session with the outer span.
6. A year that is not written comes from context (fetch date 2026-12-03, header date).
7. A place given only by building number is the Gwanak building of that number unless another campus is named. Pick the
   places.tsv row with that number; when several rows share it, pick the one the text names, else the first.
8. Never guess a place: a hall or room inside a listed building is that building's Place; a place no row stands for
   (another campus, off campus, a spot like 잔디광장 that no row names) is none with placeText.

## Output
Write ONE YAML file at OUTPUT with exactly this top level and the items in id order FIRST..LAST:

```yaml
items:
  - id: c-001
    title: '...'
    url: '...'
    file: posts/....html
    announcesEvent: true
    sessions:
      - n: 1
        start: 2026-11-23T14:00
        end: 2026-11-23T16:00
        place: 63 학생회관
        online: false
        placeText: null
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

    source ~/.nvm/nvm.sh >/dev/null && nvm use 24 >/dev/null; node --no-warnings .scratch/iteration-3/P05-join-or-recruit/collection-set-tools/set-c/check-batch.ts OUTPUT FIRST LAST

Fix until it prints `ok, N items`. Your final message: one line `done FIRST–LAST`, then the ids you were least sure of with
a few words each (at most five).
