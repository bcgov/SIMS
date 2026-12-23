-- Truncate any notes that exceed the previous limits, otherwise the
-- ALTER TABLE below would fail. This is intentionally lossy since the
-- previous column lengths cannot hold the extra content.
UPDATE
  sims.student_disability_profile_disabilities
SET
  disability_notes = LEFT(disability_notes, 500),
  diagnosis_notes = LEFT(diagnosis_notes, 500),
  impairments_notes = LEFT(impairments_notes, 500),
  final_notes = LEFT(final_notes, 1000)
WHERE
  LENGTH(disability_notes) > 500
  OR LENGTH(diagnosis_notes) > 500
  OR LENGTH(impairments_notes) > 500
  OR LENGTH(final_notes) > 1000;

ALTER TABLE
  sims.student_disability_profile_disabilities
ALTER COLUMN
  disability_notes TYPE VARCHAR(500),
ALTER COLUMN
  diagnosis_notes TYPE VARCHAR(500),
ALTER COLUMN
  impairments_notes TYPE VARCHAR(500),
ALTER COLUMN
  final_notes TYPE VARCHAR(1000);
