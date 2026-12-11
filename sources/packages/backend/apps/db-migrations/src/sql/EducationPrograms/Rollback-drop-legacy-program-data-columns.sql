-- Add the dropped columns back to education_programs and education_programs_history tables.
-- The columns are added as nullable and the NOT NULL constraints are restored after the values are restored.
-- Both tables must be changed together, adding the columns in the same order, to keep the columns aligned for the history trigger.
ALTER TABLE sims.education_programs
ADD COLUMN other_regulatory_body VARCHAR(100),
ADD COLUMN delivered_online_also_onsite VARCHAR(50),
ADD COLUMN same_online_credits_earned VARCHAR(50),
ADD COLUMN earn_academic_credits_other_institution VARCHAR(50),
ADD COLUMN esl_eligibility VARCHAR(50),
ADD COLUMN has_joint_institution VARCHAR(50),
ADD COLUMN has_joint_designated_institution VARCHAR(50),
ADD COLUMN min_hours_week VARCHAR(50),
ADD COLUMN min_hours_week_avi VARCHAR(50),
ADD COLUMN has_minimum_age BOOLEAN,
ADD COLUMN min_high_school BOOLEAN,
ADD COLUMN requirements_by_institution BOOLEAN,
ADD COLUMN requirements_by_bcita BOOLEAN,
ADD COLUMN none_of_entrance_requirements BOOLEAN,
ADD COLUMN is_wil_approved VARCHAR(50),
ADD COLUMN wil_program_eligibility VARCHAR(50),
ADD COLUMN has_travel VARCHAR(50),
ADD COLUMN travel_program_eligibility VARCHAR(50),
ADD COLUMN has_intl_exchange VARCHAR(50),
ADD COLUMN intl_exchange_program_eligibility VARCHAR(50),
ADD COLUMN program_declaration BOOLEAN;

COMMENT ON COLUMN sims.education_programs.other_regulatory_body IS 'Other regulatory body.';

COMMENT ON COLUMN sims.education_programs.delivered_online_also_onsite IS 'If the program is delivered online indicates if the same program is also delivered on site';

COMMENT ON COLUMN sims.education_programs.same_online_credits_earned IS 'Indicates if the students will earn the same number of credits in the same time period as students in other StudentAid BC eligible programs delivered on site';

COMMENT ON COLUMN sims.education_programs.earn_academic_credits_other_institution IS 'Indicates if the students will earn academic credits that are recognized at another designated institution listed in the BC Transfer Guide or other acceptable articulation agreements from other jurisdictions';

COMMENT ON COLUMN sims.education_programs.esl_eligibility IS 'Indicates the "English as a Second Language (ESL)" requirement';

COMMENT ON COLUMN sims.education_programs.has_joint_institution IS 'Indicates if the program is offered jointly or in partnership with other institutions';

COMMENT ON COLUMN sims.education_programs.has_joint_designated_institution IS 'When institution has partners this indicates if all institutions you partner with for this program are designated by Student Aid BC';

COMMENT ON COLUMN sims.education_programs.min_hours_week IS 'This column represents result for the question, Does this program include a minimum of 20 instructional hours per week?.';

COMMENT ON COLUMN sims.education_programs.min_hours_week_avi IS 'This column determines if an aviation program satisfies minimum hours per week.';

COMMENT ON COLUMN sims.education_programs.has_minimum_age IS 'This column represents the entrance requirement of minimum age of 19 and above.';

COMMENT ON COLUMN sims.education_programs.min_high_school IS 'This column represents the entrance requirement of minimum grade 12 or equivalent.';

COMMENT ON COLUMN sims.education_programs.requirements_by_institution IS 'This column represents the entrance requirement established by the institution that enable completion of the program study.';

COMMENT ON COLUMN sims.education_programs.requirements_by_bcita IS 'This column represents the entrance requirement set by B.C. ITA.';

COMMENT ON COLUMN sims.education_programs.none_of_entrance_requirements IS 'True when none of the entrance requirements is selected.';

COMMENT ON COLUMN sims.education_programs.is_wil_approved IS 'This column determines if WIL is approved by regulator or oversight body.';

COMMENT ON COLUMN sims.education_programs.wil_program_eligibility IS 'This column determines if WIL meet the program eligibility requirements according to StudentAid BC policy.';

COMMENT ON COLUMN sims.education_programs.has_travel IS 'This column determines if the program has Field trip, field placement, or travel.';

