-- Notes exceeding the previous limits are truncated while narrowing the
-- columns, otherwise the ALTER TABLE would fail. This is intentionally
-- lossy since the previous column lengths cannot hold the extra content.
ALTER TABLE sims.student_disability_profile_disabilities
ALTER COLUMN disability_notes
TYPE VARCHAR(500) USING LEFT(disability_notes, 500),
ALTER COLUMN diagnosis_notes
TYPE VARCHAR(500) USING LEFT(diagnosis_notes, 500),
ALTER COLUMN impairments_notes
TYPE VARCHAR(500) USING LEFT(impairments_notes, 500),
ALTER COLUMN final_notes
TYPE VARCHAR(1000) USING LEFT(final_notes, 1000);