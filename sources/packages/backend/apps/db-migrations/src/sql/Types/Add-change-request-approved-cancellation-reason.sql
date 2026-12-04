CREATE TYPE sims.form_submission_cancellation_reasons_to_be_updated AS ENUM(
    'Application edited',
    'Application cancelled',
    'Student cancelled submission',
    'Change request approved'
);

ALTER TABLE
    sims.form_submissions
ALTER COLUMN
    cancellation_reason TYPE sims.form_submission_cancellation_reasons_to_be_updated USING (cancellation_reason :: text) :: sims.form_submission_cancellation_reasons_to_be_updated;

DROP TYPE sims.form_submission_cancellation_reasons;

ALTER TYPE sims.form_submission_cancellation_reasons_to_be_updated RENAME TO form_submission_cancellation_reasons;

COMMENT ON TYPE sims.form_submission_cancellation_reasons IS 'Form submission cancellation reasons.';