COMMENT ON COLUMN sims.education_programs.travel_program_eligibility IS 'This column determines if the Field trip, field placement, or travel meet the program eligibility requirements according to StudentAid BC policy.';

COMMENT ON COLUMN sims.education_programs.has_intl_exchange IS 'This column determines if the program has international exchange.';

COMMENT ON COLUMN sims.education_programs.intl_exchange_program_eligibility IS 'This column determines if the international exchange meet the program eligibility requirements according to StudentAid BC policy.';

COMMENT ON COLUMN sims.education_programs.program_declaration IS 'Declaration confirming this program meets the policies outlined in the StudentAid BC policy manual.';

ALTER TABLE sims.education_programs_history
ADD COLUMN other_regulatory_body VARCHAR(100),
ADD COLUMN delivered_online_also_onsite VARCHAR(50),
ADD COLUMN same_online_credits_earned VARCHAR(50),
ADD COLUMN earn_academic_credits_other_institution VARCHAR(50),
ADD COLUMN esl_eligibility VARCHAR(50),
ADD COLUMN has_joint_institution VARCHAR(50),
ADD COLUMN has_joint_designated_institution VARCHAR(50),
ADD COLUMN min_hours_week VARCHAR(50),
ADD COLUMN min_hours_week_avi VARCHAR(50),
ADD COLUMN has_minimum_age BOOLEAN,
ADD COLUMN min_high_school BOOLEAN,
ADD COLUMN requirements_by_institution BOOLEAN,
ADD COLUMN requirements_by_bcita BOOLEAN,
ADD COLUMN none_of_entrance_requirements BOOLEAN,
ADD COLUMN is_wil_approved VARCHAR(50),
ADD COLUMN wil_program_eligibility VARCHAR(50),
ADD COLUMN has_travel VARCHAR(50),
ADD COLUMN travel_program_eligibility VARCHAR(50),
ADD COLUMN has_intl_exchange VARCHAR(50),
ADD COLUMN intl_exchange_program_eligibility VARCHAR(50),
ADD COLUMN program_declaration BOOLEAN;

COMMENT ON COLUMN sims.education_programs_history.other_regulatory_body IS 'Historical data from the original table. See original table comments for details.';

COMMENT ON COLUMN sims.education_programs_history.delivered_online_also_onsite IS 'Historical data from the original table. See original table comments for details.';

COMMENT ON COLUMN sims.education_programs_history.same_online_credits_earned IS 'Historical data from the original table. See original table comments for details.';

COMMENT ON COLUMN sims.education_programs_history.earn_academic_credits_other_institution IS 'Historical data from the original table. See original table comments for details.';

COMMENT ON COLUMN sims.education_programs_history.esl_eligibility IS 'Historical data from the original table. See original table comments for details.';

COMMENT ON COLUMN sims.education_programs_history.has_joint_institution IS 'Historical data from the original table. See original table comments for details.';

COMMENT ON COLUMN sims.education_programs_history.has_joint_designated_institution IS 'Historical data from the original table. See original table comments for details.';

COMMENT ON COLUMN sims.education_programs_history.min_hours_week IS 'Historical data from the original table. See original table comments for details.';

COMMENT ON COLUMN sims.education_programs_history.min_hours_week_avi IS 'Historical data from the original table. See original table comments for details.';

COMMENT ON COLUMN sims.education_programs_history.has_minimum_age IS 'Historical data from the original table. See original table comments for details.';

COMMENT ON COLUMN sims.education_programs_history.min_high_school IS 'Historical data from the original table. See original table comments for details.';

COMMENT ON COLUMN sims.education_programs_history.requirements_by_institution IS 'Historical data from the original table. See original table comments for details.';

COMMENT ON COLUMN sims.education_programs_history.requirements_by_bcita IS 'Historical data from the original table. See original table comments for details.';

COMMENT ON COLUMN sims.education_programs_history.none_of_entrance_requirements IS 'Historical data from the original table. See original table comments for details.';

COMMENT ON COLUMN sims.education_programs_history.is_wil_approved IS 'Historical data from the original table. See original table comments for details.';

COMMENT ON COLUMN sims.education_programs_history.wil_program_eligibility IS 'Historical data from the original table. See original table comments for details.';

COMMENT ON COLUMN sims.education_programs_history.has_travel IS 'Historical data from the original table. See original table comments for details.';

COMMENT ON COLUMN sims.education_programs_history.travel_program_eligibility IS 'Historical data from the original table. See original table comments for details.';

