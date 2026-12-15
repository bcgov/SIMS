ALTER TABLE sims.returned_loan_events
-- Keep only the first character of the existing values (e.g. 'F' or 'V'). NULL values remain NULL.
ALTER COLUMN interest_rate_type TYPE CHAR(1) USING LEFT(interest_rate_type, 1),
ADD COLUMN other_country VARCHAR(28),
ADD COLUMN review_note_id INT REFERENCES sims.notes (id);

COMMENT ON COLUMN sims.returned_loan_events.other_country IS 'Country other than Canada.';

COMMENT ON COLUMN sims.returned_loan_events.review_note_id IS 'Note associated with ministry user review.';
