-- Synchronize the IER12 scheduler with the production configuration,
-- which was manually updated to run daily at 11 p.m. Vancouver time.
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
