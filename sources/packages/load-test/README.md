# SIMS load tests

k6 load tests driven through the `load-test-gateway` backend app. Copy `config.env.ts.sample` to `config.env.ts` and fill in the values before running any test.

## CRA income verification release (#6901)

Reproduces the production scenario where the `cra-response-integration` job releases many assessment workflows at once, so the behavior of the workers after the release (processing time, database CPU) can be compared before and after a change.

### How it works

1. `setup`: creates `ITERATIONS` submitted applications (one per fake student `student_load_test_cra_<RUN_ID>_<n>`) and starts their `assessment-gateway-v2` workflows directly through Zeebe (queue-consumers are not required). With `BYPASS_CRA_INCOME_VERIFICATION=false` on the workers, every workflow creates its CRA income verification and parks waiting for the `income-verified` message. The setup polls the gateway until all workflows are parked.
2. Test: calls the gateway release endpoint, which mirrors the job (per record: update the income verification as received, publish `income-verified`, sequentially), then polls until all assessments are `Completed`.
3. Reports `cra_release_processing_time_ms` (release start until all assessments completed) and `cra_release_publish_time_ms` (time to publish all messages).

Each execution must use a distinct `RUN_ID` (defaults to the current timestamp) so the students, and therefore the assessments sequencing, do not overlap between runs.

### Prerequisites

- Workers running with `BYPASS_CRA_INCOME_VERIFICATION=false` and pointing to the same database and Camunda used by the gateway. To compare code changes in the workers, run the workers from the branch under test (e.g. locally with `npm run start:dev workers` in `sources/packages/backend`) and make sure only one workers instance is running.
- `load-test-gateway` running (e.g. `npm run start:dev load-test-gateway`) with `BASE_LOAD_TEST_GATEWAY_URL` and `LOAD_TEST_GATEWAY_CLIENT_SECRET` configured in `config.env.ts`.
- Docker access to the containers to be measured (e.g. `docker context use remote` for the dev VM).

### Running a measured execution

The runner script resets `pg_stat_statements`, samples the containers CPU during the test, executes the k6 test and saves the k6 output, CPU samples (CSV + peak/average summary) and the top queries report under the results folder:

```bash
./scripts/pg-stat-statements.sh -c remote enable   # Once. Restarts the database container.
./scripts/run-cra-release-measured.sh -c remote -r before1 -n 100 -o results
```

The individual steps can also be executed manually:

Terminal 1 (CPU sampling, keep running during the whole test):

```bash
./scripts/capture-docker-cpu.sh -c remote -i 2 -o results/before-run1-cpu.csv db-sims-dev-0 workers-sims-dev-0 orchestration
```

Terminal 2 (optional, top queries):

```bash
./scripts/pg-stat-statements.sh -c remote reset    # Right before each run.
```

Terminal 3 (the test):

```bash
npm run cra-income-verification-release -- -e ITERATIONS=100 -e RUN_ID=before1
```

After the test completes, stop the CPU sampler (Ctrl+C prints peak/average per container) and save the queries report:

```bash
./scripts/pg-stat-statements.sh -c remote report results/before-run1-queries.txt
```

Note that `docker stats` reports CPU relative to one core (650% = 6.5 cores). The k6 log prints the release start and completion timestamps, which can be used to slice the CPU samples to the processing window.

### Comparing before and after

Run at least two executions per variant on the same environment with the same `ITERATIONS`:

1. Workers from `main` (before): runs `before1`, `before2`.
2. Workers from the branch under test (after): runs `after1`, `after2`.

Compare, per variant, `cra_release_processing_time_ms`, the database container peak/average CPU, the workers container peak/average CPU, the top queries by total execution time and the number of `RESOURCE_EXHAUSTED`/`Backing off worker poll` entries in the workers logs.
