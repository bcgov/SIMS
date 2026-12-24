-- Restore the IER12 scheduler to run every 30 minutes.
UPDATE
    sims.queue_configurations
SET
    queue_configuration = jsonb_set(
        queue_configuration,
        '{repeatOptions,pattern}',
        '"15/30 * * * *"',
        false
    )
WHERE
    queue_name = 'institution.ier12-integration';
