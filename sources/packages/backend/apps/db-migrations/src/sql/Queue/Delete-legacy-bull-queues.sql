-- Remove the legacy Bull queue configurations. All queues were migrated to BullMQ
-- and are now identified by a prefixed queue name (e.g. 'esdc.', 'workflow.').
DELETE FROM
    sims.queue_configurations
WHERE
    queue_name IN (
        'application-changes-report-integration',
        'archive-applications',
        'assessment-workflow-enqueuer',
        'assessment-workflow-queue-retry',
        'atbc-response-integration',
        'cancel-application-assessment',
        'cas-invoices-batches-creation',
        'cas-send-invoices',
        'cas-supplier-integration',
        'cra-process-integration',
        'cra-response-integration',
        'disbursement-receipts-file-integration',
        'ece-process-integration',
        'ece-process-response-integration',
        'e-cert-cancellation-response-integration',
        'federal-restrictions-integration',
        'full-time-e-cert-integration',
        'full-time-feedback-integration',
        'full-time-msfaa-integration',
        'full-time-msfaa-process-response-integration',
        'ier12-integration',
        'part-time-e-cert-integration',
        'part-time-feedback-integration',
        'part-time-msfaa-process-integration',
        'part-time-msfaa-process-response-integration',
        'process-notifications',
        'returned-loans-response-integration',
        'sfas-integration',
        'sims-to-sfas-integration',
        'sin-validation-process-integration',
        'sin-validation-response-integration',
        'start-application-assessment',
        'student-application-notifications',
        'student-loan-balances-part-time-integration',
        't4a-upload',
        't4a-upload-enqueuer',
        'virus-scan'
    );