COMMENT ON COLUMN sims.education_programs_history.has_intl_exchange IS 'Historical data from the original table. See original table comments for details.';

COMMENT ON COLUMN sims.education_programs_history.intl_exchange_program_eligibility IS 'Historical data from the original table. See original table comments for details.';

COMMENT ON COLUMN sims.education_programs_history.program_declaration IS 'Historical data from the original table. See original table comments for details.';

-- Restore the education_programs values from the program_data, which is always kept up to date,
-- using the same conversions previously executed by the API while saving the program.
-- Disable the history trigger to avoid creating history entries for the restore.
ALTER TABLE sims.education_programs DISABLE TRIGGER education_programs_history_trigger;

UPDATE sims.education_programs
SET
  other_regulatory_body = CASE
    WHEN program_data ->> 'regulatoryBody' = 'other' THEN NULLIF(program_data ->> 'otherRegulatoryBody', '')
  END,
  delivered_online_also_onsite = NULLIF(program_data ->> 'deliveredOnlineAlsoOnsite', ''),
  same_online_credits_earned = NULLIF(program_data ->> 'sameOnlineCreditsEarned', ''),
  earn_academic_credits_other_institution = NULLIF(
    program_data ->> 'earnAcademicCreditsOtherInstitution',
    ''
  ),
  esl_eligibility = program_data ->> 'eslEligibility',
  has_joint_institution = program_data ->> 'hasJointInstitution',
  has_joint_designated_institution = NULLIF(program_data ->> 'hasJointDesignatedInstitution', ''),
  min_hours_week = NULLIF(program_data ->> 'minHoursWeek', ''),
  min_hours_week_avi = NULLIF(program_data ->> 'minHoursWeekAvi', ''),
  has_minimum_age = COALESCE(
    program_data -> 'entranceRequirements' @> '["hasMinimumAge"]'::JSONB,
    FALSE
  ),
  min_high_school = COALESCE(
    program_data -> 'entranceRequirements' @> '["minHighSchool"]'::JSONB,
    FALSE
  ),
  requirements_by_institution = COALESCE(
    program_data -> 'entranceRequirements' @> '["requirementsByInstitution"]'::JSONB,
    FALSE
  ),
  requirements_by_bcita = COALESCE(
    program_data -> 'entranceRequirements' @> '["requirementsByBCITA"]'::JSONB,
    FALSE
  ),
  none_of_entrance_requirements = COALESCE(
    program_data -> 'entranceRequirements' @> '["noneOfTheAboveEntranceRequirements"]'::JSONB,
    FALSE
  ),
  is_wil_approved = NULLIF(program_data ->> 'isWILApproved', ''),
  wil_program_eligibility = NULLIF(program_data ->> 'wilProgramEligibility', ''),
  has_travel = program_data ->> 'hasTravel',
  travel_program_eligibility = NULLIF(program_data ->> 'travelProgramEligibility', ''),
  has_intl_exchange = program_data ->> 'hasIntlExchange',
  intl_exchange_program_eligibility = NULLIF(
    program_data ->> 'intlExchangeProgramEligibility',
    ''
  ),
  program_declaration = (program_data ->> 'programDeclaration')::BOOLEAN;

ALTER TABLE sims.education_programs ENABLE TRIGGER education_programs_history_trigger;

-- Restore the education_programs_history values from the backup column,
-- for the history records created before the columns were dropped.
UPDATE sims.education_programs_history
SET
  other_regulatory_body = legacy_columns_before_removal ->> 'other_regulatory_body',
  delivered_online_also_onsite = legacy_columns_before_removal ->> 'delivered_online_also_onsite',
  same_online_credits_earned = legacy_columns_before_removal ->> 'same_online_credits_earned',
  earn_academic_credits_other_institution = legacy_columns_before_removal ->> 'earn_academic_credits_other_institution',
  esl_eligibility = legacy_columns_before_removal ->> 'esl_eligibility',
  has_joint_institution = legacy_columns_before_removal ->> 'has_joint_institution',
  has_joint_designated_institution = legacy_columns_before_removal ->> 'has_joint_designated_institution',
  min_hours_week = legacy_columns_before_removal ->> 'min_hours_week',
  min_hours_week_avi = legacy_columns_before_removal ->> 'min_hours_week_avi',
  has_minimum_age = (legacy_columns_before_removal ->> 'has_minimum_age')::BOOLEAN,
  min_high_school = (legacy_columns_before_removal ->> 'min_high_school')::BOOLEAN,
  requirements_by_institution = (
    legacy_columns_before_removal ->> 'requirements_by_institution'
  )::BOOLEAN,
  requirements_by_bcita = (legacy_columns_before_removal ->> 'requirements_by_bcita')::BOOLEAN,
  none_of_entrance_requirements = (
    legacy_columns_before_removal ->> 'none_of_entrance_requirements'
  )::BOOLEAN,
  is_wil_approved = legacy_columns_before_removal ->> 'is_wil_approved',
  wil_program_eligibility = legacy_columns_before_removal ->> 'wil_program_eligibility',
  has_travel = legacy_columns_before_removal ->> 'has_travel',
  travel_program_eligibility = legacy_columns_before_removal ->> 'travel_program_eligibility',
  has_intl_exchange = legacy_columns_before_removal ->> 'has_intl_exchange',
  intl_exchange_program_eligibility = legacy_columns_before_removal ->> 'intl_exchange_program_eligibility',
  program_declaration = (legacy_columns_before_removal ->> 'program_declaration')::BOOLEAN
