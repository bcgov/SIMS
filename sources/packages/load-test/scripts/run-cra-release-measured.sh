#!/usr/bin/env bash
# Executes one measured run of the CRA income verification release load test:
# resets pg_stat_statements, samples the containers CPU during the run, executes
# the k6 test and saves the k6 output, the CPU samples and the top queries report.
#
# Usage:
#   ./run-cra-release-measured.sh -r run_id [-n iterations] [-c docker_context] [-o results_dir] [container ...]
# Example (SIMS dev VM):
#   ./run-cra-release-measured.sh -c remote -r before1 -n 100 -o results
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
RUN_ID=""
ITERATIONS=100
DOCKER_CONTEXT=""
RESULTS_DIR="results"

while getopts "r:n:c:o:" option; do
  case "${option}" in
    r) RUN_ID="${OPTARG}" ;;
    n) ITERATIONS="${OPTARG}" ;;
    c) DOCKER_CONTEXT="${OPTARG}" ;;
    o) RESULTS_DIR="${OPTARG}" ;;
    *) echo "Invalid option." >&2; exit 1 ;;
  esac
done
shift $((OPTIND - 1))
if [[ -z "${RUN_ID}" ]]; then
  echo "The run id (-r) is required." >&2
  exit 1
fi

CONTEXT_ARGS=()
if [[ -n "${DOCKER_CONTEXT}" ]]; then
  CONTEXT_ARGS=(-c "${DOCKER_CONTEXT}")
fi
mkdir -p "${RESULTS_DIR}"

(cd "${SCRIPT_DIR}/.." && npm run build)
"${SCRIPT_DIR}/pg-stat-statements.sh" "${CONTEXT_ARGS[@]}" reset
"${SCRIPT_DIR}/capture-docker-cpu.sh" "${CONTEXT_ARGS[@]}" -i 2 -o "${RESULTS_DIR}/${RUN_ID}-cpu.csv" "$@" \
  > "${RESULTS_DIR}/${RUN_ID}-cpu-summary.txt" 2>&1 &
CAPTURE_PID=$!
stop_capture() {
  kill -TERM "${CAPTURE_PID}" 2>/dev/null || true
  wait "${CAPTURE_PID}" 2>/dev/null || true
}
trap stop_capture EXIT

K6_EXIT_CODE=0
k6 run -e ITERATIONS="${ITERATIONS}" -e RUN_ID="${RUN_ID}" "${SCRIPT_DIR}/../dist/cra-income-verification-release.test.js" \
  2>&1 | tee "${RESULTS_DIR}/${RUN_ID}-k6.log" || K6_EXIT_CODE=$?

stop_capture
trap - EXIT
"${SCRIPT_DIR}/pg-stat-statements.sh" "${CONTEXT_ARGS[@]}" report "${RESULTS_DIR}/${RUN_ID}-queries.txt" > /dev/null
echo "Run ${RUN_ID} finished. Results in ${RESULTS_DIR}/${RUN_ID}-*."
cat "${RESULTS_DIR}/${RUN_ID}-cpu-summary.txt"
exit "${K6_EXIT_CODE}"
