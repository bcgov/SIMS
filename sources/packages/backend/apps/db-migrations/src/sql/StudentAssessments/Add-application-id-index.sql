-- Index supporting the lookups of assessments by application executed by the
-- assessment workflow workers (e.g. sequential processing sub queries, NOA checks).
CREATE INDEX student_assessments_application_id ON sims.student_assessments (application_id);

COMMENT ON INDEX sims.student_assessments_application_id IS 'Supports the lookups of assessments by application executed by the assessment workflow workers.';
