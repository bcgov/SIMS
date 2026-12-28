-- Index supporting the lookups of MSFAA numbers by student executed by the
-- assessment workflow workers (e.g. MSFAA association).
CREATE INDEX msfaa_numbers_student_id ON sims.msfaa_numbers (student_id);

COMMENT ON INDEX sims.msfaa_numbers_student_id IS 'Supports the lookups of MSFAA numbers by student executed by the assessment workflow workers.';
