CREATE TYPE sims.application_cancellation_reasons AS ENUM(
    'Student cancelled',
    'Ministry cancelled',
    'Offering change'
);

COMMENT ON TYPE sims.application_cancellation_reasons IS 'Application cancellation reasons.';