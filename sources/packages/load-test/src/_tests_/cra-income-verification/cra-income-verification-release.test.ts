/**
 * CRA income verification release test: reproduces the moment the CRA response
 * integration job releases a large number of assessment workflows at once.
 * - Setup: creates one submitted application per fake student and starts their
 * assessment workflows. With BYPASS_CRA_INCOME_VERIFICATION=false on the workers,
 * every workflow parks waiting for the 'income-verified' message. The setup waits
 * until all workflows are parked.
 * - Test: releases all income verifications (same DB update and Zeebe message the job
 * publishes per record) and polls until all assessments are completed, reporting the
 * total processing time. CPU usage must be captured in parallel (see scripts folder).
 *
 * @see https://k6.io/docs/using-k6/test-lifecycle
 * @see https://k6.io/docs/using-k6/k6-options
 */
import { check, fail, sleep } from "k6";
import { Trend } from "k6/metrics";
import { Options } from "k6/options";
import {
  loadTestGetCall,
  loadTestPostCall,
} from "../../utils/load-test-api/load-test-api";
import { getLoadTestGatewayCredentials } from "../../utils/load-test-api/load-test-api-creds";

/**
 * Number of applications (one per fake student) to release at once.
 * Can be overridden via k6 -e ITERATIONS=<n>.
 */
const ITERATIONS = Number.parseInt(__ENV.ITERATIONS || "100");
/**
 * Identifier of this execution, appended to the fake students user names.
 * Can be overridden via k6 -e RUN_ID=<id> (alphanumeric only).
 */
const RUN_ID = __ENV.RUN_ID || `${Date.now()}`;
/**
 * Interval, in seconds, between status checks.
 */
const POLL_INTERVAL_SECONDS = Number.parseInt(
  __ENV.POLL_INTERVAL_SECONDS || "5",
);
/**
 * Maximum time, in seconds, to wait for all workflows to park waiting for CRA.
 */
const PARK_TIMEOUT_SECONDS = Number.parseInt(
  __ENV.PARK_TIMEOUT_SECONDS || "900",
);
/**
 * Maximum time, in seconds, to wait for all assessments to be completed after the release.
 */
const COMPLETE_TIMEOUT_SECONDS = Number.parseInt(
  __ENV.COMPLETE_TIMEOUT_SECONDS || "1800",
);

/**
 * Maximum time, in seconds, without any progress (e.g. a workflow incident) before failing.
 */
const STALL_TIMEOUT_SECONDS = Number.parseInt(
  __ENV.STALL_TIMEOUT_SECONDS || "240",
);

/**
 * Total time to process all the assessments after the release.
 */
const processingTime = new Trend("cra_release_processing_time_ms", true);
/**
 * Time taken by the gateway to release all the income verifications.
 */
const releaseTime = new Trend("cra_release_publish_time_ms", true);

interface SetupResponse {
  runId: string;
  totalApplicationsCreated: number;
  totalWorkflowsStarted: number;
}

interface StatusResponse {
  runId: string;
  totalApplications: number;
  totalIncomeVerifications: number;
  incomeVerificationsWaitingResponse: number;
  assessmentsByStatus: Record<string, number>;
  completedAssessments: number;
}

interface ReleaseResponse {
  runId: string;
  releasedIncomeVerifications: number;
  batchSize: number;
  batchDelayMs: number;
  durationMs: number;
}

/**
 * Setup data shared with the test iteration.
 */
interface SetupData {
  runId: string;
  totalApplications: number;
}

/**
 * Gets the current status of the run.
 * @param runId run id.
 * @returns run status.
 */
function getStatus(runId: string): StatusResponse {
  const response = loadTestGetCall(
    `cra-income-verification/status/${runId}`,
    getLoadTestGatewayCredentials(),
  );
  if (response.status !== 200) {
    fail(
      `Status request failed — status: ${response.status}, body: ${response.body}`,
    );
  }
  return response.json() as unknown as StatusResponse;
}

/**
 * Polls the run status until the condition is satisfied or the timeout is reached.
 * @param runId run id.
 * @param description description of the awaited condition for logging.
 * @param timeoutSeconds maximum time to wait.
 * @param isSatisfied condition to be satisfied.
 * @returns elapsed time in milliseconds and the last status.
 */
