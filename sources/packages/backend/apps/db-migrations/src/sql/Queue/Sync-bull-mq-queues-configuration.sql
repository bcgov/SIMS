-- Align the BullMQ queue configurations that do not match the legacy Bull
-- configurations previously used in production.
-- IER12 scheduler runs daily at 11 p.m. Vancouver time (manually updated in production).
UPDATE
    sims.queue_configurations
SET
    queue_configuration = jsonb_set(
        queue_configuration,
        '{repeatOptions,pattern}',
        '"0 23 * * *"',
        false
    )
WHERE
    queue_name = 'institution.ier12-integration';

-- Assessment workflow queue retry scheduler runs every hour.
UPDATE
    sims.queue_configurations
SET
    queue_configuration = jsonb_set(
        queue_configuration,
        '{repeatOptions,pattern}',
        '"0 * * * *"',
        false
    )
WHERE
    queue_name = 'workflow.assessment-workflow-queue-retry';

-- Virus scan retries 12 times with a 15 minutes interval.
UPDATE
    sims.queue_configurations
SET
    queue_configuration = jsonb_set(
        jsonb_set(
            queue_configuration,
            '{defaultJobOptions,attempts}',
            '12',
            false
        ),
        '{defaultJobOptions,backoff}',
        '900000',
        false
    )
WHERE
    queue_name = 'security.virus-scan';
