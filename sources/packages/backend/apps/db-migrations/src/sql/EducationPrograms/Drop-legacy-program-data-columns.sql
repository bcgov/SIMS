-- Drop the education programs columns whose values are only persisted in the program_data
-- and are no longer read by any other area of the system.
-- Add legacy_columns_before_removal to education_programs and education_programs_history tables
-- to keep the history values of the dropped columns for rollback purposes, since the history
-- records created before the program_data was introduced do not have the program_data populated.
-- The education_programs values are restored, during the rollback, from the program_data, which
-- is always kept up to date, hence the column is not populated for the education_programs table.
-- Both tables must be changed together to keep the columns aligned for the history trigger.
ALTER TABLE sims.education_programs
ADD COLUMN legacy_columns_before_removal JSONB;

COMMENT ON COLUMN sims.education_programs.legacy_columns_before_removal IS 'Column created to store, in the history table, the values of the education program columns dropped after their values started to be persisted in the program data, for rollback.';

ALTER TABLE sims.education_programs_history
ADD COLUMN legacy_columns_before_removal JSONB;

COMMENT ON COLUMN sims.education_programs_history.legacy_columns_before_removal IS 'Historical data from the original table. See original table comments for details.';

-- Keep the values of the columns to be dropped for all the history records.
UPDATE sims.education_programs_history
SET
  legacy_columns_before_removal = JSONB_BUILD_OBJECT(
    'other_regulatory_body',
    other_regulatory_body,
    'delivered_online_also_onsite',
    delivered_online_also_onsite,
    'same_online_credits_earned',
    same_online_credits_earned,
    'earn_academic_credits_other_institution',
    earn_academic_credits_other_institution,
    'esl_eligibility',
    esl_eligibility,
    'has_joint_institution',
    has_joint_institution,
    'has_joint_designated_institution',
    has_joint_designated_institution,
    'min_hours_week',
    min_hours_week,
    'min_hours_week_avi',
    min_hours_week_avi,
    'has_minimum_age',
    has_minimum_age,
    'min_high_school',
    min_high_school,
    'requirements_by_institution',
    requirements_by_institution,
    'requirements_by_bcita',
    requirements_by_bcita,
    'none_of_entrance_requirements',
    none_of_entrance_requirements,
    'is_wil_approved',
    is_wil_approved,
    'wil_program_eligibility',
    wil_program_eligibility,
    'has_travel',
    has_travel,
    'travel_program_eligibility',
    travel_program_eligibility,
    'has_intl_exchange',
    has_intl_exchange,
    'intl_exchange_program_eligibility',
    intl_exchange_program_eligibility,
    'program_declaration',
    program_declaration
  );

-- Drop the columns from education_programs and education_programs_history tables.
ALTER TABLE sims.education_programs
DROP COLUMN other_regulatory_body,
DROP COLUMN delivered_online_also_onsite,
DROP COLUMN same_online_credits_earned,
DROP COLUMN earn_academic_credits_other_institution,
DROP COLUMN esl_eligibility,
DROP COLUMN has_joint_institution,
DROP COLUMN has_joint_designated_institution,
DROP COLUMN min_hours_week,
DROP COLUMN min_hours_week_avi,
DROP COLUMN has_minimum_age,
DROP COLUMN min_high_school,
DROP COLUMN requirements_by_institution,
DROP COLUMN requirements_by_bcita,
DROP COLUMN none_of_entrance_requirements,
DROP COLUMN is_wil_approved,
DROP COLUMN wil_program_eligibility,
DROP COLUMN has_travel,
DROP COLUMN travel_program_eligibility,
DROP COLUMN has_intl_exchange,
DROP COLUMN intl_exchange_program_eligibility,
DROP COLUMN program_declaration;

ALTER TABLE sims.education_programs_history
DROP COLUMN other_regulatory_body,
DROP COLUMN delivered_online_also_onsite,
DROP COLUMN same_online_credits_earned,
DROP COLUMN earn_academic_credits_other_institution,
DROP COLUMN esl_eligibility,
DROP COLUMN has_joint_institution,
DROP COLUMN has_joint_designated_institution,
DROP COLUMN min_hours_week,
DROP COLUMN min_hours_week_avi,
DROP COLUMN has_minimum_age,
DROP COLUMN min_high_school,
DROP COLUMN requirements_by_institution,
DROP COLUMN requirements_by_bcita,
DROP COLUMN none_of_entrance_requirements,
DROP COLUMN is_wil_approved,
DROP COLUMN wil_program_eligibility,
DROP COLUMN has_travel,
DROP COLUMN travel_program_eligibility,
DROP COLUMN has_intl_exchange,
DROP COLUMN intl_exchange_program_eligibility,
DROP COLUMN program_declaration;
