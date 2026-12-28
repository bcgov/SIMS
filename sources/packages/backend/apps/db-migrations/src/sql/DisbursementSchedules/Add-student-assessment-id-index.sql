-- Index supporting the lookups of disbursement schedules by assessment executed by the
-- assessment workflow workers (e.g. payable disbursement checks, MSFAA association).
CREATE INDEX disbursement_schedules_student_assessment_id ON sims.disbursement_schedules (student_assessment_id);

COMMENT ON INDEX sims.disbursement_schedules_student_assessment_id IS 'Supports the lookups of disbursement schedules by assessment executed by the assessment workflow workers.';
