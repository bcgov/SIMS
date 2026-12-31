#!/usr/bin/env bash
# Samples the CPU and memory usage of Docker containers into a CSV file and prints
# the peak and average CPU per container when stopped (Ctrl+C) or when the duration ends.
#
# Docker reports CPU relative to a single core, so 650% means 6.5 cores.
#
# Usage:
#   ./capture-docker-cpu.sh [-c docker_context] [-i interval_seconds] [-d duration_seconds] [-o output.csv] [container ...]
# Example (SIMS dev VM):
#   ./capture-docker-cpu.sh -c remote -i 2 -o before-run1.csv db-sims-dev-0 workers-sims-dev-0 orchestration
set -euo pipefail

DOCKER_CONTEXT=""
INTERVAL=2
DURATION=0
OUTPUT="docker-cpu-$(date +%Y%m%d-%H%M%S).csv"

while getopts "c:i:d:o:" option; do
  case "${option}" in
    c) DOCKER_CONTEXT="${OPTARG}" ;;
    i) INTERVAL="${OPTARG}" ;;
    d) DURATION="${OPTARG}" ;;
    o) OUTPUT="${OPTARG}" ;;
    *) echo "Invalid option." >&2; exit 1 ;;
  esac
done
shift $((OPTIND - 1))

CONTAINERS=("$@")
if [[ ${#CONTAINERS[@]} -eq 0 ]]; then
  CONTAINERS=("db-sims-dev-0" "workers-sims-dev-0" "orchestration")
fi

DOCKER=(docker)
if [[ -n "${DOCKER_CONTEXT}" ]]; then
  DOCKER=(docker --context "${DOCKER_CONTEXT}")
fi

echo "timestamp,container,cpu_percent,mem_usage" > "${OUTPUT}"
echo "Sampling ${CONTAINERS[*]} every ${INTERVAL}s into ${OUTPUT}. Press Ctrl+C to stop."

summarize() {
  echo
  echo "Summary (${OUTPUT}):"
  # Skip the header, strip the % and compute samples/peak/avg per container.
  tail -n +2 "${OUTPUT}" | awk -F',' '
    {
      gsub(/%/, "", $3);
      samples[$2]++;
      total[$2] += $3;
      if (($3 + 0) > (peak[$2] + 0)) peak[$2] = $3 + 0;
    }
    END {
      printf "%-28s %8s %12s %12s\n", "container", "samples", "peak_cpu%", "avg_cpu%";
      for (container in samples) {
        printf "%-28s %8d %12.1f %12.1f\n", container, samples[container], peak[container], total[container] / samples[container];
      }
    }'
}
trap summarize EXIT
# Background executions do not receive SIGINT, so SIGTERM is also handled to stop gracefully.
trap 'exit 0' INT TERM

START=$(date +%s)
while true; do
  NOW=$(date +%Y-%m-%dT%H:%M:%S)
  "${DOCKER[@]}" stats --no-stream --format '{{.Name}},{{.CPUPerc}},{{.MemUsage}}' "${CONTAINERS[@]}" \
    | sed "s/^/${NOW},/" >> "${OUTPUT}"
  if [[ "${DURATION}" -gt 0 && $(( $(date +%s) - START )) -ge "${DURATION}" ]]; then
    break
  fi
  sleep "${INTERVAL}"
done