function waitFor(
  runId: string,
  description: string,
  timeoutSeconds: number,
  isSatisfied: (status: StatusResponse) => boolean,
): { elapsedMs: number; status: StatusResponse } {
  const start = Date.now();
  let status = getStatus(runId);
  let lastProgress = JSON.stringify(status);
  let lastProgressAt = start;
  while (!isSatisfied(status)) {
    const now = Date.now();
    const elapsedMs = now - start;
    if (elapsedMs > timeoutSeconds * 1000) {
      fail(
        `Timed out after ${timeoutSeconds}s waiting for ${description}. Last status: ${JSON.stringify(status)}`,
      );
    }
    const currentProgress = JSON.stringify(status);
    if (currentProgress !== lastProgress) {
      lastProgress = currentProgress;
      lastProgressAt = now;
    } else if (now - lastProgressAt > STALL_TIMEOUT_SECONDS * 1000) {
      fail(
        `No progress for ${STALL_TIMEOUT_SECONDS}s while waiting for ${description} (likely workflow incidents). Last status: ${currentProgress}`,
      );
    }
    console.log(
      `[${Math.round(elapsedMs / 1000)}s] Waiting for ${description}. ` +
        `Waiting CRA: ${status.incomeVerificationsWaitingResponse}/${status.totalApplications}, ` +
        `completed: ${status.completedAssessments}/${status.totalApplications}, ` +
        `by status: ${JSON.stringify(status.assessmentsByStatus)}.`,
    );
    sleep(POLL_INTERVAL_SECONDS);
    status = getStatus(runId);
  }
  return { elapsedMs: Date.now() - start, status };
}

/**
 * Creates the applications, starts the workflows and waits until all of them
 * are parked waiting for the CRA response.
 * @returns setup data.
 */
export function setup(): SetupData {
  const response = loadTestPostCall(
    `cra-income-verification/setup/${ITERATIONS}`,
    getLoadTestGatewayCredentials(),
    { payload: { runId: RUN_ID } },
  );
  if (response.status !== 200) {
    fail(`Setup failed — status: ${response.status}, body: ${response.body}`);
  }
  const setupResult = response.json() as unknown as SetupResponse;
  console.log(
    `Run ${RUN_ID}: ${setupResult.totalApplicationsCreated} applications created, ${setupResult.totalWorkflowsStarted} workflows started.`,
  );
  const parked = waitFor(
    RUN_ID,
    "all workflows to park waiting for the CRA response",
    PARK_TIMEOUT_SECONDS,
    (status) =>
      status.incomeVerificationsWaitingResponse >= ITERATIONS &&
      status.totalIncomeVerifications >= ITERATIONS,
  );
  console.log(
    `Run ${RUN_ID}: all ${ITERATIONS} workflows parked after ${Math.round(parked.elapsedMs / 1000)}s. Start the CPU capture now if not started yet.`,
  );
  return { runId: RUN_ID, totalApplications: ITERATIONS };
}

export const options: Options = {
  setupTimeout: `${PARK_TIMEOUT_SECONDS + 600}s`,
  scenarios: {
    craIncomeVerificationRelease: {
      executor: "shared-iterations",
      vus: 1,
      iterations: 1,
      maxDuration: `${COMPLETE_TIMEOUT_SECONDS + 600}s`,
    },
  },
};

/**
 * Releases the CRA responses and measures the time until all assessments are completed.
 * @param setupData setup data.
 */
export default function craIncomeVerificationRelease(
  setupData: SetupData,
): void {
  const releaseStart = Date.now();
  const response = loadTestPostCall(
    `cra-income-verification/release/${setupData.runId}`,
    getLoadTestGatewayCredentials(),
  );
  check(response, {
    "Release request succeeded": (r) => r.status === 200,
  });
  if (response.status !== 200) {
    fail(`Release failed — status: ${response.status}, body: ${response.body}`);
  }
  const releaseResult = response.json() as unknown as ReleaseResponse;
  releaseTime.add(releaseResult.durationMs);
  console.log(
    `Run ${setupData.runId}: release started at ${new Date(releaseStart).toISOString()}. ` +
      `${releaseResult.releasedIncomeVerifications} income verifications released in ${releaseResult.durationMs}ms ` +
      `(batch size ${releaseResult.batchSize}, batch delay ${releaseResult.batchDelayMs}ms).`,
  );
  check(releaseResult, {
    "All income verifications were released": (r) =>
      r.releasedIncomeVerifications === setupData.totalApplications,
  });
  const completed = waitFor(
    setupData.runId,
    "all assessments to be completed",
    COMPLETE_TIMEOUT_SECONDS,
    (status) => status.completedAssessments >= setupData.totalApplications,
  );
  const totalProcessingMs = Date.now() - releaseStart;
  processingTime.add(totalProcessingMs);
  check(completed.status, {
    "All assessments were completed": (status) =>
      status.completedAssessments === setupData.totalApplications,
  });
  console.log(
    `Run ${setupData.runId}: ${completed.status.completedAssessments} assessments completed at ${new Date().toISOString()}, ` +
      `${Math.round(totalProcessingMs / 1000)}s after the release started ` +
      `(release took ${releaseResult.durationMs}ms).`,
  );
}
