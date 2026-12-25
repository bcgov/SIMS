-- Restore the legacy Bull queue configurations removed after the BullMQ migration.
-- The rows are restored with the values defined by the previous migrations.
-- Any manual customization done directly in an environment (e.g. is_active or
-- cron changes) is not restored. All legacy queues shared the same queue settings.
INSERT INTO
    sims.queue_configurations(
        queue_name,
        queue_configuration,
        queue_settings,
        is_active
    )
VALUES
    (
        'application-changes-report-integration',
        $json$
        {
            "cron": "0 16 * * 1",
            "retry": 3,
            "cleanUpPeriod": 2592000000,
            "retryInterval": 180000,
            "dashboardReadonly": false
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        'archive-applications',
        $json$
        {
            "cron": "0 7 * * *",
            "retry": 3,
            "cleanUpPeriod": 2592000000,
            "retryInterval": 180000,
            "dashboardReadonly": false
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        'assessment-workflow-enqueuer',
        $json$
        {
            "cron": "*/30 * * * * *",
            "cleanUpPeriod": 3600000,
            "dashboardReadonly": false
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        'assessment-workflow-queue-retry',
        $json$
        {
            "cron": "0 0 * * * ?",
            "retry": 3,
            "cleanUpPeriod": 2592000000,
            "retryInterval": 180000,
            "dashboardReadonly": false,
            "amountHoursAssessmentRetry": 6
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        'atbc-response-integration',
        $json$
        {
            "cron": "0 17 * * *",
            "retry": 3,
            "cleanUpPeriod": 2592000000,
            "retryInterval": 180000,
            "dashboardReadonly": false
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        false
    ),
    (
        'cancel-application-assessment',
        $json$
        {
            "retry": 3,
            "cleanUpPeriod": 604800000,
            "retryInterval": 180000,
            "dashboardReadonly": false
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        'cas-invoices-batches-creation',
        $json$
        {
            "cron": "0 4 * * 1-5",
            "retry": 3,
            "cleanUpPeriod": 2592000000,
            "retryInterval": 180000,
            "dashboardReadonly": false
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        'cas-send-invoices',
        $json$
        {
            "cron": "0 2,15,20 * * 1-5",
            "retry": 3,
            "cleanUpPeriod": 2592000000,
            "retryInterval": 180000,
            "dashboardReadonly": false,
            "pollingRecordLimit": 2000
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        'cas-supplier-integration',
        $json$
        {
            "cron": "0 20 * * 1-5",
            "retry": 3,
            "cleanUpPeriod": 2592000000,
            "retryInterval": 180000,
            "dashboardReadonly": false
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        'cra-process-integration',
        $json$
        {
            "cron": "0 5 * * *",
            "retry": 3,
            "cleanUpPeriod": 2592000000,
            "retryInterval": 180000,
            "dashboardReadonly": false
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        'cra-response-integration',
        $json$
        {
            "cron": "0 16 * * *",
            "retry": 3,
            "cleanUpPeriod": 2592000000,
            "retryInterval": 180000,
            "dashboardReadonly": false
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        'disbursement-receipts-file-integration',
        $json$
        {
            "cron": "30 18 * * 1-5",
            "retry": 3,
            "cleanUpPeriod": 2592000000,
            "retryInterval": 180000,
            "dashboardReadonly": false
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        'ece-process-integration',
        $json$
        {
            "cron": "0 6 * * *",
            "retry": 3,
            "cleanUpPeriod": 2592000000,
            "retryInterval": 180000,
            "dashboardReadonly": false
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        'ece-process-response-integration',
        $json$
        {
            "cron": "45 09 * * *",
            "retry": 3,
            "cleanUpPeriod": 2592000000,
            "retryInterval": 180000,
            "dashboardReadonly": false
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        'e-cert-cancellation-response-integration',
        $json$
        {
            "cron": "0 4 * * 7",
            "retry": 3,
            "cleanUpPeriod": 2592000000,
            "retryInterval": 180000,
            "dashboardReadonly": false
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        'federal-restrictions-integration',
        $json$
        {
            "cron": "0 13 * * *",
            "retry": 3,
            "cleanUpPeriod": 2592000000,
            "retryInterval": 180000,
            "dashboardReadonly": false
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        'full-time-e-cert-integration',
        $json$
        {
            "cron": "0 6 * * *",
            "retry": 3,
            "cleanUpPeriod": 2592000000,
            "retryInterval": 180000,
            "dashboardReadonly": false
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        'full-time-feedback-integration',
        $json$
        {
            "cron": "0 20 * * *",
            "retry": 3,
            "cleanUpPeriod": 2592000000,
            "retryInterval": 180000,
            "dashboardReadonly": false
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        'full-time-msfaa-integration',
        $json$
        {
            "cron": "0 9 * * *",
            "retry": 3,
            "cleanUpPeriod": 2592000000,
            "retryInterval": 180000,
            "dashboardReadonly": false
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        'full-time-msfaa-process-response-integration',
        $json$
        {
            "cron": "15 17 * * *",
            "retry": 3,
            "cleanUpPeriod": 2592000000,
            "retryInterval": 180000,
            "dashboardReadonly": false
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        'ier12-integration',
        $json$
        {
            "cron": "15/30 * * * *",
            "retry": 3,
            "cleanUpPeriod": 2592000000,
            "retryInterval": 180000,
            "dashboardReadonly": false
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        'part-time-e-cert-integration',
        $json$
        {
            "cron": "0 8 * * *",
            "retry": 3,
            "cleanUpPeriod": 2592000000,
            "retryInterval": 180000,
            "dashboardReadonly": false
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        'part-time-feedback-integration',
        $json$
        {
            "cron": "0 12 * * *",
            "retry": 3,
            "cleanUpPeriod": 2592000000,
            "retryInterval": 180000,
            "dashboardReadonly": false
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        'part-time-msfaa-process-integration',
        $json$
        {
            "cron": "0 8 * * *",
            "retry": 3,
            "cleanUpPeriod": 2592000000,
            "retryInterval": 180000,
            "dashboardReadonly": false
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        'part-time-msfaa-process-response-integration',
        $json$
        {
            "cron": "0 12 * * *",
            "retry": 3,
            "cleanUpPeriod": 2592000000,
            "retryInterval": 180000,
            "dashboardReadonly": false
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        'process-notifications',
        $json$
        {
            "cron": "*/30 * * * * *",
            "cleanUpPeriod": 1800000,
            "dashboardReadonly": false,
            "externalRateLimit": 490,
            "pollingRecordLimit": 100,
            "externalRateLimitSeconds": 60
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        'returned-loans-response-integration',
        $json$
        {
            "cron": "0 16 * * *",
            "retry": 3,
            "cleanUpPeriod": 2592000000,
            "retryInterval": 180000,
            "dashboardReadonly": false
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        'sfas-integration',
        $json$
        {
            "cron": "15/30 * * * *",
            "retry": 3,
            "cleanUpPeriod": 2592000000,
            "retryInterval": 180000,
            "dashboardReadonly": false
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        'sims-to-sfas-integration',
        $json$
        {
            "cron": "0 0,4,8,12,16,20 * * *",
            "retry": 3,
            "cleanUpPeriod": 2592000000,
            "retryInterval": 180000,
            "dashboardReadonly": false
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        'sin-validation-process-integration',
        $json$
        {
            "cron": "0 14 * * *",
            "retry": 3,
            "cleanUpPeriod": 2592000000,
            "retryInterval": 180000,
            "dashboardReadonly": false
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        'sin-validation-response-integration',
        $json$
        {
            "cron": "0 14 * * *",
            "retry": 3,
            "cleanUpPeriod": 2592000000,
            "retryInterval": 180000,
            "dashboardReadonly": false
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        'start-application-assessment',
        $json$
        {
            "retry": 3,
            "cleanUpPeriod": 86400000,
            "retryInterval": 180000,
            "dashboardReadonly": false
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        'student-application-notifications',
        $json$
        {
            "cron": "0 8 * * *",
            "retry": 3,
            "cleanUpPeriod": 2592000000,
            "retryInterval": 180000,
            "dashboardReadonly": false
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        'student-loan-balances-part-time-integration',
        $json$
        {
            "cron": "30 6 * * *",
            "retry": 3,
            "cleanUpPeriod": 5184000000,
            "retryInterval": 180000,
            "dashboardReadonly": false
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        't4a-upload',
        $json$
        {
            "retry": 3,
            "cleanUpPeriod": 604800000,
            "retryInterval": 180000,
            "dashboardReadonly": false
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        't4a-upload-enqueuer',
        $json$
        {
            "cron": "0 13 * 2-5 *",
            "retry": 3,
            "cleanUpPeriod": 2592000000,
            "retryInterval": 180000,
            "dashboardReadonly": false,
            "maxFileUploadsPerBatch": 100
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    ),
    (
        'virus-scan',
        $json$
        {
            "retry": 12,
            "cleanUpPeriod": 604800000,
            "retryInterval": 900000,
            "dashboardReadonly": false
        }
        $json$::jsonb,
        $json$
        {
            "maxStalledCount": 0,
            "lockDuration": 60000,
            "lockRenewTime": 5000
        }
        $json$::jsonb,
        true
    );
