CREATE TYPE sims.application_cancellation_reasons AS ENUM(
    'Student cancelled',
    'Ministry cancelled',
    'Mass offering change'
);

COMMENT ON TYPE sims.application_cancellation_reasons IS 'Application cancellation reasons.';

ALTER TABLE
    sims.applications
ADD
    COLUMN cancellation_reason sims.application_cancellation_reasons;

COMMENT ON COLUMN sims.applications.cancellation_reason IS 'Reason for cancellation of the application.';