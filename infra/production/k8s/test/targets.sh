#!/usr/bin/env bash
################################################################################
# AI-generated with Claude
#
# 2026-10-22  Opus 5.5   prompted by fyoon46
# 2026-11-15  Opus 5.5   prompted by AhnJinYoung
# 2026-11-20  Opus 5.5   prompted by Jaehyun0320
# 2026-11-23  Opus 5.5   prompted by TaeHyun79
# 2026-11-24  Opus 5.5   prompted by AhnJinYoung
# 2026-11-26  Opus 5.5   prompted by AhnJinYoung
# 2026-12-04  Opus 5.5   prompted by fyoon46
################################################################################

# Renders each target with stand-in secrets, as a Release would, and checks the objects that the cluster would receive.
# Needs kubectl, jq, and rsync, and reaches no cluster.
set -euo pipefail

k8s=$(cd "$(dirname "$0")/.." && pwd)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
export KUBECONFIG=/dev/null

servers=(main-server socket-server worker-server admin)
targets=("${servers[@]}" all)
failures=0

check() {
  local name=$1
  shift
  if "$@"; then
    echo "ok: $name"
  else
    echo "not ok: $name"
    failures=$((failures + 1))
  fi
}

servers_of() {
  if [[ $1 == all ]]; then printf '%s\n' "${servers[@]}"; else echo "$1"; fi
}

# A copy of the manifests without any real secrets, with stand-ins where the Release workflow writes them.
copy_manifests() {
  mkdir -p "$1"
  rsync -a --exclude secrets/ "$k8s/" "$1/"
  local secrets=$1/parts/shared/secrets
  mkdir -p "$secrets"
  cat >"$secrets/secrets.env" <<'EOF'
MAIN_DATABASE_URL=postgresql://main:stand-in@database.example:5432/main?sslmode=verify-full
WORKER_TOKEN=stand-in
KAKAO_REST_API_KEY=stand-in
OPENROUTER_API_KEY=stand-in
LLM_KEYS={"anthropic":"stand-in","team-2":"stand-in-2"}
INITIAL_ADMINISTRATOR_EMAILS=stand-in@example.com
SENTRY_WEBHOOK_SECRET=
APP_CRASH_SLACK_WEBHOOK=https://hooks.slack.invalid/T/B/x
POSTHOG_PROJECT_TOKEN=
EOF
  echo stand-in >"$secrets/access-token-private-key.pem"
  echo stand-in >"$secrets/access-token-public-key.pem"
}

# The render as a JSON array. An empty local patch makes kubectl print the objects unchanged, as JSON.
render() {
  kubectl kustomize "$1" |
    kubectl patch --local --type merge --patch '{}' --filename - --output json |
    jq --slurp .
}

renders() {
  render "$work/plain/targets/$1" >"$work/$1.json"
}

