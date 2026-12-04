CREATE TYPE sims.form_submission_cancellation_reasons_to_rollback AS ENUM(
    'Application edited',
    'Application cancelled',
    'Student cancelled submission'
);

-- A change request approval replaces the application with a new version, which is
-- the closest equivalent to the application being edited.
ALTER TABLE
    sims.form_submissions
ALTER COLUMN
    cancellation_reason TYPE sims.form_submission_cancellation_reasons_to_rollback USING (
        CASE
            cancellation_reason :: text
            WHEN 'Change request approved' THEN 'Application edited'
            ELSE cancellation_reason :: text
        END
    ) :: sims.form_submission_cancellation_reasons_to_rollback;

DROP TYPE sims.form_submission_cancellation_reasons;

ALTER TYPE sims.form_submission_cancellation_reasons_to_rollback RENAME TO form_submission_cancellation_reasons;

COMMENT ON TYPE sims.form_submission_cancellation_reasons IS 'Form submission cancellation reasons.';
