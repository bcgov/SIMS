-- Increase the notes columns length to allow disability adjudicators to
-- fit sufficient information from medical officers into these fields.
ALTER TABLE
  sims.student_disability_profile_disabilities
ALTER COLUMN
  disability_notes TYPE VARCHAR(5000),
ALTER COLUMN
  diagnosis_notes TYPE VARCHAR(5000),
ALTER COLUMN
  impairments_notes TYPE VARCHAR(5000),
ALTER COLUMN
  final_notes TYPE VARCHAR(5000);
