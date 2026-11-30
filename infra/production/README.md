# production

Production's infrastructure and its runbook. Production runs on Amazon EKS in AWS's Seoul Region, `ap-northeast-2`, in
account A, a team member's AWS account on the Paid plan. Terraform builds its infrastructure, and each Release deploys
the app to it ([ADR 0006](../../docs/adr/0006-production-runs-on-eks-and-releases-are-pushed.md)).

Production answers at `https://api.snunow.com` for the app and at `https://admin.snunow.com` for the admin site. It
starts with only the seed data every system needs and never carries Demo Data. A team member new to it starts with
[the tool guide](#the-tool-guide) and [the rules for changing it](#changing-production).

## The tool guide

Every tool is free for the team. The AWS CLI, kubectl, kubectx and kubens, and k9s are open source; Terraform's licence
allows a team's use for its own infrastructure; and Freelens, the desktop app, is open source and needs no account.

The runbook's commands are written for bash or zsh. On Windows, run them in Git Bash, which comes with Git for Windows
and brings `openssl` with it.

### Installing the tools

The AWS CLI v2 comes from AWS's installer, and `aws login` needs 2.32 or newer. On macOS:

```bash
curl -o AWSCLIV2.pkg https://awscli.amazonaws.com/AWSCLIV2.pkg
sudo installer -pkg AWSCLIV2.pkg -target /
```

On Windows, in PowerShell:

```powershell
msiexec.exe /i https://awscli.amazonaws.com/AWSCLIV2.msi
```

`aws --version` prints the version. Running the installer again updates it.

The rest come from Homebrew on macOS, where the `kubectx` formula brings `kubens` too:

```bash
brew install kubectl kubectx k9s hashicorp/tap/terraform
brew install --cask freelens
```

and from winget on Windows:

```powershell
winget install --id Git.Git
winget install --id Kubernetes.kubectl
winget install --id ahmetb.kubectx
winget install --id ahmetb.kubens
winget install --id Derailed.k9s
winget install --id Hashicorp.Terraform
winget install --id Freelensapp.Freelens
```

Open a new terminal afterwards, so that it finds the new commands.

### Signing in to AWS

Each team member has an IAM user of their own in the account ([Adding or removing a team
member](#adding-or-removing-a-team-member)). The first sign-in to the console changes its password and sets up MFA.
Then, on the laptop:

```bash
aws login
```

The first time, it asks for a Region: answer `ap-northeast-2`. A browser opens, where you sign in as your IAM user or
choose a console session that is already open. The CLI keeps short-lived credentials under `~/.aws/login/cache`
(`%USERPROFILE%\.aws\login\cache` on Windows) and refreshes them every 15 minutes. After at most 12 hours, run
`aws login` again. No access key is made, so none sits on the laptop. `aws sts get-caller-identity` shows who you are
signed in as, and `aws logout` ends the session.

Terraform reads that session directly: its AWS provider and its S3 backend take the credentials from the default
profile, so `terraform` runs in the same shell with nothing exported. kubectl, k9s, Freelens, and Lens get theirs the
same way, through the `aws eks get-token` command that the kubeconfig names.

### Connecting to the cluster

```bash
aws eks update-kubeconfig --name snunow --region ap-northeast-2 --alias snunow-production
kubectx snunow-production
kubens snunow
kubectl get pods
```

`update-kubeconfig` adds the cluster to `~/.kube/config` as the context `snunow-production`. kubectx switches to it,
and kubens makes `snunow`, where the app runs, its namespace, so that kubectl and k9s show the app without
`--namespace`. The runbook's commands name the namespace but not the context, so switch to `snunow-production` before
running them. `k9s` opens on the current context.

**Freelens** reads the same kubeconfig. Open it, find `snunow-production` among the clusters of its catalog, connect,
and choose `snunow` in the namespace filter.

**Lens Personal** is the alternative: free for students, but every team member needs a Lens ID to sign in. Install it
with `brew install --cask lens` or `winget install --id Mirantis.Lens`, sign in, and open `snunow-production` from the
kubeconfig in the same way. Its automatic EKS integration is on paid plans only, and the kubeconfig does without it.

### Looking into a problem

**Warnings and errors.** The main server's warn and error lines are posted to the private Slack channel
`#team9-main-server-error`, at most 10 a minute ([Server logs in Slack](#server-logs-in-slack)). To check the whole
path, an Administrator presses a button on the admin site's **Log test** page, which writes one test line at that
level: within seconds a warn or an error appears in the channel, and an info line does not.

**Logs.** The commands below are for the main server; the other servers are `socket-server`, `worker-server`,
and `admin`.

```bash
kubectl --namespace snunow logs --selector app=main-server --prefix --tail=200
kubectl --namespace snunow logs --selector app=main-server --prefix --follow
kubectl --namespace snunow logs <pod> --previous
```

`--selector` reads every pod of the server, and `--prefix` names each line's pod. `--previous` shows the log of a
container before its last restart, for example the crash that restarted it. In Freelens, select a pod under
**Workloads** › **Pods** and open its logs.

**Restarting a Deployment.**

```bash
kubectl --namespace snunow rollout restart deployment/main-server
kubectl --namespace snunow rollout status deployment/main-server
```

In Freelens, a Deployment under **Workloads** › **Deployments** has **Restart** in its menu. A restart replaces the
pods with the same image and settings; a changed parameter reaches a server only with a Release. The main and socket
servers and the admin site start a new pod before stopping an old one. The worker server uses `Recreate`, so it
stops for the time its new pod takes to become ready.

**Forwarding a port.** This reaches a server from the laptop without the load balancer:

```bash
kubectl --namespace snunow port-forward service/main-server 3000:3000
curl http://localhost:3000/health/ready
```

The ports are the servers' own: 3000 to 3002 for the main, socket, and worker servers, 3100 for the admin site,
and 6379 for Redis. In Freelens, a Service's page has **Forward** beside each port.

### Logs last as long as their pod

Kubernetes keeps a container's log only while its pod exists. A Release or a restart replaces a server's pods, and their
logs go with them; `--previous` shows only the last crash. Only the main server's warn and error lines outlast their
pod, up to 10 a minute, in Slack ([Server logs in Slack](#server-logs-in-slack)). So a tester's report is looked into
the same day, before the next Release, and the lines that matter are copied into the issue, a request line's bodies
only in part, with no person and no value in them.

### kubectl's version

kubectl works with a cluster up to one minor version older or newer than itself. `kubectl version` prints both
versions: a laptop's 1.36 with the cluster's 1.37 is fine. When the cluster's `kubernetes_version` in
`terraform/cluster.tf` is raised, every laptop updates kubectl, with `brew upgrade kubectl` or
`winget upgrade --id Kubernetes.kubectl`. Terraform's version and the providers' versions are pinned in
`terraform/terraform.tf` and the committed lock file, and `terraform init` says when the laptop's Terraform is too old.

## Changing Production

- Looking and restarting, from Freelens, Lens, k9s, or kubectl, is fine.
- The manifests in `k8s/` change only through a pull request and a Release. A Release applies its target over what
  runs, so it overwrites a change made by hand in the cluster.
- The infrastructure in `terraform/` changes through a pull request, then `terraform apply` from a laptop.
- Secret values change with `aws ssm put-parameter --overwrite`, then an `all` Release rolls them to every server
  ([Rotating a secret](#rotating-a-secret)).
- The Slack webhooks are the one secret kept outside Parameter Store: a person puts them in the `logging` namespace's
  Secret by hand, and no Release touches them ([Replacing a webhook](#replacing-a-webhook)).
- Release tags go only on reviewed commits of the iteration branch.

### Adding or removing a team member

To add one:

1. The account's owner creates the IAM user in the IAM console, with `AdministratorAccess`, a console password that
   must be changed at the first sign-in, and MFA required.
2. A team member adds the user's name to `team_member_iam_users` and its owner's address to `budget_alert_emails` in
   the variables file, puts the copy in the state bucket, and applies ([The variables file](#the-variables-file)). The
   apply gives the user its access entry to the cluster.
3. The new member verifies the budget's email ([Init, plan, and apply](#init-plan-and-apply)) and follows
   [the tool guide](#the-tool-guide).

Removing one reverses those steps: take the user out of both variables, put the copy in the state bucket, and apply,
which removes the access entry and the address. Then the account's owner deletes the IAM user. If the member was an
Administrator, another Administrator removes them on the admin site's Administrators page.

## Terraform

`terraform/` is one root configuration that holds every AWS resource Production needs: the network, the cluster, the
database, the image registries, the Release workflow's role, the certificate and DNS records, and the budget. It also
installs the load balancer controller and Fluent Bit with Helm. The team members' IAM users stay out of it, so that no
password or key lands in the state.

A team member applies it from a laptop, signed in to the account as their own IAM user. The state lives in the
account's state bucket, and the lock file that Terraform writes beside it stops two applies at once. The `terraform`
CI job runs `terraform fmt -check` and `terraform validate` on every push, without a backend or AWS credentials, and
the Fluent Bit pipeline's test (`fluent-bit-pipeline/test/pipeline.bats`).

| In `terraform/`          | What it is                                                                         |
| ------------------------ | ---------------------------------------------------------------------------------- |
| `account-a.s3.tfbackend` | Account A's backend settings: its state bucket, `snunow-terraform-state-account-a` |
| `account.tfvars.example` | Every variable, with placeholders                                                  |
| `account-a.tfvars`       | Account A's variables file, which git ignores ([below](#the-variables-file))       |
| `.terraform.lock.hcl`    | The providers' versions and checksums, for macOS, Linux, and Windows               |
| `fluent-bit-pipeline/`   | Fluent Bit's pipeline, which `fluent_bit.tf` reads, and its test                   |

The commands below run in `infra/production/terraform`, signed in to account A.

### Creating the state bucket

Once per account, before its first `terraform init`:

```bash
aws s3api create-bucket --bucket snunow-terraform-state-account-a --region ap-northeast-2 \
  --create-bucket-configuration LocationConstraint=ap-northeast-2
aws s3api put-bucket-versioning --bucket snunow-terraform-state-account-a \
  --versioning-configuration Status=Enabled
```

A new bucket blocks public access and encrypts what it stores by default. Versioning keeps every earlier state, so that
a state broken by a failed apply can be restored.

### The variables file

It names people, the team members' IAM users and their addresses, so git ignores it and the state bucket keeps the
copy that every laptop starts from. The first time, copy the example and fill in every value:

```bash
cp account.tfvars.example account-a.tfvars
```

| Variable                | What it holds                                                                 |
| ----------------------- | ----------------------------------------------------------------------------- |
| `team_member_iam_users` | The IAM user names of the team members, each of which administers the cluster |
| `budget_alert_emails`   | The addresses that receive the budget's alerts, one per team member           |

After each change, put the copy in the state bucket:

```bash
aws s3 cp account-a.tfvars s3://snunow-terraform-state-account-a/account-a.tfvars
```

On another laptop, fetch it before planning:

```bash
aws s3 cp s3://snunow-terraform-state-account-a/account-a.tfvars account-a.tfvars
```

### Init, plan, and apply

```bash
terraform init -backend-config=account-a.s3.tfbackend
terraform plan -var-file=account-a.tfvars
terraform apply -var-file=account-a.tfvars
```

Run `init` again after pulling a change that adds a provider or a module. `apply` shows the plan once more and changes
nothing until you answer `yes`.

The nodes keep the AMI release they were created with; setting `ami_release_version` in `cluster.tf` moves them to
another. A plan that shows `release_version` or `version` changing on the node group replaces both nodes one after the
other, which restarts every pod and empties Redis, so apply it at a quiet time, as
[Replacing the nodes](#replacing-the-nodes) describes.

The first apply starts the budget's period, which runs to the end of 2026 without resetting each month; later applies
keep its start. The budget counts gross spend, so what credits pay counts too, and it emails every address at $50,
$100, $150, $200, $250, and $300 actually spent.

An address receives nothing until its owner verifies it. After the apply that adds an address, AWS Budgets sends it a
verification email; its owner opens the link within 12 hours while signed in to account A as their own IAM user. An
expired link is sent again with **Resend verification** on the budget's page in the Budgets console.

### Replacing the nodes

A change to the nodes' launch template in `cluster.tf`, such as the disk's `volume_size`, replaces both nodes one
after the other. Its plan updates the node group's `aws_launch_template` in place, with the changed value, and its
`aws_eks_node_group`, whose `launch_template` `version` becomes `(known after apply)`, and nothing else. The apply saves
a new version of the launch template and asks EKS to move the node group to it, then waits until EKS has finished,
usually 15 to 30 minutes.

A node replacement is applied alone. If the plan shows anything else, stop:

- Another merged pull request's change that is not applied yet, such as `helm_release.fluent_bit` after a change to
  `fluent-bit-pipeline/`, is applied first, on its own, from the commit before the node change, and checked as its own
  steps say. Then plan again.
- A plan that replaces or destroys the node group is a different change: look again.

EKS replaces the nodes in this order
([Understand each phase of node updates](https://docs.aws.amazon.com/eks/latest/userguide/managed-node-update-behavior.html)):

1. It starts new nodes from the new version, at least one in each of the two Availability Zones and up to four, and
   waits until they are Ready. A node that takes over 15 minutes to join fails the update.
2. It cordons the old nodes, so that no new pod goes to them.
3. It drains one old node, waits 60 seconds, and terminates it; then the other. A pod that does not leave within 15
   minutes fails the update.
4. It brings the node group back to two nodes. If it started more than two, the extra ones are drained too, so a pod
   may move twice.

The new nodes join before an old one is drained, so the evicted pods always find room: the 11-pod limit of a
`t4g.small` does not hold them back. What each pod does:

- **`main-server` and `socket-server`**, two pods each, one in each zone. Draining a node evicts one of each while the
  other keeps serving, and a new pod starts on a new node in the same zone. No PodDisruptionBudget holds the second
  node's drain until that pod is Ready, so if it starts slowly both pods may be away for a moment.
- **`worker-server`, `admin`, and Redis**, one pod each, stop once and start on a new node: a short gap each.
- **Redis** keeps nothing on disk, so it starts empty: Users' latest positions until their apps send the next one,
  every User's Assistant message count for the day, the shuttles' positions until the worker's next round, and the
  records that make a repeated request safe.
- **The load balancer controller**, one pod in `kube-system`, restarts once. The load balancer sends to pod IPs, and
  the controller registers each new pod with it, so a pod started while the controller is away gets requests only once
  it is back.
- **Fluent Bit** is a DaemonSet: each new node starts its own pod, and an old node's pod goes with the node. Logs keep
  reaching Slack from the pods on the new nodes.
- **`coredns` and `metrics-server`**, two pods each, move one at a time under their own PodDisruptionBudgets.

Apply such a change at a quiet time, with no Release running or due:

```bash
terraform plan -var-file=account-a.tfvars    # only the launch template and the node group, in place
terraform apply -var-file=account-a.tfvars
```

In a second terminal, `kubectl get nodes --watch` shows the new nodes join and the old ones leave. If the apply fails,
`aws eks list-updates --cluster-name snunow --nodegroup-name <node group>` and `aws eks describe-update` give EKS's
reason; fix it before applying again. Afterwards check that:

- two nodes are Ready, both new, each with about 40 GiB of ephemeral storage, which
  `kubectl get nodes -o custom-columns=NAME:.metadata.name,STORAGE:.status.capacity.ephemeral-storage` shows in bytes;
- every pod is Running and none is Pending: `kubectl get pods --all-namespaces --output wide`, with one Fluent Bit pod
  on each node;
- the warn button on the admin site's **Log test** page posts to `#team9-main-server-error`
  ([Server logs in Slack](#server-logs-in-slack)).

## The database

Production's database is RDS for PostgreSQL 18 on a `db.t4g.micro` instance in zone `a`, with 20 GB of gp3 storage. It
has no public address, and its security group admits port 5432 only from the cluster's nodes, so only pods reach it.
RDS keeps automated backups for 7 days and can restore the database to any moment within them. `terraform destroy`
keeps a final snapshot, named `snunow-final-` and the instance's creation time in UTC.

Terraform generates the master user's password and keeps it in the state. The master user prepares each new database
once, with the database Job below. The main server then connects as its own role, `main`, which owns the
database of the same name. The Release workflow assembles its `DATABASE_URL` in this form, with the
`database_endpoint` output as the host:

```text
postgresql://main:<password>@<database_endpoint>:5432/main?sslmode=verify-full
```

RDS accepts only TLS connections. The main-server image carries RDS's CA bundle and points
`NODE_EXTRA_CA_CERTS` at it, so with `sslmode=verify-full` the server verifies the database's certificate and host name.
Prisma's migrations, which know no `verify-full`, fall back to `prefer` and still connect over TLS.

### Preparing a new database

`k8s/database-setup.yaml` is a Job that a team member runs once for each new database, after the apply that creates it
and before the first Release. As the master user, it creates the `main` role with its password, a
database it owns, and the PostGIS extension in it. The Release never applies it.

Its pod carries the labels `app=database-setup` and `database-client=true`, which let it download RDS's CA bundle and
reach the database ([below](#network-policies)). It reads the Secret `database-setup`, which is created by hand just
before it and deleted after it:

| Key                | Value                                            |
| ------------------ | ------------------------------------------------ |
| `PGHOST`           | `terraform output -raw database_endpoint`        |
| `PGUSER`           | `terraform output -raw database_master_username` |
| `PGPASSWORD`       | `terraform output -raw database_master_password` |
| `MAIN_DB_PASSWORD` | The `main` role's new password                   |

The new password also goes into the account's Parameter Store, as the `SecureString` parameter
`/snunow/production/main-db-password`, from which the Release workflow assembles the main server's `DATABASE_URL`.
Generate it in the same shell that creates the Secret, so that the Job and the parameter get the same value. `--overwrite` also replaces a value the account already holds, for example one copied
from account A in a move, or one kept from an earlier database.

In `infra/production/terraform`, signed in to the account, with kubectl pointed at the cluster:

```bash
aws eks update-kubeconfig --name snunow --region ap-northeast-2 --alias snunow-production

MAIN_DB_PASSWORD=$(openssl rand -hex 32)
aws ssm put-parameter --region ap-northeast-2 --name /snunow/production/main-db-password \
  --type SecureString --value "$MAIN_DB_PASSWORD" --overwrite

kubectl --namespace snunow create secret generic database-setup \
  --from-literal=PGHOST="$(terraform output -raw database_endpoint)" \
  --from-literal=PGUSER="$(terraform output -raw database_master_username)" \
  --from-literal=PGPASSWORD="$(terraform output -raw database_master_password)" \
  --from-literal=MAIN_DB_PASSWORD="$MAIN_DB_PASSWORD"
kubectl apply -f ../k8s/database-setup.yaml
kubectl --namespace snunow wait --for=condition=complete job/database-setup --timeout=3m
kubectl --namespace snunow logs job/database-setup --all-containers
kubectl --namespace snunow delete job/database-setup secret/database-setup
```

The log shows `CREATE ROLE`, `GRANT ROLE`, `CREATE DATABASE`, and `REVOKE`, then `CREATE EXTENSION`.
Deleting the Secret takes the master password out of the cluster.

The Job stops at its first error and is not retried, because its statements cannot run twice. If `wait` times out, the
log names the statement that failed. Drop what the Job created before it, with `DROP DATABASE` and then `DROP ROLE` in
psql as the master user (below). Then delete the Job alone, and apply it again.

### psql as the master user

In `infra/production/terraform`:

```bash
kubectl --namespace snunow run psql --rm -it --restart=Never --image=postgres:18 --labels=database-client=true \
  --env=PGHOST="$(terraform output -raw database_endpoint)" \
  --env=PGUSER="$(terraform output -raw database_master_username)" \
  --env=PGPASSWORD="$(terraform output -raw database_master_password)" \
  --env=PGDATABASE=postgres --env=PGSSLMODE=require --command -- psql
```

The label `database-client=true` lets the pod reach the database ([below](#network-policies)). `require` encrypts the
connection without checking the certificate, since this pod has no CA bundle. `\connect main` switches to a server's
database, and `SET ROLE main;` makes what you create there belong to the server's role.

### A migration left halfway (P3009)

The main server applies its pending migrations each time it starts. A migration that stopped partway, for
example because its pod was killed, makes every later start fail with Prisma's error P3009, and the server's pods keep
restarting. A team member resolves it once by hand.

1. Make a copy of one of the server's pods, and open a shell in it. The copy has the pod's image and `DATABASE_URL`,
   but sleeps instead of running the server. It has none of the pod's labels, so no Service sends to it, and the label
   `database-client=true` lets it reach the database ([below](#network-policies)). `--profile=baseline` keeps the copy
   within the namespace's Pod Security level, which refuses the capability that kubectl's default profile adds:

   ```bash
   kubectl --namespace snunow debug \
     "$(kubectl --namespace snunow get pod --selector app=main-server --output name | head -n 1)" \
     --copy-to=prisma --container=main-server --profile=baseline -- sleep infinity
   kubectl --namespace snunow label pod prisma database-client=true
   kubectl --namespace snunow wait --for=condition=Ready pod/prisma
   kubectl --namespace snunow exec -it prisma -- bash
   ```

2. In that shell, `pnpm prisma migrate status` names the failed migration. Its SQL is in
   `prisma/migrations/<migration>/migration.sql`.
3. Compare that SQL with the database, in psql as the master user (above) after `\connect main` and `SET ROLE main;`.
   Then either:
   - undo what the migration changed, and run `pnpm prisma migrate resolve --rolled-back <migration>` in the shell, so
     that the server's next start applies the migration again; or
   - make the rest of its changes, and run `pnpm prisma migrate resolve --applied <migration>`.
4. Leave the shell, delete the copy, and restart the server:

   ```bash
   kubectl --namespace snunow delete pod prisma
   kubectl --namespace snunow rollout restart deployment/main-server
   ```

A migration that fails each time it runs needs a fix: mark it rolled back, and ship the fixed migration in a new
Release.

## Network policies

Every pod in `snunow` starts with no traffic in or out, and NetworkPolicies allow what each needs. The VPC CNI enforces
them; its agent runs inside `aws-node`, so it adds no pod. They ship with every Release: `default-deny`, `dns`, `redis`,
`database-client`, and `database-setup` in the shared part, and one named after each server in its part. Their list of
allowed connections is `k8s/test/allowed-connections.txt`:

- every pod asks CoreDNS in `kube-system`, on port 53;
- the load balancer reaches `main-server`, `socket-server`, and `admin` on their ports;
- `main-server` reaches Redis, the database, and the internet on 443;
- `socket-server` reaches Redis;
- `worker-server` reaches `main-server` and the internet on 443;
- `admin` reaches `main-server`.

Besides `main-server`, only pods labelled `database-client=true` reach the database. A pod started
by hand that needs it carries that label: psql and the copy above do, and so does the database Job, whose label
`app=database-setup` also lets it download RDS's CA bundle. A `kubectl exec` into a server's pod, such as a Collection
run by hand in the worker, has that server's allowances.

The load balancer's addresses are in the public subnets, where pods get theirs too, so the rule that admits it on the
three servers' ports admits any pod in another namespace there as well. Inside `snunow`, a pod reaches those ports only
when its own policy allows it. The kubelet's probes need no rule, since the VPC CNI always lets a pod and its own node
reach each other. A new pod is open for the seconds until the VPC CNI has applied its policies.

A refused connection times out rather than failing at once. A new connection that a change needs is added to the
policies and to `allowed-connections.txt` in the same pull request, and `k8s/test/targets.sh` checks the two agree.
A server's Release applies only the shared policies and its own, so the connection opens once an `all` Release, or a
Release of each end's server, has applied both ends' policies. A Release of an earlier commit brings back that
commit's shared policies.
`k8s/test/cluster.sh` runs the policies in a throwaway k3s cluster in Docker and tries every connection.

## Server logs in Slack

Fluent Bit runs a pod on each node and posts the main, worker and socket servers' warn, error and fatal lines, each
server's to its own private Slack channel: the main server's to `#team9-main-server-error`. Terraform installs it
(`terraform/fluent_bit.tf`) in a namespace of its own, `logging`: reading the nodes' logs takes a hostPath volume, which
`snunow`'s Pod Security baseline forbids. `logging` has no Pod Security label, and the Release workflow's deploy role
has no rights there. Its NetworkPolicy, also in `fluent_bit.tf`, lets Fluent Bit take no connection and reach only DNS
and the internet on 443, where Slack is. Fluent Bit mounts `/var/log` read-only, and has no RBAC and no service account
token, since it never calls the Kubernetes API. It runs as root, which owns the nodes' log files, with a read-only root
filesystem, no capability, and no way to gain a privilege.

**Taking it out** is `terraform destroy -var-file=account-a.tfvars -target=kubernetes_namespace_v1.logging`, which
removes the namespace with the Helm release, the NetworkPolicy, and the Secret in it; no server notices. Putting it
back is the three steps of [First setup](#first-setup), step 2, the Secret among them.

**The pipeline** is in `terraform/fluent-bit-pipeline/`, in Fluent Bit's classic format, and the Helm release reads
those files. For each record it:

1. reads the servers' container log files (the main, worker and socket servers' pods' only, in `snunow`). A file already
   there when Fluent Bit starts is read from its end, so a restart posts nothing twice; a new pod's file is found within
   a minute and read from its first line;
2. parses the line as JSON and keeps it only if its `level` is `warn`, `error` or `fatal`. Info lines and lines that
   are not JSON, such as Node's own crash output, are not posted; `kubectl logs --previous` still shows them;
3. keeps only `server`, `level`, `context`, `req_id`, `message` and `stack`: a request's bodies and its User's ID
   (`req_body`, `res_body`, `user_id`) are never posted;
4. lets at most 10 records a minute through for each server, and drops the rest;
5. posts to the server's own channel. Each flush is one post, with a line per record as Fluent Bit prints it
   (`{"server"=>"main-server", "level"=>"warn", …}`), so a burst comes as one post of up to 10 lines. A post that still
   fails after 3 retries is dropped.

**Finding a request.** A main-server line written during a request carries the request's ID as `req_id` (the main
server's README, "Logging"). Every line of that request, its request line with the bodies among them, is in the pods'
logs until the pods are replaced:

```bash
kubectl --namespace snunow logs --selector app=main-server --prefix --tail=-1 | grep '"req_id":"<req_id>"'
```

A request line holds what the User sent and received: copy only what is needed, with no person and no value in it.

`inputs.conf`, `server-filters.conf` and `outputs.conf` hold a part per server, and `filters.conf` the part every
server shares. `fluent-bit-pipeline/test/pipeline.bats` runs them in the same Fluent Bit image with stdout in place of
Slack, in CI's `terraform` job, and `fluent-bit-pipeline/test/README.md` runs them once against the real webhook.

**The webhooks** are in the Secret `slack-webhooks` in `logging`, one key per server: `main-server`, `worker-server` and
`socket-server`. A person makes it by hand, reading the value with `read -rs`, so that it stays out of Terraform's state
([First setup](#first-setup), step 2). The commands pass each value through the shell's own `printf`, piped or as a
`<(…)` file, so the webhook is on no command line that `ps` would show. A Fluent Bit pod does not start while a key is
missing.

```bash
kubectl --namespace logging get pods
kubectl --namespace logging logs daemonset/fluent-bit | grep slack
```

Each post logs `hooks.slack.com:443, HTTP status=200`; the log never holds the webhook's path.

### Replacing a webhook

When a webhook leaks, add a new one for the channel to the Slack app and remove the old one. Then put the new one in
the server's key and restart Fluent Bit, which reads its environment only when it starts. No Release is needed. For the
main server:

```bash
read -rs SLACK_WEBHOOK_MAIN_SERVER
[ -n "$SLACK_WEBHOOK_MAIN_SERVER" ] && printf '{"stringData":{"main-server":"%s"}}' "$SLACK_WEBHOOK_MAIN_SERVER" |
  kubectl --namespace logging patch secret slack-webhooks --type merge --patch-file /dev/stdin
unset SLACK_WEBHOOK_MAIN_SERVER
kubectl --namespace logging rollout restart daemonset/fluent-bit
kubectl --namespace logging rollout status daemonset/fluent-bit
```

The patch changes that key and keeps the others.

### Connecting another server

The main, worker and socket servers are connected. To post another server's warnings to a channel of its own:

1. **The log format.** Copy the main server's logger function, add `LOG_FORMAT` to the server's settings, its
   `.env.example` and the root README's table, and set it to `json` in the server's manifest. The worker and socket
   servers' settings unit tests compare the whole parsed `.env.example`, so they need the new key.
2. **The pipeline.** Add an input to `inputs.conf`, a `server` field and a throttle to `server-filters.conf`, and an
   output to `outputs.conf`, each matching the server's tag, and a case to `fluent-bit-pipeline/test/pipeline.bats`.
3. **The webhook.** Add a webhook for the server's channel to the same Slack app, and its key to `slack-webhooks`
   before the apply, since a missing key keeps every Fluent Bit pod from starting. In a running cluster, the patch in
   [Replacing a webhook](#replacing-a-webhook), with the new key, adds it and keeps the others. The Secret's commands
   in [First setup](#first-setup) and [Moving to account B](#moving-to-account-b) gain the key too.
4. **Terraform.** Add the server's environment variable to the chart's `env` in `fluent_bit.tf`, then plan and apply.

The worker's `The Collection of shuttle_vehicles failed: …` error, about 4 times a minute on 2026-11-23 from 16:29 to
18:00, came while the site it collects shuttles from was down, and stopped when it came back. It stays an error: a
Collection that keeps failing is what the worker's channel is for, and the throttle caps it at 10 records a minute.

## Crash alerts in Slack

Sentry alerts on a new crash in the app, and on one that came back, by calling the main server, which posts one short
line to the private Slack channel `#team9-app-crash` (main-server README: Crash alerts from Sentry). Sentry's free plan
has no Slack integration, and its one member would be the only one told, by email. The post holds the crash's title,
where it happened, its level, the app's Release tag and platform, and the link to the issue in Sentry; never the stack,
the user, the breadcrumbs or the request. Each pod posts at most 10 a minute.

**The two secrets** are parameters of their own under `/snunow/production/`, read by every Release with the others
and handed to the main server in Secret `secrets`:

| Parameter                 | Setting                   | What it is                                                  |
| ------------------------- | ------------------------- | ----------------------------------------------------------- |
| `sentry-webhook-secret`   | `SENTRY_WEBHOOK_SECRET`   | The client secret of Sentry's internal integration          |
| `app-crash-slack-webhook` | `APP_CRASH_SLACK_WEBHOOK` | The URL of the Incoming Webhook made for `#team9-app-crash` |

Both are optional. While either is absent, a Release writes it empty, the pods start as before, and
`POST https://api.snunow.com/sentry/alerts` answers 404. The deploy role reads them through its `GetParametersByPath`
call on `/snunow/production`, so Terraform does not change. A value over one line fails the Release at its secrets step,
naming the parameter and never printing the value.

**Setting it up**, by a person, in this order. Each value is a secret: it is typed with `read -rs`, never pasted into a
chat, a document or a screenshot, and the guard writes nothing when it is empty.

1. **Slack.** Make the private channel `#team9-app-crash`. In the Slack app that holds the servers' webhooks
   ([Server logs in Slack](#server-logs-in-slack)), open **Incoming Webhooks**, **Add New Webhook to Workspace**, and
   choose `#team9-app-crash`. Copy the URL it shows.
2. **Sentry.** In **Settings › Custom Integrations** (Developer Settings), **Create New Integration**, **Internal
   Integration**: the Webhook URL `https://api.snunow.com/sentry/alerts`; under Permissions, **Issue & Event: Read**;
   under Webhooks, **Issues** with **Created** and **Unresolved** ticked, and nothing else. Save it, and copy its
   **Client Secret**. On Sentry's free plan **Alert Action** is locked (seen on the account on 2026-11-25), so no alert
   rule is used: Sentry calls the webhook itself for each new issue and each issue that is unresolved again, of every
   project of the organization.
3. **The parameters**, then a `main-server` or `all` Release of the newest reviewed commit ([Releases](#releases)):

   ```bash
   read -rs SENTRY_WEBHOOK_SECRET
   [ -n "$SENTRY_WEBHOOK_SECRET" ] && aws ssm put-parameter --region ap-northeast-2 \
     --name /snunow/production/sentry-webhook-secret --type SecureString --value "$SENTRY_WEBHOOK_SECRET" --overwrite
   unset SENTRY_WEBHOOK_SECRET
   read -rs APP_CRASH_SLACK_WEBHOOK
   [ -n "$APP_CRASH_SLACK_WEBHOOK" ] && aws ssm put-parameter --region ap-northeast-2 \
     --name /snunow/production/app-crash-slack-webhook --type SecureString --value "$APP_CRASH_SLACK_WEBHOOK" --overwrite
   unset APP_CRASH_SLACK_WEBHOOK
   ```

4. **The check.** Send the test error from a released build of the app (P08 ticket 02: a long press on the build line
   at the bottom of 내 정보), and see its post in `#team9-app-crash`. A request without Sentry's signature is answered
   401, and one before the parameters reached the pods 404.

**Replacing a value**, when either leaks: make a new webhook for the channel in the Slack app and remove the old one,
or rotate the integration's client secret in Sentry; put the new value over the parameter with the commands above,
and push a `main-server` or `all` Release. Until it has rolled out, alerts signed with the new secret are refused with
401 and are not sent again. **Turning it off** is deleting both parameters and pushing a Release:

```bash
aws ssm delete-parameter --region ap-northeast-2 --name /snunow/production/sentry-webhook-secret
aws ssm delete-parameter --region ap-northeast-2 --name /snunow/production/app-crash-slack-webhook
```

## Usage data in PostHog

The main server sends PostHog Cloud US the closing stage of four actions, for the Users who chose usage data
(main-server README: Usage data). It needs one secret, a parameter of its own under `/snunow/production/`, read by every
Release with the others and handed to the main server in Secret `secrets`:

| Parameter               | Setting                 | What it is                                      |
| ----------------------- | ----------------------- | ----------------------------------------------- |
| `posthog-project-token` | `POSTHOG_PROJECT_TOKEN` | The PostHog project's token, `phc_` and letters |

It is optional. While it is absent, a Release writes it empty, the pods start as before, and the main server sends
nothing to PostHog. A value over one line fails the Release at its secrets step, naming the parameter and never
printing the value; one of another shape than `phc_` and letters and digits stops the main server's start. The token is
a write-only client token, but it is a secret here all the same: typed with `read -rs`, never pasted into a chat, a
document or a screenshot.

**Setting it**, by a person (P08 ticket 15), then a `main-server` or `all` Release of the newest reviewed commit
([Releases](#releases)):

```bash
read -rs POSTHOG_PROJECT_TOKEN
[ -n "$POSTHOG_PROJECT_TOKEN" ] && aws ssm put-parameter --region ap-northeast-2 \
  --name /snunow/production/posthog-project-token --type SecureString --value "$POSTHOG_PROJECT_TOKEN" --overwrite
unset POSTHOG_PROJECT_TOKEN
```

**Turning it off** is deleting the parameter and pushing a Release:

```bash
aws ssm delete-parameter --region ap-northeast-2 --name /snunow/production/posthog-project-token
```

## First setup

Once, in this order. A move to another account has its own steps ([Moving to account B](#moving-to-account-b)).

1. **By hand, before Terraform.** The account is on the Paid plan, and each team member has an IAM user
   ([Adding or removing a team member](#adding-or-removing-a-team-member)). `snunow.com` is registered in Route 53 in
   account A, whose registrant email is verified within 15 days. The account's service quotas allow four `t4g.small`
   instances at once, for a node group replacement, and an ALB.
2. **The first apply.** [Create the state bucket](#creating-the-state-bucket), write
   [the variables file](#the-variables-file) with `enable_dns_records = false`, and run
   `terraform init -backend-config=account-a.s3.tfbackend`. The apply then goes in three steps: the `logging` namespace
   alone, the Slack webhooks' Secret in it ([Server logs in Slack](#server-logs-in-slack)), then everything:

   ```bash
   terraform apply -var-file=account-a.tfvars -target=kubernetes_namespace_v1.logging
   aws eks update-kubeconfig --name snunow --region ap-northeast-2 --alias snunow-production
   read -rs SLACK_WEBHOOK_MAIN_SERVER
   read -rs SLACK_WEBHOOK_WORKER_SERVER
   read -rs SLACK_WEBHOOK_SOCKET_SERVER
   [ -n "$SLACK_WEBHOOK_MAIN_SERVER" ] && [ -n "$SLACK_WEBHOOK_WORKER_SERVER" ] && [ -n "$SLACK_WEBHOOK_SOCKET_SERVER" ] &&
     kubectl --namespace logging create secret generic slack-webhooks \
       --from-file=main-server=<(printf '%s' "$SLACK_WEBHOOK_MAIN_SERVER") \
       --from-file=worker-server=<(printf '%s' "$SLACK_WEBHOOK_WORKER_SERVER") \
       --from-file=socket-server=<(printf '%s' "$SLACK_WEBHOOK_SOCKET_SERVER")
   unset SLACK_WEBHOOK_MAIN_SERVER SLACK_WEBHOOK_WORKER_SERVER SLACK_WEBHOOK_SOCKET_SERVER
   terraform apply -var-file=account-a.tfvars
   ```

   The Fluent Bit release waits until its pods are ready, and a pod never is without its Secret, so a single apply would
   fail on it. The namespace's own apply also makes the cluster, which the Secret needs. Nobody makes the namespace by
   hand: Terraform would then fail to create it. Each `read -rs` takes one server's webhook. An empty value, such as an
   Enter pressed by mistake, writes no Secret, whose empty key would start the pods broken. On a cluster that runs
   without Fluent Bit, the same three steps add it. In the account that holds the zone, the last apply waits until the
   certificate is issued.

3. **The database.** [Prepare it](#preparing-a-new-database), which also puts its two passwords in Parameter Store.
4. **The repository variables.** In the repository's **Settings** › **Secrets and variables** › **Actions** ›
   **Variables**, set the Release workflow's variables from `terraform output -raw <output>`, and the admin site's two
   public build arguments:

   | Repository variable                | Value                                                         |
   | ---------------------------------- | ------------------------------------------------------------- |
   | `PRODUCTION_REGION`                | `terraform output -raw region`, `ap-northeast-2`              |
   | `PRODUCTION_DEPLOY_ROLE_ARN`       | `terraform output -raw deploy_role_arn`, the role it assumes  |
   | `PRODUCTION_CLUSTER_NAME`          | `terraform output -raw cluster_name`, `snunow`                |
   | `PRODUCTION_ECR_REGISTRY`          | `terraform output -raw ecr_registry`, the registry host       |
   | `PRODUCTION_DATABASE_ENDPOINT`     | `terraform output -raw database_endpoint`, for `DATABASE_URL` |
   | `NEXT_PUBLIC_GOOGLE_CLIENT_ID`     | The admin Google client's ID, as `GOOGLE_ADMIN_CLIENT_ID`     |
   | `NEXT_PUBLIC_KAKAO_JAVASCRIPT_KEY` | The Kakao app's JavaScript key, for the admin site's maps     |

   With the GitHub CLI, from this folder:

   ```bash
   for output in region deploy_role_arn cluster_name ecr_registry database_endpoint; do
     name=$(echo "$output" | tr '[:lower:]' '[:upper:]')
     gh variable set "PRODUCTION_${name}" --body "$(terraform output -raw "$output")"
   done
   ```

5. **The other parameters.** Put the six parameters under `/snunow/production/` that the database's steps did not,
   with Production's own values, never the Dev Server's. The key pair is stored as PEM with real line breaks. A PEM
   starts with `-`, so it goes in as `--value=...`, which the CLI cannot take for an option. `read -rs` takes a value
   typed or pasted without showing it, and keeps it out of the shell's history:

   ```bash
   PRIVATE_KEY=$(openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-256 -pkeyopt ec_param_enc:named_curve)
   PUBLIC_KEY=$(printf '%s\n' "$PRIVATE_KEY" | openssl pkey -pubout)
   aws ssm put-parameter --region ap-northeast-2 --name /snunow/production/access-token-private-key \
     --type SecureString --value="$PRIVATE_KEY" --overwrite
   aws ssm put-parameter --region ap-northeast-2 --name /snunow/production/access-token-public-key \
     --type SecureString --value="$PUBLIC_KEY" --overwrite

   aws ssm put-parameter --region ap-northeast-2 --name /snunow/production/worker-token \
     --type SecureString --value "$(openssl rand -hex 32)" --overwrite

   read -rs KAKAO_REST_API_KEY
   aws ssm put-parameter --region ap-northeast-2 --name /snunow/production/kakao-rest-api-key \
     --type SecureString --value "$KAKAO_REST_API_KEY" --overwrite
   read -rs OPENROUTER_API_KEY
   aws ssm put-parameter --region ap-northeast-2 --name /snunow/production/openrouter-api-key \
     --type SecureString --value "$OPENROUTER_API_KEY" --overwrite
   read -rs INITIAL_ADMINISTRATOR_EMAILS
   aws ssm put-parameter --region ap-northeast-2 --name /snunow/production/initial-administrator-emails \
     --type String --value "$INITIAL_ADMINISTRATOR_EMAILS" --overwrite

   aws ssm get-parameters-by-path --region ap-northeast-2 --path /snunow/production --query 'Parameters[].Name'
   ```

   The Kakao key is the REST API key of the team's Kakao app, and the OpenRouter key is the Assistant's
   (`main-server/.env.example` says how to make one). The administrators' addresses are those the team members sign in
   to the admin site with, separated by commas. The last command lists the seven parameters. The AI's other keys, the
   `llm-key-<name>` parameters, are added later and only when wanted ([The AI's keys](#the-ais-keys)), and so are the
   crash alerts' two ([Crash alerts in Slack](#crash-alerts-in-slack)) and PostHog's token
   ([Usage data in PostHog](#usage-data-in-posthog)).

6. **The consoles, by hand.**
   - In the Google Cloud project, add `https://admin.snunow.com` to the admin Google client's authorized JavaScript
     origins, and publish the OAuth consent screen, so that accounts outside the team can sign in.
   - In the Kakao app, add `https://admin.snunow.com` to the JavaScript key's site domains. Leave the REST API key
     without an allowed-IP list, because the nodes' addresses change whenever a node is replaced.
7. **The first Release**, an `all` Release ([Releases](#releases)). The load balancer controller creates the ALB from
   its Ingresses.
8. **The records.** Set `enable_dns_records = true` in the variables file, put the copy in the state bucket, and apply.
   `api` and `admin` then point at the ALB, and `https://api.snunow.com/health/ready` answers within minutes. The
   variable stays on, so that every later apply keeps the records, and points them at a new ALB when an Ingress is
   made again.
9. **The Collections.** The worker collects nothing when it starts, so run each Source's collection once by hand in
   the worker pod:

   ```bash
   kubectl --namespace snunow exec deployment/worker-server -- node dist/collect \
     coop_menus dormitory_menus veterinary_menus snu_events shuttle_stops shuttle_vehicles
   ```

   It logs for each Source whether its Collection succeeded, and exits with status 1 when one failed. `extra_snu` is left
   out on purpose until it may run ([Turning on extra.snu's Collections](#turning-on-extrasnus-collections)).

10. **The Production APK** ([The Production APK](#the-production-apk)).

## Releases

### Naming and pushing a Release

A Release is a tag named `snunow/<target>/YY.MM.DD-N` on a reviewed commit of the iteration branch. Pushing it starts
the Release workflow, which deploys the target at that commit.

| Target          | What it deploys                                               |
| --------------- | ------------------------------------------------------------- |
| `main-server`   | The main server                                               |
| `socket-server` | The socket server                                             |
| `worker-server` | The worker server                                             |
| `admin`         | The admin site                                                |
| `app`           | The app's bundle, published to EAS Update                     |
| `all`           | The four servers, then the app's bundle, at the tagged commit |

`all` is for the first deploy, for a change that spans servers, and for rolling a changed setting or secret value to
every server. `app` is for a change to the app alone ([The app's bundle](#the-apps-bundle)). `YY.MM.DD` is the day in
Korea, and `N` is the target's order that day, from 1, so `snunow/main-server/26.11.13-1` and `snunow/all/26.11.13-1`
can share a day. A name that does not match, such as `snunow/web/26.11.13-1` or `snunow/main-server/26.11.13`, fails the
run at its first step.

```bash
git fetch origin
commit=$(gh run list --workflow ci.yml --branch 4.0/Main --event push --status success --limit 1 \
  --json headSha --jq '.[0].headSha')
git ls-remote --tags origin 'refs/tags/snunow/main-server/26.11.13-*'
git tag snunow/main-server/26.11.13-1 "$commit"
git push origin snunow/main-server/26.11.13-1
```

A Release is tagged on the newest commit of the iteration branch, here `4.0/Main`, whose full CI run passed, which the
second line finds. The merge queue runs only the basic checks, and the iteration branch's own push the full level, every
test but the app's and the main server's integration tests ([Running the tests](../../README.md#running-the-tests) has the kinds of run). That
push's run goes one at a time on the newest commit and covers every commit merged before it; a run still waiting when a
newer commit lands is replaced by the newer one's. The app's and the main server's integration tests run at the nightly
level only, and no Release waits for them: to see them pass on the commit first, start CI at the nightly level on it
([The nightly level](../../README.md#the-nightly-level)) and tag once that run is green. The third line lists the day's earlier Releases of the target, from which N follows.

Every Release also applies the shared part at its commit: the settings, the Secret, the Ingresses, and Redis. A server
takes up a changed setting or secret value when it is next deployed.

### Across servers

The servers are separate services, so different servers may run different commits. A change that spans servers is
released in an order that keeps the old and new versions working together, for example the main server's new route
before the worker server that calls it. Or it goes out as one `all` Release.

### Stopping automatic publication

The step after a Collection publishes what it read as long as `AUTOMATIC_PUBLICATION` is `on`, its value in
`k8s/parts/shared/kustomization.yaml`. To stop it at once, without a build or a Release, change the value in the
ConfigMap the main server reads and restart it:

```bash
settings=$(kubectl --namespace snunow get deployment main-server --output json |
  jq -r '.spec.template.spec.containers[0].env[] | select(.name == "AUTOMATIC_PUBLICATION") | .valueFrom.configMapKeyRef.name')
kubectl --namespace snunow patch configmap "$settings" --type merge --patch '{"data":{"AUTOMATIC_PUBLICATION":"off"}}'
kubectl --namespace snunow rollout restart deployment/main-server
kubectl --namespace snunow rollout status deployment/main-server
```

Do not use `kubectl set env` here: it leaves a literal value beside the manifest's `valueFrom`, which the next Release's
server-side apply cannot merge.

Every session from then on stays a Draft for an Administrator, and what was published stays published. The next Release
brings the committed value back, so also set `AUTOMATIC_PUBLICATION=off` in that file and merge it. Sessions stored
meanwhile are not published when it is turned on again.

### The Collections' switches on the admin site

Judgements, the same-event title rule, the same-event AI choice and extra.snu's Collections are switched on the admin
site's Settings page, as the global settings `judgement.automatic`, `sameEvent.titleRule`, `sameEvent.aiChoice` and
`collection.extraSnu` (main-server README: Global settings). A save applies on every main-server pod at the next minute,
without a build or a Release, and from the step's next run or the worker's next scheduled Collection; a Release does not
undo it. While none of them is saved, each reads the main server's env setting of the same idea in
`k8s/parts/shared/kustomization.yaml`, `AUTOMATIC_JUDGEMENT`, `SAME_EVENT_TITLE_RULE`, `SAME_EVENT_AI_CHOICE` and
`EXTRA_SNU_COLLECTION`, all `off`. Once one is saved, its env setting no longer turns it on or off: a ConfigMap patch of it changes nothing, so turn
it off on the Settings page. The page's history says who changed each and when.

### Turning on Judgements

`judgement.automatic` is off: no model is called, no post leaves the server, and the rules go on publishing. Turn it on only when all of these hold (ticket 09):

- masked posts may still be sent to the model provider, as Jaehyun0320 and TaeHyun79 agreed on 2026-11-01;
- evaluation A's floors are met, on the commit Production runs, and recorded;
- the chosen key's credit or spend limit allows for it, since Judgements spend the Assistant's key, and, on an
  OpenRouter key, its account allows only providers that do not train on prompts.

Then turn it on on the Settings page. The setting refuses on when the server holds no key, neither
`OPENROUTER_API_KEY` nor one in `LLM_KEYS`. To turn it off again at once, turn it off there. Drafts stored while it was
off are not judged when it is turned on.

To stop what Judgements publish while they keep being stored, turn off `AUTOMATIC_PUBLICATION` instead. Check failures on
`GET /admin/global-events/unsettled-posts`: during a model outage each new post uses its two tries over two Collections
and then waits for an Administrator.

### Turning on the same-event title rule

`sameEvent.titleRule` is off: the link rule attaches, but two posts of an equal title and start are both published. The rule drops what is bracketed, so `[물리천문학부] 콜로키움` and `[화학부] 콜로키움` at
one start would attach and the second would leave the app with no flag. Turn it on on the Settings page when evaluation B (ticket 09) has
measured it on the commit Production runs. It looks only at posts that go through the step afterwards. To turn it off at
once, turn it off there.

### Turning on the same-event AI choice

`sameEvent.aiChoice` is off: no model is called for the same-event step and no post leaves the server for it, and a session the rules do not attach is published as before. Turn it on only when both
hold: evaluation B (ticket 09) has shown D1 at its floor of 0 on the commit Production runs, and the posts may be sent to
the model provider. A person decides this, and turns it on on the Settings page, which refuses on without a key,
`OPENROUTER_API_KEY` or one in `LLM_KEYS`. It looks only at posts that go through the step afterwards. To turn it off at
once, turn it off there.

The queue, attaching, publishing from it and detaching work with the setting off too: `/queue` on the admin site. With it
on, a model outage sends the sessions that have candidates there, each once, publishing none of them.

### Turning on extra.snu's Collections

The worker's image carries a browser for extra.snu, and its pod may use up to 1 GiB for it, but the schedule starts
nothing while `collection.extraSnu` is off: before each scheduled Collection the worker asks the main server
(`POST /collections/scheduled`), and starts none when it answers off or does not answer. Keep it off until the
same-event rules (`.scratch/iteration-3/P05-join-or-recruit/issues/08a-same-event-rules.md`) are deployed and
`sameEvent.titleRule` is on on the admin site's Settings page. Before that, an event posted on both SNU Now and extra.snu would show twice unless one post
links the other, and Users could gather for it in two places. Do not run `node dist/collect extra_snu` by hand before then
either: the command does not look at the setting.

Deploy the main server before the worker in the Release that brings them: the worker's message then carries `links`, and
a main server of an earlier Release refuses a message with a field it does not know.

Once they are deployed and the title rule is on, `collection.extraSnu` may be turned on. A person decides when. Check the Dockerfile's browser and the 1 GiB limit by running one Collection by hand, and watch
its memory from a second terminal while it runs. The browser closes when the Collection ends, so a reading after it says
nothing, and the numbers lag by the metrics interval:

```bash
kubectl --namespace snunow exec deployment/worker-server -- node dist/collect extra_snu
# In a second terminal, during the Collection:
watch kubectl --namespace snunow top pod --selector app=worker-server
```

Then turn it on on the Settings page; the next scheduled Collection, at 03:00 or 15:00, starts. To stop it again at
once, turn it off there: a Collection already running goes on to its end, and none starts after it. What was collected
stays.

### Following a Release

The run appears in the repository's **Actions** tab under the Release workflow, named after the tag:

1. It checks the tag's name.
2. It waits for CI's results on the tagged commit. Every CI job must have passed, in the runs at the full level: the
   tag's own push's and those of pushes to an iteration branch (`<line>/Main`), `main` or `development`. There the four
   `mobile-tests` jobs, the app's integration tests, skip their work and pass, and `main-server` runs its unit tests
   only, so a Release waits about five minutes and not for either's integration tests. A working branch's run and the merge queue's may skip work their changes cannot reach and run
   only the unit tests, and a run started by hand or by the nightly is no part of a Release, so none of these is read.
   CI runs on the tag's push too, so a tagged commit always gets results. While a job is queued or running,
   the Release waits. A failed job fails the Release before any AWS step: fix the commit through a pull request and
   release the new one.
3. It builds the target's arm64 images and pushes them to ECR, tagged with the commit and with the tag's name with `/`
   as `-`, for example `main-server-26.11.13-1`. An image already built for the commit is tagged, not built again.
4. A job for each server it deploys applies the server's target and waits until its Deployment has rolled out. A
   Deployment that does not become ready fails the run. The main and socket servers and the admin site keep their old
   pods serving then; the worker server, which uses `Recreate`, stays down until a working Release.
5. For `app` and `all`, the `release app` job publishes the bundle ([The app's bundle](#the-apps-bundle)). For `all`
   it starts only once every server job has succeeded, so a new bundle never calls a server that is not there yet; a
   failed or cancelled server job skips it.

A newer Release of a server cancels that server's running one, a newer `app` or `all` Release cancels the app's job, and
Releases of different servers deploy at once. In the cluster,
`kubectl --namespace snunow rollout status deployment/<server>` follows a rollout, and
`kubectl --namespace snunow get pods` shows the pods.

### Fixing a bad Release, and deploying an earlier one again

A bad Release is fixed with a new Release of a fixed commit.

In an emergency, an earlier Release is deployed again from the **Actions** tab: open the Release workflow, choose
**Run workflow**, pick the earlier Release's tag under **Use workflow from**, and run it. It deploys that tag's target
at the tag's commit, and puts back that commit's shared part, so its Ingresses and Redis come back too. For an `app`
tag, or an `all` tag, it publishes that commit's bundle again as the newest update, which phones take at their next
starts. Such a rollback works only within the current native build: a tag from before the latest native Release
fails the fingerprint check by design, since no installed build would take its bundle. A rollback holds until the next
publish: if an `all` Release pushed earlier finishes its servers afterwards and its commit is newer than the rolled-back
one, its bundle goes out over the rollback. Run the rollback again by hand if that happens.

Never deploy again across a migration. Migrations only move forward, so a server older than the database's schema may
fail. To see whether Releases since the earlier one brought a migration:

```bash
git diff --stat <earlier tag> <current tag> -- main-server/prisma/migrations
```

If any did, fix with a new Release instead.

### The app's bundle

The `release app` job publishes the tagged commit's JavaScript bundle for Android and iOS to the `production` channel
of EAS Update, with the tag as its message and in `EXPO_PUBLIC_RELEASE_TAG`, and the commit in
`EXPO_PUBLIC_RELEASE_COMMIT`. After the same CI gate as the servers, it first looks up the commit of the latest update
on the `production` branch. When the Release came from a pushed tag and its commit is older than that one, as when an
older `all` Release's server jobs finished after a newer Release, it does not publish: the job succeeds, and its
summary says so. A run by hand is a deliberate rollback and always publishes.

One app job runs at a time, and a newer one waits instead of cancelling the running one, since an `all` Release's app
job starts only when its servers finish. GitHub keeps one waiting job per group: a third that arrives replaces the
waiting one, which ends as cancelled. If a Release's app job was cancelled that way, run its tag again by hand.

It then computes the app's Android and iOS fingerprints and compares them with `app-version.json`
([`version` and `app-version.json`](#version-and-app-versionjson)):

- Both equal the latest native build's: it publishes.
- One differs and `version` in `mobile/app.json` is above the file's `latest`: it builds and releases the APK first
  ([Releasing it](#releasing-it)), then publishes. Until the iOS build is made by hand, no iPhone takes the update.
- One differs and `version` equals `latest`: it fails before publishing. Raise `version` and make a native Release
  ([Releasing it](#releasing-it)).
- One differs and `version` is below `latest`, a commit from before the latest native Release: it fails before
  publishing, since no installed build would take the bundle.
- The file cannot be downloaded or read: it fails.

After publishing, it checks that EAS Update published each platform under the fingerprint it computed, and fails if
not. Then it uploads the update's source maps to Sentry ([Source maps in Sentry](#source-maps-in-sentry)).

It takes the build settings ([Its settings](#its-settings)) only from these repository variables, the
Organization's developer robot token from the repository secret `EXPO_TOKEN`, and, for an APK, the Kakao key from the
repository secret `KAKAO_NATIVE_APP_KEY`. It alone has `contents: write`, to create Releases and upload their assets.

| Repository variable                    | Build setting                      |
| -------------------------------------- | ---------------------------------- |
| `PRODUCTION_APP_MAIN_SERVER_URL`       | `EXPO_PUBLIC_MAIN_SERVER_URL`      |
| `PRODUCTION_APP_SOCKET_SERVER_URL`     | `EXPO_PUBLIC_SOCKET_SERVER_URL`    |
| `PRODUCTION_APP_GOOGLE_WEB_CLIENT_ID`  | `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` |
| `PRODUCTION_APP_GOOGLE_IOS_CLIENT_ID`  | `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` |
| `PRODUCTION_APP_GOOGLE_IOS_URL_SCHEME` | `GOOGLE_IOS_URL_SCHEME`            |
| `PRODUCTION_APP_INVITE_LINK_HOST`      | `INVITE_LINK_HOST`                 |
| `PRODUCTION_APP_SENTRY_DSN`            | `EXPO_PUBLIC_SENTRY_DSN`           |
| `PRODUCTION_APP_POSTHOG_TOKEN`         | `EXPO_PUBLIC_POSTHOG_TOKEN`        |

Each must equal the native build's value: a different one changes the fingerprint or points the bundle elsewhere.
`PRODUCTION_APP_SENTRY_DSN` and `PRODUCTION_APP_POSTHOG_TOKEN` alone may be unset: the app then reports no crash, or
sends no usage data, and the Release goes on. Neither is among `fingerprint-and-decide`'s required settings, and
neither changes the fingerprint.

**`PRODUCTION_APP_POSTHOG_TOKEN` stays unset until P08 tickets 11 to 13 are on the main line; ticket 15 is where a
person sets it.** With it set, the app sends usage data to PostHog in the United States, only for a User who chose it
(mobile/README.md, "Usage data").

**`PRODUCTION_APP_SENTRY_DSN` is what turns the reports on, and it stays unset until the privacy policy's part on
crash reports and the switch in 내 정보 (P08 tickets 03 and 05) are on the main line.** The first app Release with the
variable set sends crash reports, with the User's id, to Sentry in the United States, so the policy must say so in that
same Release. P08 ticket 07 is where a person sets it.

### Source maps in Sentry

A stack from a minified bundle names only `index.android.bundle` and a column. Sentry reads it against the bundle's
source map, which the Release uploads. Sentry's Metro plugin (`mobile/metro.config.js`) gives each bundle and its map
one Debug ID, by which Sentry finds the map for a stack, so no release name has to match.

The uploads take the repository secret `SENTRY_AUTH_TOKEN` and the repository variables `SENTRY_ORG` and
`SENTRY_PROJECT`, the organisation's and the project's slugs. The `release app` job gives the three to the two steps
that upload and to no other step, by environment, never on a command line:

- **Build the APK**, on a native Release: Sentry's Gradle step (`sentry.gradle.kts`, from the Expo plugin) uploads the
  APK's own bundle and source map with `sentry-cli` as part of `./gradlew assembleRelease`. A failed upload fails the
  build, before the APK or `app-version.json` goes out.
- **Upload the update's source maps to Sentry**, after every publish: `eas update` exports the bundles with their source
  maps (`expo export --source-maps`) to `mobile/dist`, and `release.sh upload-update-sourcemaps dist` checks that each
  bundle has its map and uploads them with Sentry's script for Expo updates, `sentry-expo-upload-sourcemaps` from
  `@sentry/react-native`. The update is out by then: a failed upload fails the job with an error that says so, and the
  stacks from that update stay minified until its maps are uploaded
  ([Uploading an update's source maps by hand](#uploading-an-updates-source-maps-by-hand)).

Without `SENTRY_AUTH_TOKEN`, as in a fork, both uploads are skipped with a notice, the APK is built with
`SENTRY_DISABLE_AUTO_UPLOAD=true`, and the Release publishes as it would without Sentry. With the token but without
`SENTRY_ORG` or `SENTRY_PROJECT`, the step that would upload fails, naming the variable. The UAT's and the Dev Server's
builds get no DSN and upload nothing.

The EAS project keeps no environment variables. `--environment production` is required since eas-cli 26 and would
load any variables stored on EAS for that environment, so they must stay empty for the bundle to use only the
repository variables.

### Rotating a secret

Put the new value over the old one, then push an `all` Release of the newest reviewed commit, which writes a new
Secret and rolls every server onto it:

```bash
aws ssm put-parameter --region ap-northeast-2 --name /snunow/production/worker-token \
  --type SecureString --value "$(openssl rand -hex 32)" --overwrite
```

Until the last server has rolled out, two servers that share a token may disagree for a minute, so rotate at a quiet
time.

- **A database password** is also the role's password in the database. Run `ALTER ROLE main PASSWORD '<new>';`
  ([psql as the master user](#psql-as-the-master-user)) just before the `all` Release, with the same value as the
  parameter.
- **`initial-administrator-emails`** is read only while the database holds no Administrator. Afterwards Administrators
  register each other on the admin site.

### The AI's keys

The Assistant, the Judgement and the same-event choice call their model with one of the AI's keys, chosen by name on the
admin site's **Settings** page. The key named `default` is `/snunow/production/openrouter-api-key`. Every other key is a
parameter of its own, `/snunow/production/llm-key-<name>`, where `<name>` has only lowercase letters, digits and dashes,
such as `llm-key-anthropic` or `llm-key-team-2`. There may be none. With no key chosen, the main server uses
`default`. Why the key, and with it the provider, is chosen this way is
[ADR 0013](../../docs/adr/0013-the-ai-calls-claude-through-the-anthropic-api-or-openrouter.md). Every Release reads them all and hands the main server
one JSON object of name to key, `LLM_KEYS`, in Secret `secrets`. The deploy role reads them through its
`GetParametersByPath` call on `/snunow/production`, so Terraform does not change, and the running servers have no AWS
access. A Release fails at its secrets step, before it changes anything, when a parameter's name breaks the pattern or
its value holds whitespace, a quote or a backslash; it names the parameter and never prints the value. Every server's
Release job runs that step, so such a parameter blocks the Release of every server, not only the main server's.

**Adding a key, or replacing one's value.** The key's owner puts it in. It must be a key that has never been pasted
anywhere else, such as a chat. `read -rs` takes it without showing it or keeping it in the shell's history, and the
guard writes nothing when the value is empty:

```bash
name=anthropic
read -rs LLM_KEY
[ -n "$LLM_KEY" ] && aws ssm put-parameter --region ap-northeast-2 \
  --name "/snunow/production/llm-key-$name" --type SecureString --value "$LLM_KEY" --overwrite
unset LLM_KEY
```

Then push any Release that deploys the main server (`main-server` or `all`), as for any secret. The key then appears
among the choices on the Settings page.

**Removing a key.** Choose another key on the Settings page first, so that no answer uses the one going, then delete
its parameter and push a `main-server` or `all` Release:

```bash
aws ssm delete-parameter --region ap-northeast-2 --name /snunow/production/llm-key-anthropic
```

**Switching between keys** needs no Release: an Administrator chooses another key on the Settings page, and every
main-server pod uses it from the next minute. Only adding a key, removing one or replacing a value needs a Release.

**Switching to an Anthropic key, start to end.**

1. Make a key in the Claude Console on an account with a monthly spend limit, and put it as
   `/snunow/production/llm-key-anthropic` with the commands under "Adding a key" above (`name=anthropic`).
2. Push a `main-server` or `all` Release of the newest reviewed commit ([Releases](#releases)). The pods' start-up log
   lists the keys by name and provider, never a value.
3. On the admin site, open **Settings**, choose `anthropic (Anthropic)` for `llm.key`, and confirm. The row says
   "applies at HH:MM:00", the next minute, and then "applied".
4. Ask the Assistant one question in the app, and check that the main server's log line for it says
   `Model call with key anthropic on Anthropic: answered` ([Looking into a problem](#looking-into-a-problem)).

To go back, choose `default (OpenRouter)` the same way; no Release is needed.

## Capacity

```bash
kubectl top nodes
kubectl --namespace snunow top pods
```

The cluster's `metrics-server` add-on serves these, and Freelens shows the same numbers. Each container sets a memory
request and limit in its part, `k8s/parts/<server>/<server>.yaml`, and Redis in `k8s/parts/shared/redis.yaml`. A pod
is placed only on a node with room for its request, and a container that goes over its limit is killed and restarted:
`kubectl --namespace snunow describe pod <pod>` shows `OOMKilled` as the last state then.

A `t4g.small` node holds at most 11 pods, so the two nodes have 22 pod slots. Production fills 18 of them, two of which
are Fluent Bit's, at 32Mi each. During an `all` Release the main and socket servers and the admin site each start a
new pod before stopping an old one, which makes 21.

- **A container's memory** is raised in its part through a pull request, then a Release of that server.
- **The node size** is `node_instance_type` in `terraform/variables.tf`, `t4g.small` (2 GiB) by default, for example
  `t4g.medium` (4 GiB). Change it through a pull request, then apply at a quiet time. EKS cannot change a node group's
  instance type in place, so the apply creates a new node group before it deletes the old one: every pod restarts and
  Redis empties.
- **The node's disk** is the launch template's `volume_size` in `terraform/cluster.tf`, 40 GiB. Each node keeps the
  images of the pods it runs, and an `all` Release pulls new ones before the old ones are removed. At 20 GiB that put
  a node in DiskPressure, and the kubelet evicted its Fluent Bit pod until it had freed space. A change replaces both
  nodes ([Replacing the nodes](#replacing-the-nodes)).

## The Production APK

A native build, signed with the shared debug key. Most changes reach phones without one, as an update the app
downloads from EAS Update; a native build is needed only when the native part changes: a native dependency, a config
plugin, or `app.json`. The Release workflow builds it ([Releasing it](#releasing-it)); it is built by hand, as the
[dev APK](../deploy/README.md#adding-an-apk) is, only when CI cannot. iOS is always built by hand, by the Mac owner.

### Its settings

`mobile/.env` holds these when the APK is built by hand; the Release workflow takes them from the repository
([The app's bundle](#the-apps-bundle)):

```text
EXPO_PUBLIC_MAIN_SERVER_URL=https://api.snunow.com
EXPO_PUBLIC_SOCKET_SERVER_URL=https://api.snunow.com
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=<the main server's Google client, of type "Web application">
EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=<the Google client of type "iOS">
GOOGLE_IOS_URL_SCHEME=<the iOS client's ID reversed>
INVITE_LINK_HOST=api.snunow.com
KAKAO_NATIVE_APP_KEY=<the team's key>
EXPO_PUBLIC_RELEASE_TAG=snunow/app/26.11.13-1
EXPO_PUBLIC_RELEASE_COMMIT=<the tag's full commit>
EXPO_PUBLIC_SENTRY_DSN=<the Sentry project's DSN>
SENTRY_DISABLE_AUTO_UPLOAD=true
```

`SENTRY_DISABLE_AUTO_UPLOAD=true` skips Sentry's upload of the source map, which fails a release build without a token;
to upload it from a hand build, leave it out and give `SENTRY_AUTH_TOKEN`, `SENTRY_ORG` and `SENTRY_PROJECT` in the
environment instead ([Source maps in Sentry](#source-maps-in-sentry)).

`ANDROID_X86_64` is never set, and `UPDATE_CHANNEL` is left unset, which means `production`. The release tag and commit are the Release's own, below; 내 정보 shows them.

An update published later must be made with the same settings, and the Release workflow uses the same values. The
app takes an update only when the update's runtime version, a **fingerprint** of the native part, equals its own.
`INVITE_LINK_HOST`, `GOOGLE_IOS_URL_SCHEME`, `ANDROID_X86_64`, `UPDATE_CHANNEL` and `version` change the app's
configuration and so the fingerprint, as does any edit to a config plugin's file, comments included: an update made with any of them different reaches no installed app.
`mobile/google-services.json`, Firebase's Android settings file, is part of the native part too: its bytes are in the
fingerprint. The `EXPO_PUBLIC_*` values and the Kakao key leave the fingerprint alone, measured with
`@expo/fingerprint`, but the `EXPO_PUBLIC_*` values are baked into the JavaScript, so an update with other ones would
point the app elsewhere.

### `version` and `app-version.json`

`version` in `mobile/app.json` is raised only for a native build, never for an update. The first build with
`expo-updates` kept `1.0.0`, as the APKs installed before it have no update check that a higher number could start.

`app-version.json` describes the latest native build. The app reads it at start to offer a newer APK, and the
Release workflow to tell whether an update still fits the native build:

```json
{
  "latest": "1.0.0",
  "minimum": "1.0.0",
  "fingerprint": { "android": "<hash>", "ios": "<hash>" },
  "download": {
    "android": "https://github.com/snuhcs-course/swpp-2026-project-team-09/releases/download/snunow/app/26.11.13-1/snunow-app-26.11.13-1.apk",
    "ios": null
  }
}
```

`latest` is the build's `version`, and `minimum` the lowest version allowed to go on; raising it stops older builds
without a new one. `fingerprint` is the build's runtime versions, from `npx expo-updates fingerprint:generate` for
each platform with the settings above.

The file lives on a Release of its own, `app-version`, at a fixed address, so that it never depends on which Release
is marked Latest. It is never marked Latest itself:

```bash
gh release create app-version app-version.json --latest=false \
  --title app-version --notes 'The latest native build of the app, which the app and the Release workflow read.'
```

That was done once. A native Release replaces the file with `gh release upload app-version app-version.json --clobber`.

### Releasing it

Raise `version` in `mobile/app.json` with the native change. CI's `app-fingerprint` job runs the Release workflow's
decision on every push: it fails when the native part changed and `version` did not, and passes with a notice when
`version` was raised. A commit from before the latest native Release, such as a branch not yet rebased, passes with a
notice to rebase; its app job would still refuse to publish. The Release gate waits for `app-fingerprint` as for every
CI job, so a commit whose native part changed without a raised `version` cannot be released at all, servers included,
which is intended. Then tag the commit as an `app` Release, `snunow/app/YY.MM.DD-N`, where N is the app's order
that day; an `all` Release does the same.

Its `release app` job finds that the fingerprint changed and `version` was raised, and before publishing the bundle:

1. builds the APK as the hand build does (`CI=1 pnpm expo prebuild --platform android --no-install`, then
   `./gradlew assembleRelease` with JDK 21 and the runner's Android SDK), with the build settings from the repository
   variables and the Kakao key from the repository secret `KAKAO_NATIVE_APP_KEY`; with `SENTRY_AUTH_TOKEN`, the build
   uploads its bundle's source map to Sentry ([Source maps in Sentry](#source-maps-in-sentry));
2. checks that the APK embeds the computed Android fingerprint (`assets/fingerprint`) and is signed by the shared debug
   key (SHA-256 `fac61745…3b9c`), so that it installs over the builds on phones;
3. attaches it, named after the tag with `/` as `-`, to the tag's GitHub Release, creating the Release if there is
   none;
4. replaces `app-version.json` with the new `version` as `latest`, the old `minimum`, both fingerprints, and the APK's
   address.

A failed step stops the job, and nothing after it happens. The run's summary gives the APK's address. Testers open the
release page in a phone's browser and install the APK from it; an older build offers it at its next start, once
GitHub serves the new `app-version.json`, a few minutes later. The iOS build for the same commit is still made by
hand.

When CI cannot build, the job fails and publishes nothing. Build the APK by hand from the tagged commit with the
settings above, attach it, and replace `app-version.json`, written by `release.sh app-version-json` from the old file
and the fingerprints CI computed for the commit; then run the Release workflow again by hand on the tag, which now
finds the native part built and publishes the bundle:

```bash
cp mobile/android/app/build/outputs/apk/release/app-release.apk snunow-app-26.11.13-1.apk
gh release create snunow/app/26.11.13-1 snunow-app-26.11.13-1.apk --verify-tag \
  --title snunow/app/26.11.13-1 --notes 'The app for Production, at https://api.snunow.com.'
curl --fail --location --remote-name \
  https://github.com/snuhcs-course/swpp-2026-project-team-09/releases/download/app-version/app-version.json
mkdir new
.github/release/release.sh app-version-json <version> <android fingerprint> <ios fingerprint> \
  https://github.com/snuhcs-course/swpp-2026-project-team-09/releases/download/snunow/app/26.11.13-1/snunow-app-26.11.13-1.apk \
  app-version.json >new/app-version.json
gh release upload app-version new/app-version.json --clobber
```

### Publishing an update by hand

Only when the Release workflow cannot, such as while EAS or GitHub Actions is down, an update is published from
`mobile/` with the settings above, the update's own tag and commit in the two `EXPO_PUBLIC_RELEASE_*` values, and the
Organization's developer robot token as `EXPO_TOKEN`:

```bash
eas update --channel production --environment production --platform all --message snunow/app/26.11.14-1
```

`--environment` is required in a non-interactive run since eas-cli 26. The project keeps no variables on EAS, so it
adds nothing, and the settings come from `mobile/.env`.

An installed app downloads it the next time it starts and runs it from the start after that. Its source maps are then
uploaded as below.

### Uploading an update's source maps by hand

When the Release's step **Upload the update's source maps to Sentry** fails, the update is already out, and the stacks
from it stay minified until its maps reach Sentry.

The simplest way is **Re-run failed jobs** on the run, once Sentry answers again. The `release app` job runs again with
the same tag: its ordering check finds this commit's bundle published and publishes it again, as a new update that
phones take at their next start, and uploads that update's maps. If a newer commit's bundle has been published since,
the check skips instead, and nothing is uploaded: upload by hand.

By hand, from `mobile/` at the tagged commit with `pnpm install` done and the settings of
[Publishing an update by hand](#publishing-an-update-by-hand) in `mobile/.env`, `EXPO_PUBLIC_SENTRY_DSN` among them:
export the bundles as `eas update` did, put the three Sentry settings in the environment without typing the token on
the command line, and upload:

```bash
npx expo export --output-dir dist --source-maps --platform ios --platform android --clear
read -rs SENTRY_AUTH_TOKEN && export SENTRY_AUTH_TOKEN
export SENTRY_ORG=<the organisation's slug> SENTRY_PROJECT=<the project's slug>
../.github/release/release.sh upload-update-sourcemaps dist
```

A bundle exported again from the same commit with the same settings is expected to be the same bundle, with the same
Debug ID, so its map serves the published update's stacks. Check it on the update's next error: Sentry names a source
file of ours, not `index.android.bundle`. If it does not, publish the bundle again by hand and upload that update's
`dist` the same way.

## The Production iOS build

The iOS counterpart of the APK, built and installed by the Mac owner with Xcode, on an iPhone or, without one, on the
simulator. It is not distributed, through TestFlight or otherwise, so `download.ios` in `app-version.json` is `null`.
It takes the same bundles from EAS Update as the APK. It has no push entitlement: `mobile/plugins/ios-without-push.ts`
removes `aps-environment`, which a free team cannot sign, so the iOS build receives no push. The Mac's tools, and why
the checkout stays out of iCloud Drive, are in [mobile/README.md](../../mobile/README.md), "Build the app for iOS".

### The iOS build's settings

`mobile/.env` holds the same settings as the APK's ([Its settings](#its-settings)) and the Release workflow's
([The app's bundle](#the-apps-bundle)):

- `EXPO_PUBLIC_MAIN_SERVER_URL` and `EXPO_PUBLIC_SOCKET_SERVER_URL`, both `https://api.snunow.com`;
- `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` and `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`, the Google web and iOS client IDs;
- `GOOGLE_IOS_URL_SCHEME`, the iOS client's ID reversed;
- `INVITE_LINK_HOST=api.snunow.com`;
- `KAKAO_NATIVE_APP_KEY`, the team's key;
- `EXPO_PUBLIC_RELEASE_TAG` and `EXPO_PUBLIC_RELEASE_COMMIT`, the tag and full commit of the Release built.

`ANDROID_X86_64` is never set, and `UPDATE_CHANNEL` is left unset. A value other than CI's either changes the
fingerprint, and the build then takes no update, or is baked into the JavaScript and points the app elsewhere.

### Building it

Build the commit of an `app` or `all` Release, normally the newest, with Node.js 24 and pnpm 12.6.0. From `mobile/`:

```bash
git checkout snunow/app/26.11.13-1
pnpm install --frozen-lockfile
CI=1 pnpm expo prebuild --platform ios
open ios/*.xcworkspace
```

The checkout must sit at a path without spaces: expo-constants' "Generate app.config" build phase fails on one, and a
symlink does not help, since Xcode resolves it.

`prebuild` generates the iOS project in `ios/` and installs its pods; `CI=1` keeps it from asking questions. Before
building, tell Xcode which Node to use. Its "Generate updates resources" phase runs `node` from `PATH` to read the app's
configuration, and Xcode's `PATH` usually lacks Homebrew. When that fails, the phase only logs `Cannot get Expo
config…`, and the build succeeds with a fingerprint computed without the configuration. One build embedded `6d3e9ef3…`
instead of `ffd1bd8f…` this way, and took no update. In `mobile/ios/.xcode.env.local`, with the path of your Node 24:

```bash
export PATH=/opt/homebrew/opt/node@24/bin:$PATH
export NODE_BINARY=/opt/homebrew/opt/node@24/bin/node
export SENTRY_DISABLE_AUTO_UPLOAD=true
```

The last line keeps Sentry's build phases from uploading the source map and the dSYM files: without it a Release
build fails for want of Sentry's token, and an `export` in a terminal does not reach Xcode's build phases. P08 ticket 08
replaces it with the upload.

Then, in Xcode:

1. Under the target's **Signing & Capabilities**, choose a team. A free Apple ID's Personal Team works.
2. Under **Product > Scheme > Edit Scheme… > Run > Build Configuration**, choose **Release**. `expo-updates` is off in
   a Debug build, which loads its JavaScript from the development server instead.
3. Choose the iPhone, or a simulator if there is none, and run.

**Change nothing in `mobile/app.json`, the bundle identifier included, to make signing work.** Any change there changes
the fingerprint, and the build would take no update. If Xcode says the bundle identifier `com.bonnieandclaude.snunow`
is not available to a free team, stop and report it.

A free account's build stops opening 7 days after it was signed; build and install it again then. A free account also
installs at most 3 apps of its own on a device.

Without an iPhone, a Release build for the simulator needs no team and has no 7-day limit: choose a simulator in step 3
and skip step 1.

### The iOS fingerprint

CI computes the iOS fingerprint on Linux, and the Mac build must have the same one. On the Mac, from `mobile/`, with
the same `.env`:

```bash
set -a; . ./.env; set +a
npx expo-updates fingerprint:generate --platform ios
curl -sL https://github.com/snuhcs-course/swpp-2026-project-team-09/releases/download/app-version/app-version.json
```

The hash the second line prints must equal `fingerprint.ios` in the file the third prints. If it differs, report it:
whoever maintains the Releases then writes the Mac build's hash into `fingerprint.ios` and replaces the file with
`gh release upload app-version app-version.json --clobber`.

`fingerprint:generate` is a check made before building. The build computes its own fingerprint during an Xcode build
phase, after `prebuild` has made `ios/`, and the real proof is an update arriving. If the hashes match but no update
arrives, compare the fingerprint the built app carries, in `SNUNow.app/EXUpdates.bundle/fingerprint`: in Xcode,
**Product > Show Build Folder in Finder**, then open the `.app` with **Show Package Contents**. A different hash there
usually means the Node problem above.

On iOS, 업데이트가 필요합니다 has no 업데이트 하기, since `download.ios` is `null`: it only asks the User to install the
new version.

## Moving to account B

Only if the money runs short, and at a quiet time, not during user testing or the beta. Account B's names are A's with
`account-b` for `account-a`.

Sign in to B under a profile of its own, and keep the default profile on A. From here the shell runs with B's
profile. Commands for A name `--profile default`, or, for Terraform and kubectl, run after `unset AWS_PROFILE`. The
context `snunow-production-b` keeps B's profile by itself. The commands run in `infra/production/terraform`:

```bash
aws login --profile account-b
export AWS_PROFILE=account-b
aws eks update-kubeconfig --name snunow --region ap-northeast-2 --alias snunow-production-b --profile account-b
```

1. **B's account and files.** B's owner switches B to the Paid plan and creates the team members' IAM users in B. In
   B, create the state bucket `snunow-terraform-state-account-b` ([Creating the state
   bucket](#creating-the-state-bucket)). Add `terraform/account-b.s3.tfbackend`, A's file with B's bucket, through a
   pull request. Write `account-b.tfvars` from the example, with B's IAM users, `holds_zone = false`, and
   `enable_dns_records = false`, and put its copy in B's bucket.
2. **B's apply.** `-reconfigure` points the folder at B's state without copying A's into it; never answer `yes` to a
   question about copying state.

   ```bash
   terraform init -reconfigure -backend-config=account-b.s3.tfbackend
   terraform apply -var-file=account-b.tfvars -target=kubernetes_namespace_v1.logging
   aws eks update-kubeconfig --name snunow --region ap-northeast-2 --alias snunow-production-b --profile account-b
   read -rs SLACK_WEBHOOK_MAIN_SERVER
   read -rs SLACK_WEBHOOK_WORKER_SERVER
   read -rs SLACK_WEBHOOK_SOCKET_SERVER
   [ -n "$SLACK_WEBHOOK_MAIN_SERVER" ] && [ -n "$SLACK_WEBHOOK_WORKER_SERVER" ] && [ -n "$SLACK_WEBHOOK_SOCKET_SERVER" ] &&
     kubectl --context snunow-production-b --namespace logging create secret generic slack-webhooks \
       --from-file=main-server=<(printf '%s' "$SLACK_WEBHOOK_MAIN_SERVER") \
       --from-file=worker-server=<(printf '%s' "$SLACK_WEBHOOK_WORKER_SERVER") \
       --from-file=socket-server=<(printf '%s' "$SLACK_WEBHOOK_SOCKET_SERVER")
   unset SLACK_WEBHOOK_MAIN_SERVER SLACK_WEBHOOK_WORKER_SERVER SLACK_WEBHOOK_SOCKET_SERVER
   terraform apply -var-file=account-b.tfvars
   terraform output certificate_validation_records
   ```

   The Slack webhooks' Secret goes in between, as in [First setup](#first-setup), step 2; the same webhook works from
   either account.

   B's apply requests the certificate without waiting for it, creates B's budget, whose addresses verify their emails
   as in A, and outputs a validation record for each of `api.snunow.com` and `admin.snunow.com`. Add both to A's zone,
   with each record's `name` and `value` from the output, and wait until B's certificate is issued:

   ```bash
   ZONE_ID=$(aws route53 list-hosted-zones-by-name --profile default --dns-name snunow.com \
     --query 'HostedZones[0].Id' --output text)
   aws route53 change-resource-record-sets --profile default --hosted-zone-id "$ZONE_ID" --change-batch '{"Changes": [{
     "Action": "UPSERT", "ResourceRecordSet": {"Name": "<name>", "Type": "CNAME", "TTL": 300,
     "ResourceRecords": [{"Value": "<value>"}]}}]}'

   CERTIFICATE_ARN=$(aws acm list-certificates --region ap-northeast-2 \
     --query "CertificateSummaryList[?DomainName=='api.snunow.com'].CertificateArn" --output text)
   aws acm wait certificate-validated --region ap-northeast-2 --certificate-arn "$CERTIFICATE_ARN"
   ```

   The two validation records stay in A's zone after the move: ACM renews B's certificate through them.

3. **The records' TTL.** Nothing to change. `api` and `admin` are alias records to the ALB, and an alias record to an
   AWS resource has no TTL of its own: Route 53 answers with the resource's, and a load balancer's DNS entry has a TTL
   of 60 seconds (AWS's [Route 53][alias-ttl] and [Elastic Load Balancing][elb-ttl] guides). So resolvers already
   forget the old address within a minute of step 7.
4. **The parameters.** Copy every parameter under `/snunow/production/` from A to B:

   ```bash
   for name in $(aws ssm get-parameters-by-path --profile default --region ap-northeast-2 \
       --path /snunow/production --query 'Parameters[].Name' --output text); do
     type=$(aws ssm get-parameter --profile default --region ap-northeast-2 --name "$name" \
       --query Parameter.Type --output text)
     value=$(aws ssm get-parameter --profile default --region ap-northeast-2 --name "$name" \
       --with-decryption --query Parameter.Value --output text)
     aws ssm put-parameter --region ap-northeast-2 --name "$name" --type "$type" --value="$value" --overwrite
   done
   aws ssm get-parameters-by-path --region ap-northeast-2 --path /snunow/production --query 'Parameters[].Name'
   ```

   The last command lists the seven parameters in B, any `llm-key-<name>` parameters, and the crash alerts' two and
   PostHog's token if they are set ([Crash alerts in Slack](#crash-alerts-in-slack),
   [Usage data in PostHog](#usage-data-in-posthog)). A's stay as they are.

5. **B's first Release.** With `kubectx snunow-production-b`, [prepare B's database](#preparing-a-new-database),
   leaving out its first command, which would point `snunow-production` at B. Its `--overwrite` puts B's new database
   passwords over the copied ones. Set the repository variables to B's outputs
   ([First setup](#first-setup), step 4). From then on every Release deploys to B. Push an `all` Release, which
   deploys all four servers to B at one commit and makes B's ALB. Once it has rolled out, stop B's servers:

   ```bash
   kubectl --context snunow-production-b --namespace snunow scale deployment \
     main-server socket-server worker-server admin --replicas=0
   ```

6. **The data.** The app is down for 10 to 30 minutes from here, and no write is lost. Stop A's servers, and dump A's
   database from a `postgres:18` pod in A's cluster:

   ```bash
   unset AWS_PROFILE
   terraform init -reconfigure -backend-config=account-a.s3.tfbackend
   kubectl --context snunow-production --namespace snunow scale deployment \
     main-server socket-server worker-server admin --replicas=0
   kubectl --context snunow-production --namespace snunow run dump --restart=Never --image=postgres:18 \
     --labels=database-client=true \
     --env=PGHOST="$(terraform output -raw database_endpoint)" \
     --env=PGUSER="$(terraform output -raw database_master_username)" \
     --env=PGPASSWORD="$(terraform output -raw database_master_password)" \
     --env=PGSSLMODE=require --command -- sleep infinity
   kubectl --context snunow-production --namespace snunow wait --for=condition=Ready pod/dump
   kubectl --context snunow-production --namespace snunow exec dump -- pg_dump -Fc --dbname=main --file=/tmp/main.dump
   kubectl --context snunow-production --namespace snunow cp dump:/tmp/main.dump main.dump
   kubectl --context snunow-production --namespace snunow delete pod dump
   ```

   Copy the dumps into a pod in B's cluster. There, drop the database that B's first Release migrated and seeded,
   and restore A's in its place. `--create` makes the database again with its owner and settings from the dump:

   ```bash
   export AWS_PROFILE=account-b
   terraform init -reconfigure -backend-config=account-b.s3.tfbackend
   kubectl --context snunow-production-b --namespace snunow run restore --restart=Never --image=postgres:18 \
     --labels=database-client=true \
     --env=PGHOST="$(terraform output -raw database_endpoint)" \
     --env=PGUSER="$(terraform output -raw database_master_username)" \
     --env=PGPASSWORD="$(terraform output -raw database_master_password)" \
     --env=PGSSLMODE=require --command -- sleep infinity
   kubectl --context snunow-production-b --namespace snunow wait --for=condition=Ready pod/restore
   kubectl --context snunow-production-b --namespace snunow cp main.dump restore:/tmp/main.dump
   kubectl --context snunow-production-b --namespace snunow exec restore -- \
     psql --dbname=postgres --command='DROP DATABASE main'
   kubectl --context snunow-production-b --namespace snunow exec restore -- \
     pg_restore --create --exit-on-error --dbname=postgres /tmp/main.dump
   kubectl --context snunow-production-b --namespace snunow delete pod restore
   rm main.dump
   ```

   A restore that stops at an error leaves A's data untouched: drop the database again and repeat the restore. Then
   start B's servers:

   ```bash
   kubectl --context snunow-production-b --namespace snunow scale deployment main-server socket-server --replicas=2
   kubectl --context snunow-production-b --namespace snunow scale deployment \
     worker-server admin --replicas=1
   ```

7. **The records.** In A's zone, point `api` and `admin` at B's ALB. With the two validation records, the move edits
   four records by hand. For an ALB in another account, Route 53 needs its DNS name with `dualstack.` in front:

   ```bash
   ZONE_ID=$(aws route53 list-hosted-zones-by-name --profile default --dns-name snunow.com \
     --query 'HostedZones[0].Id' --output text)
   LB_HOST=$(kubectl --context snunow-production-b --namespace snunow get ingress api \
     --output jsonpath='{.status.loadBalancer.ingress[0].hostname}')
   LB_ZONE_ID=$(aws elbv2 describe-load-balancers --region ap-northeast-2 \
     --query "LoadBalancers[?DNSName=='$LB_HOST'].CanonicalHostedZoneId" --output text)
   for host in api admin; do
     aws route53 change-resource-record-sets --profile default --hosted-zone-id "$ZONE_ID" --change-batch "{
       \"Changes\": [{\"Action\": \"UPSERT\", \"ResourceRecordSet\": {\"Name\": \"$host.snunow.com\", \"Type\": \"A\",
       \"AliasTarget\": {\"HostedZoneId\": \"$LB_ZONE_ID\", \"DNSName\": \"dualstack.$LB_HOST\",
       \"EvaluateTargetHealth\": true}}}]}"
   done
   ```

   Within a minute, `https://api.snunow.com/health/ready` answers from B.

8. **A's teardown.** Take the two records out of A's state, so that the destroy leaves them, delete A's Ingresses, and
   destroy. `enable_dns_records=false` stops the records' lookup, which finds no ALB once the Ingresses are gone:

   ```bash
   unset AWS_PROFILE
   terraform init -reconfigure -backend-config=account-a.s3.tfbackend
   terraform state rm 'aws_route53_record.ingress["api"]' 'aws_route53_record.ingress["admin"]'
   kubectl --context snunow-production --namespace snunow delete ingress api admin
   terraform destroy -var-file=account-a.tfvars -var enable_dns_records=false
   ```

   The hosted zone, the domain, and A's parameters stay. Account A stays open, because closing it deletes the domain,
   and its owner edits the zone from then on.

Sessions live in the database, and the access-token keys stay the same because the parameters are copied, so Users
stay signed in. Redis starts empty, as after any restart.

Afterwards each team member signs the default profile in to B, answering `y` when `aws login` asks to switch it, and
points `snunow-production` at B's cluster:

```bash
unset AWS_PROFILE
aws login
aws eks update-kubeconfig --name snunow --region ap-northeast-2 --alias snunow-production
terraform init -reconfigure -backend-config=account-b.s3.tfbackend
```

From then on, the runbook's `account-a` names read `account-b`.

[alias-ttl]: https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/resource-record-sets-choosing-alias-non-alias.html
[elb-ttl]: https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/how-elastic-load-balancing-works.html#request-routing

## Tearing down

Delete the Ingresses before `terraform destroy`. The load balancer controller deletes the ALB only while it runs, and
the destroy removes the controller, so an ALB left behind keeps billing. `kubectl delete` returns once the controller
has deleted the ALB. `enable_dns_records=false` stops the records' lookup, which finds no ALB by then; the destroy
deletes the records either way.

In `infra/production/terraform`, with kubectl on `snunow-production`:

```bash
kubectl --namespace snunow delete ingress api admin
terraform destroy -var-file=account-a.tfvars -var enable_dns_records=false
```

The database's final snapshot, the parameters, the state bucket, the hosted zone, the domain, and the IAM users stay.

## What CI does not cover

CI checks Terraform's format and validity and runs the Fluent Bit pipeline in Docker (the `terraform` job), renders
all six Kustomize targets (the `manifests` job), runs the admin site's tests, its health routes among them, and runs
the servers' and the flows' tests. What reaches AWS is checked by hand instead, in
[ticket 08 of A01](../../.scratch/iteration-2/A01-aws-production/issues/08-first-setup-and-checks-by-hand.md):

- The first setup, and the first Release's OIDC token against the deploy role's trust.
- `api.snunow.com` and `admin.snunow.com` resolving to the ALB with a valid certificate.
- From a phone off the campus network: `/health/ready`, sign-in, a walking route, an Assistant answer, and a WebSocket
  open for more than three minutes.
- From a laptop outside AWS: `/admin/administrators` and `/ADMIN/administrators` answering 404 on `api.snunow.com`,
  and the admin site signing an Administrator in and publishing a Global Event.
- Every Source's Collection from AWS's addresses.
- Each team member's access, with kubectl and with Freelens or Lens.
- The NetworkPolicies: every server, Redis, and the database Job working under them, and a pod without the
  `database-client` label failing to reach the database.
- Releases: one server's Release without a failed request and without touching the others, a commit whose CI fails
  not deploying, a malformed name failing at the name check, and an app tag starting no Release.
- Memory after the first week, from `kubectl top`.
- The budget's first alert reaching the team.
