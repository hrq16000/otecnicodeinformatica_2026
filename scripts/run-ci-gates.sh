#!/usr/bin/env bash
# CI only: both official gates require a successful build. Never let snapshot
# generation mutate files while verify reads them. Keep the original build for deploy.
set -euo pipefail

workspace="$(pwd -P)"
test -d dist
test -d node_modules
mkdir -p reports
rm -f reports/pipeline-verify.json reports/pipeline-deploy-check.json

verify_status=0
deploy_status=0
copy="$(mktemp -d "${RUNNER_TEMP:-/tmp}/oti-verify.XXXXXX")"
verify_log="$copy.log"
verify_pid=""
cleanup() {
  if [[ -n "$verify_pid" ]]; then
    kill -- "-$verify_pid" 2>/dev/null || true
    wait "$verify_pid" 2>/dev/null || true
  fi
  rm -rf -- "$copy"
  rm -f -- "$verify_log"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

# Bound overhead; on slow/full disks fall back to the original safe sequence.
# No hard links/remote artifacts: source, generated files, git and node_modules
# are independent. Keep both gates mandatory in either execution mode.
if [[ "$copy" == "$workspace/"* ]] ||
   ! timeout --kill-after=2s 10s cp -a --reflink=auto "$workspace/." "$copy/"; then
  echo "::notice::Isolamento indisponível no orçamento de cópia; execução sequencial."
  # Cleanup the incomplete copy before validators scan the workspace.
  rm -rf -- "$copy"
  npm run verify -- --skip=test --continue || verify_status=$?
  npm run deploy:check || deploy_status=$?
else
  echo "::notice::verify e deploy:check em diretórios independentes."
  # setsid gives cancellation a process group, including npm descendants.
  setsid bash -c 'cd "$1"; exec npm run verify -- --skip=test --continue' _ "$copy" \
    >"$verify_log" 2>&1 &
  verify_pid=$!
  npm run deploy:check || deploy_status=$?
  wait "$verify_pid" || verify_status=$?
  verify_pid=""
  cat "$verify_log"
  if [[ -f "$copy/reports/pipeline-verify.json" ]]; then
    cp -- "$copy/reports/pipeline-verify.json" reports/pipeline-verify.json
  fi
fi
printf 'verify=%s deploy:check=%s\n' "$verify_status" "$deploy_status"
[[ "$verify_status" -eq 0 && "$deploy_status" -eq 0 ]]
