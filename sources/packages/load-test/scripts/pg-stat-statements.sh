#!/usr/bin/env bash
# Manages pg_stat_statements on the SIMS Postgres Docker container to compare the
# most expensive queries before and after a load test run.
#
# Usage:
#   ./pg-stat-statements.sh [-c docker_context] [-n container] [-u user] [-d database] <enable|reset|report [output.txt]>
# - enable: preloads the extension (restarts the container) and creates it in the database.
# - reset: clears the collected statistics (run right before the release).
# - report: prints (and optionally saves) the top queries by total execution time.
# Example (SIMS dev VM):
#   ./pg-stat-statements.sh -c remote enable
#   ./pg-stat-statements.sh -c remote reset
#   ./pg-stat-statements.sh -c remote report before-run1-queries.txt
set -euo pipefail

DOCKER_CONTEXT=""
CONTAINER="db-sims-dev-0"
DB_USER="admin"
DB_NAME="aest"

while getopts "c:n:u:d:" option; do
  case "${option}" in
    c) DOCKER_CONTEXT="${OPTARG}" ;;
    n) CONTAINER="${OPTARG}" ;;
    u) DB_USER="${OPTARG}" ;;
    d) DB_NAME="${OPTARG}" ;;
    *) echo "Invalid option." >&2; exit 1 ;;
  esac
done
shift $((OPTIND - 1))

COMMAND="${1:-}"
OUTPUT="${2:-}"

DOCKER=(docker)
if [[ -n "${DOCKER_CONTEXT}" ]]; then
  DOCKER=(docker --context "${DOCKER_CONTEXT}")
fi

psql_exec() {
  "${DOCKER[@]}" exec -i "${CONTAINER}" psql -U "${DB_USER}" -d "${DB_NAME}" -v ON_ERROR_STOP=1 "$@"
}

case "${COMMAND}" in
  enable)
    PRELOADED=$(psql_exec -At -c "SHOW shared_preload_libraries;")
    if [[ "${PRELOADED}" != *pg_stat_statements* ]]; then
      echo "Preloading pg_stat_statements and restarting ${CONTAINER}..."
      psql_exec -c "ALTER SYSTEM SET shared_preload_libraries = 'pg_stat_statements';"
      psql_exec -c "ALTER SYSTEM SET pg_stat_statements.track = 'all';"
      "${DOCKER[@]}" restart "${CONTAINER}"
      # Wait for the database to accept connections again.
      until psql_exec -At -c "SELECT 1;" >/dev/null 2>&1; do sleep 2; done
    fi
    psql_exec -c "CREATE EXTENSION IF NOT EXISTS pg_stat_statements;"
    echo "pg_stat_statements enabled."
    ;;
  reset)
    psql_exec -c "SELECT pg_stat_statements_reset();"
    echo "pg_stat_statements statistics reset."
    ;;
  report)
    REPORT=$(psql_exec -c "
      SELECT
        calls,
        ROUND(total_exec_time::numeric, 1) AS total_ms,
        ROUND(mean_exec_time::numeric, 2) AS mean_ms,
        ROUND(max_exec_time::numeric, 1) AS max_ms,
        rows,
        shared_blks_hit + shared_blks_read AS blocks,
        LEFT(regexp_replace(query, '\s+', ' ', 'g'), 180) AS query
      FROM pg_stat_statements
      WHERE query NOT ILIKE '%pg_stat_statements%'
      ORDER BY total_exec_time DESC
      LIMIT 25;")
    echo "${REPORT}"
    if [[ -n "${OUTPUT}" ]]; then
      echo "${REPORT}" > "${OUTPUT}"
      echo "Report saved to ${OUTPUT}."
    fi
    ;;
  *)
    echo "Usage: $0 [-c docker_context] [-n container] [-u user] [-d database] <enable|reset|report [output.txt]>" >&2
    exit 1
    ;;
esac
