-- Indexes supporting the assessment workflow workers that filter applications by
-- student and program year (sequential assessment processing), by application
-- number (program year totals) and by current assessment (impacted application check).
CREATE INDEX applications_student_id_program_year_id ON sims.applications (student_id, program_year_id);

COMMENT ON INDEX sims.applications_student_id_program_year_id IS 'Supports the lookups of the student applications in a program year executed by the assessment workflow workers.';

CREATE INDEX applications_application_number ON sims.applications (application_number);

COMMENT ON INDEX sims.applications_application_number IS 'Supports the lookups of application versions by application number executed by the assessment workflow workers.';

CREATE INDEX applications_current_assessment_id ON sims.applications (current_assessment_id);

COMMENT ON INDEX sims.applications_current_assessment_id IS 'Supports the lookup of the application associated with a current assessment executed by the assessment workflow workers.';
