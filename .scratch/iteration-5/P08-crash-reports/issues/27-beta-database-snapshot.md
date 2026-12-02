# 27: Beta: the database snapshot

Parent: [P08 spec](../spec.md), [Beta additions](../spec.md#beta-additions) (row 24)
Status: needs-triage
Priority: good
Blocked by: 18 to ship (the policy names the snapshot); takes ticket 19's `joined_by` when it is there

Native files: none. Releases: the infrastructure (Terraform and the cluster's parts) and a main server Release.

## What happens now

- A 파티 and its Holders are deleted when it ends (`LeaderService.end`, `QuestsService.removeHolder`), and a Party when
  its last member leaves, so the plan's database metrics (public 파티 use, connected 파티: plan sections 1 and 3.2)
  cannot be read after the fact.
- The main server connects as the role `main`, owner of its database; there is no read-only role. Only pods reach the
  database (infra README, "The database"). There is no CronJob.

## What to build

- **A read-only role `snapshot`**, made by the database Job, with `SELECT` on `users` (id and times only, by a view),
  `sessions` (first start), `quests`, `quest_holders`, `friendships`, `parties`, `party_members` and
  `timetable_classes` (count per User only, by a view).
- **A Kubernetes CronJob** in Production, every 3 hours, running a script of the main server's image as `snapshot`,
  which writes one JSON file per run: ids, times, `join_policy`, `board`, whether a Global Event, `taken_alone`,
  `done_at`, each Holder's `joined_at` and `joined_by` (ticket 19), each friendship's pair and `accepted_at`, each Party's
  members and times, and per User their first session, `onboarded_at`, consent and class count. Never a name, email,
  학번, title, description, note, Place, position or text.
- **Where it goes**: a private S3 bucket in the Seoul Region, encrypted, no public access, readable only by the team's
  IAM users, with a lifecycle rule that deletes everything at the course's end (2026-12-31 unless the owner sets
  another date). The CronJob's service account may only put objects.
- **A runbook** in the infra README: reading a snapshot, and deleting the bucket.

## Must not break

- The main server's role and its migrations; the network policies (the CronJob reaches the database and S3 only).
- The database's load: the script reads in one short transaction.

## Acceptance criteria

- [ ] The role can read only the listed tables and views, and cannot write. (A check in the database Job's test, or
      `targets.sh`.)
- [ ] One run writes a file whose keys are those above and nothing more. (Integration test of the script over the test
      database.)
- [ ] The bucket refuses public access and has the expiry. (`terraform plan` output under Comments.)
- [ ] A person ran it once in Production and read the file.

## Comments
