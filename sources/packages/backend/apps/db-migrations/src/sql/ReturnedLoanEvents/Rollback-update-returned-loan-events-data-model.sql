ALTER TABLE sims.returned_loan_events
-- Values converted to a single character are kept as they are (e.g. 'F'), as the original values cannot be restored.
ALTER COLUMN interest_rate_type TYPE CHAR(3),
DROP COLUMN other_country,
DROP COLUMN review_note_id;