# Kind/name of each object, with the generators' content hash shown as HASH.
holds_shared_and_own_objects() {
  local expected=(ConfigMap/settings-HASH Secret/secrets-HASH Ingress/api Ingress/admin Deployment/redis Service/redis
    NetworkPolicy/default-deny NetworkPolicy/dns NetworkPolicy/redis NetworkPolicy/database-client
    NetworkPolicy/database-setup)
  local server
  for server in $(servers_of "$1"); do
    expected+=("Deployment/$server" "Service/$server" "NetworkPolicy/$server")
  done
  diff <(printf '%s\n' "${expected[@]}" | sort) \
    <(jq -r '.[] | "\(.kind)/\(.metadata.name)" |
      sub("^(?<id>ConfigMap/settings|Secret/secrets)-[a-z0-9]{10}$"; "\(.id)-HASH")' "$work/$1.json" | sort)
}

# Each image set in the target's kustomization, as `kustomize edit set image <server>=<registry>/<server>:<tag>` sets it.
sets_own_images() {
  local kustomization=$work/images/targets/$1/kustomization.yaml server
  {
    echo images:
    for server in $(servers_of "$1"); do
      printf -- '  - name: %s\n    newName: registry.example/%s\n    newTag: 0123abc\n' "$server" "$server"
    done
  } >>"$kustomization"
  diff <({
    for server in $(servers_of "$1"); do echo "$server registry.example/$server:0123abc"; done
    echo 'redis redis:8'
  } | sort) \
    <(render "$(dirname "$kustomization")" |
      jq -r '.[] | select(.kind == "Deployment") | .metadata.name as $deployment |
        .spec.template.spec.containers[] | "\($deployment) \(.image)"' | sort)
}

# The ConfigMap's and the Secret's names, and every name the containers refer to, as "kind name" lines.
generated_names() {
  jq -r '(.[] | select(.kind == "ConfigMap" or .kind == "Secret") | "\(.kind) \(.metadata.name)"),
    (.. | .configMapKeyRef? // empty | "ConfigMap \(.name)"),
    (.. | .secretKeyRef? // empty | "Secret \(.name)")' "$work/$1.json" | sort -u
}

refers_only_to_own_generated_objects() {
  [[ $(generated_names "$1" | wc -l) -eq 2 ]]
}

names_generated_objects_as_all_does() {
  diff <(generated_names all) <(generated_names "$1")
}

# The deploy role's rights stop at the namespace.
holds_only_objects_in_snunow() {
  jq -e 'all(.[]; .metadata.namespace == "snunow")' "$work/$1.json" >/dev/null
}

# The main server's AI keys: OPENROUTER_API_KEY and LLM_KEYS from the Secret, under the names it reads, and LLM_KEYS's
# JSON kept as release.sh writes it.
passes_the_ai_keys() {
  jq -e '(.[] | select(.kind == "Secret") | .data) as $secrets
    | [.[] | select(.kind == "Deployment" and .metadata.name == "main-server")
        | .spec.template.spec.containers[] | select(.name == "main-server") | .env[]
        | {key: .name, value: .valueFrom.secretKeyRef}] | from_entries as $env
    | ($secrets.OPENROUTER_API_KEY | @base64d) == "stand-in"
      and ($secrets.LLM_KEYS | @base64d | fromjson) == {"anthropic": "stand-in", "team-2": "stand-in-2"}
      and ($env | all(
        (.OPENROUTER_API_KEY.key == "OPENROUTER_API_KEY" and (.OPENROUTER_API_KEY.name | startswith("secrets-"))),
        (.LLM_KEYS.key == "LLM_KEYS" and (.LLM_KEYS.name | startswith("secrets-")))
      ; .))' "$work/$1.json" >/dev/null
}

# The crash alerts' secret and webhook (main-server README: Crash alerts from Sentry): from the Secret, under the names
# the main server reads. One whose parameter is absent is still a key, empty, as release.sh writes it: a pod whose
# secretKeyRef names a missing key does not start.
passes_the_crash_alert_secrets() {
  jq -e '(.[] | select(.kind == "Secret") | .data) as $secrets
    | [.[] | select(.kind == "Deployment" and .metadata.name == "main-server")
        | .spec.template.spec.containers[] | select(.name == "main-server") | .env[]
        | {key: .name, value: .valueFrom.secretKeyRef}] | from_entries as $env
    | $secrets.SENTRY_WEBHOOK_SECRET == ""
      and ($secrets.APP_CRASH_SLACK_WEBHOOK | @base64d) == "https://hooks.slack.invalid/T/B/x"
      and ($env | all(
        (.SENTRY_WEBHOOK_SECRET.key == "SENTRY_WEBHOOK_SECRET" and (.SENTRY_WEBHOOK_SECRET.name | startswith("secrets-"))),
        (.APP_CRASH_SLACK_WEBHOOK.key == "APP_CRASH_SLACK_WEBHOOK"
          and (.APP_CRASH_SLACK_WEBHOOK.name | startswith("secrets-")))
      ; .))' "$work/$1.json" >/dev/null
}

# The PostHog project's token (main-server README: Usage data), from the Secret under the name the main server reads.
# $1 the target, $2 the value the stand-in secrets.env holds: empty as release.sh writes an absent parameter, or a token.
passes_the_posthog_token() {
  jq -e --arg token "$2" '(.[] | select(.kind == "Secret") | .data.POSTHOG_PROJECT_TOKEN) as $stored
    | [.[] | select(.kind == "Deployment" and .metadata.name == "main-server")
        | .spec.template.spec.containers[] | select(.name == "main-server") | .env[]
        | select(.name == "POSTHOG_PROJECT_TOKEN") | .valueFrom.secretKeyRef] as $refs
    | $stored != null and ($stored | @base64d) == $token
      and ($refs | length) == 1 and $refs[0].key == "POSTHOG_PROJECT_TOKEN" and ($refs[0].name | startswith("secrets-"))
    ' "$work/$1.json" >/dev/null
}

# The same with a token stored: the parameter present, in a copy of its own.
renders_with_a_posthog_token() {
  copy_manifests "$work/posthog"
  # Written through a copy, as BSD sed on macOS takes no -i without a suffix.
  local secrets="$work/posthog/parts/shared/secrets/secrets.env"
  sed 's/^POSTHOG_PROJECT_TOKEN=$/POSTHOG_PROJECT_TOKEN=phc_standIn/' "$secrets" >"$secrets.new" && mv "$secrets.new" "$secrets"
  render "$work/posthog/targets/main-server" >"$work/posthog.json" && passes_the_posthog_token posthog phc_standIn
}

# The main server prints one JSON line per log entry, which Fluent Bit reads (main-server README: Logging).
# $1 the target, $2 the server whose Deployment it checks.
logs_json() {
  jq -e --arg server "$2" '[.[] | select(.kind == "Deployment" and .metadata.name == $server)
    | .spec.template.spec.containers[] | select(.name == $server) | .env[]
    | select(.name == "LOG_FORMAT") | .value] == ["json"]' "$work/$1.json" >/dev/null
}

ignored_by_git() {
  git -C "$k8s" check-ignore --quiet "$1"
}

# The endpoints besides the Deployments and the database Job: the runbook's psql pod and the P3009 copy, which carry
# database-client=true, the addresses that network.tf gives the public and database subnets, and one address in each
# place that nothing may reach. EKS gives the Services addresses in 10.100.0.0/16 or 172.20.0.0/16, and the VPC CNI
# matches a connection to a Service by that address, such as the API server's at .1 on 443.
others='[
  {"name": "psql", "namespace": "snunow", "labels": {"database-client": "true"}},
  {"name": "the P3009 copy", "namespace": "snunow", "labels": {"database-client": "true"}},
  {"name": "a pod without a label", "namespace": "snunow", "labels": {"run": "shell"}, "ports": [[8080, "TCP"]]},
  {"name": "a pod in kube-system", "namespace": "kube-system", "labels": {"k8s-app": "metrics-server"}},
  {"name": "CoreDNS", "namespace": "kube-system", "labels": {"k8s-app": "kube-dns"}, "ports": [[53, "UDP"], [53, "TCP"]]},
  {"name": "the load balancer", "ip": "10.0.16.100"},
  {"name": "the database in zone a", "ip": "10.0.128.50", "ports": [[5432, "TCP"]]},
  {"name": "the database in zone c", "ip": "10.0.129.50", "ports": [[5432, "TCP"]]},
  {"name": "another address in the VPC", "ip": "10.0.64.10", "ports": [[443, "TCP"], [5432, "TCP"]]},
  {"name": "the internet", "ip": "203.0.113.10", "ports": [[443, "TCP"], [80, "TCP"]]},
  {"name": "instance metadata", "ip": "169.254.169.254", "ports": [[80, "TCP"]]},
  {"name": "a Service in 10.100.0.0/16", "ip": "10.100.0.1", "ports": [[443, "TCP"]]},
  {"name": "a Service in 172.20.0.0/16", "ip": "172.20.0.1", "ports": [[443, "TCP"]]}
]'

# The connections in allowed-connections.txt, and no other, among every pair of endpoints.
allows_only_the_listed_connections() {
  diff <(grep -v -e '^#' -e '^$' "$k8s/test/allowed-connections.txt" | sort) \
    <(jq -r --slurpfile job "$work/database-setup.json" --argjson others "$others" -f "$k8s/test/allows.jq" \
      "$work/$1.json" | sort)
}

# Each policy in a server's target is the same object as in all.
holds_the_policies_of_all() {
  jq -e --slurpfile all "$work/all.json" \
    'all(.[] | select(.kind == "NetworkPolicy"); . as $policy | any($all[0][]; . == $policy))' "$work/$1.json" >/dev/null
}

# The VPC CNI matches a connection made through a Service only when the Service's port is its pods' container port.
serves_on_container_ports() {
  jq -e '[.[] | select(.kind == "Deployment")] as $deployments
    | all(.[] | select(.kind == "Service"); . as $service
      | all(.spec.ports[]; . as $port
        | [$deployments[]
            | select(.spec.template.metadata.labels as $labels
                | all($service.spec.selector | to_entries[]; $labels[.key] == .value))
            | .spec.template.spec.containers[].ports[]
            | select(.name == $port.targetPort or .containerPort == $port.targetPort) | .containerPort]
        | length > 0 and all(.[]; . == $port.port)))' "$work/$1.json" >/dev/null
}

copy_manifests "$work/plain"
copy_manifests "$work/images"

for target in "${targets[@]}"; do
  check "$target renders" renders "$target"
done
for target in "${targets[@]}"; do
  check "$target holds the shared objects and its servers' Deployments and Services" holds_shared_and_own_objects "$target"
  check "$target sets its servers' images and leaves redis:8" sets_own_images "$target"
  check "$target refers only to its ConfigMap and its Secret" refers_only_to_own_generated_objects "$target"
  check "$target holds only objects in snunow" holds_only_objects_in_snunow "$target"
done
for target in "${servers[@]}"; do
  check "$target names its ConfigMap and Secret as all does" names_generated_objects_as_all_does "$target"
  check "$target holds the same policies as all" holds_the_policies_of_all "$target"
done
kubectl patch --local --type merge --patch '{}' --filename "$k8s/database-setup.yaml" --output json \
  >"$work/database-setup.json"
check "all's policies allow exactly the listed connections" allows_only_the_listed_connections all
check "every Service's port is its pods' container port" serves_on_container_ports all
for target in main-server all; do
  check "$target passes the main server OPENROUTER_API_KEY and LLM_KEYS from the Secret" passes_the_ai_keys "$target"
  check "$target passes the main server SENTRY_WEBHOOK_SECRET and APP_CRASH_SLACK_WEBHOOK from the Secret" \
    passes_the_crash_alert_secrets "$target"
  check "$target passes the main server POSTHOG_PROJECT_TOKEN from the Secret, empty while its parameter is absent" \
    passes_the_posthog_token "$target" ""
done
check "main-server passes the main server a stored POSTHOG_PROJECT_TOKEN from the Secret" renders_with_a_posthog_token
for server in main-server socket-server worker-server; do
  for target in "$server" all; do
    check "$target sets $server's LOG_FORMAT to json" logs_json "$target" "$server"
  done
done
for file in secrets.env access-token-private-key.pem access-token-public-key.pem; do
  check "git ignores $file" ignored_by_git "parts/shared/secrets/$file"
done

if ((failures > 0)); then
  echo "$failures failed"
  exit 1
fi