WHERE
  legacy_columns_before_removal IS NOT NULL;

-- Restore the education_programs_history values from the program_data,
-- for the history records created after the columns were dropped.
UPDATE sims.education_programs_history
SET
  other_regulatory_body = CASE
    WHEN program_data ->> 'regulatoryBody' = 'other' THEN NULLIF(program_data ->> 'otherRegulatoryBody', '')
  END,
  delivered_online_also_onsite = NULLIF(program_data ->> 'deliveredOnlineAlsoOnsite', ''),
  same_online_credits_earned = NULLIF(program_data ->> 'sameOnlineCreditsEarned', ''),
  earn_academic_credits_other_institution = NULLIF(
    program_data ->> 'earnAcademicCreditsOtherInstitution',
    ''
  ),
  esl_eligibility = program_data ->> 'eslEligibility',
  has_joint_institution = program_data ->> 'hasJointInstitution',
  has_joint_designated_institution = NULLIF(program_data ->> 'hasJointDesignatedInstitution', ''),
  min_hours_week = NULLIF(program_data ->> 'minHoursWeek', ''),
  min_hours_week_avi = NULLIF(program_data ->> 'minHoursWeekAvi', ''),
  has_minimum_age = COALESCE(
    program_data -> 'entranceRequirements' @> '["hasMinimumAge"]'::JSONB,
    FALSE
  ),
  min_high_school = COALESCE(
    program_data -> 'entranceRequirements' @> '["minHighSchool"]'::JSONB,
    FALSE
  ),
  requirements_by_institution = COALESCE(
    program_data -> 'entranceRequirements' @> '["requirementsByInstitution"]'::JSONB,
    FALSE
  ),
  requirements_by_bcita = COALESCE(
    program_data -> 'entranceRequirements' @> '["requirementsByBCITA"]'::JSONB,
    FALSE
  ),
  none_of_entrance_requirements = COALESCE(
    program_data -> 'entranceRequirements' @> '["noneOfTheAboveEntranceRequirements"]'::JSONB,
    FALSE
  ),
  is_wil_approved = NULLIF(program_data ->> 'isWILApproved', ''),
  wil_program_eligibility = NULLIF(program_data ->> 'wilProgramEligibility', ''),
  has_travel = program_data ->> 'hasTravel',
  travel_program_eligibility = NULLIF(program_data ->> 'travelProgramEligibility', ''),
  has_intl_exchange = program_data ->> 'hasIntlExchange',
  intl_exchange_program_eligibility = NULLIF(
    program_data ->> 'intlExchangeProgramEligibility',
    ''
  ),
  program_declaration = (program_data ->> 'programDeclaration')::BOOLEAN
WHERE
  legacy_columns_before_removal IS NULL
  AND program_data IS NOT NULL;

-- Restore the NOT NULL constraints of the education_programs columns.
ALTER TABLE sims.education_programs
ALTER COLUMN esl_eligibility
SET NOT NULL,
ALTER COLUMN has_joint_institution
SET NOT NULL,
ALTER COLUMN has_travel
SET NOT NULL,
ALTER COLUMN has_intl_exchange
SET NOT NULL,
ALTER COLUMN program_declaration
SET NOT NULL;

-- Drop the backup column from education_programs and education_programs_history tables.
ALTER TABLE sims.education_programs
DROP COLUMN legacy_columns_before_removal;

ALTER TABLE sims.education_programs_history
DROP COLUMN legacy_columns_before_removal;
