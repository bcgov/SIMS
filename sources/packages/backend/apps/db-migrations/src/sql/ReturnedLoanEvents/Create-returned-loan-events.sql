CREATE TABLE
  sims.returned_loan_events (
    id SERIAL PRIMARY KEY,
    event_status sims.returned_loan_event_status NOT NULL,
    preceding_event INT REFERENCES sims.returned_loan_events (id),
    parent_event INT REFERENCES sims.returned_loan_events (id),
    event_status_updated_by INT REFERENCES sims.users (id),
    event_status_updated_on TIMESTAMP WITH TIME ZONE,
    file_name VARCHAR(50) NOT NULL,
    file_sequence_number INT NOT NULL,
    file_creation_date DATE NOT NULL,
    SIN CHAR(9) NOT NULL,
    last_name VARCHAR(40) NOT NULL,
    first_name VARCHAR(20),
    middle_names VARCHAR(40),
    date_of_birth DATE NOT NULL,
    gender VARCHAR(100) NOT NULL CHECK (
      sims.is_valid_system_lookup_key (
        gender::TEXT,
        'Returned loan customer gender'::TEXT
      )
    ),
    email VARCHAR(300),
    address_name VARCHAR(65),
    address_line_1 VARCHAR(50),
    address_line_2 VARCHAR(50),
    city VARCHAR(30),
    country VARCHAR(28),
    province_code VARCHAR(100) CHECK (
      sims.is_valid_system_lookup_key (province_code::TEXT, 'Province'::TEXT)
    ),
    postal_zip_code VARCHAR(15),
    home_phone VARCHAR(10),
    other_phone VARCHAR(10),
    address_effective_date DATE,
    address_end_date DATE,
    return_reason VARCHAR(100) NOT NULL CHECK (
      sims.is_valid_system_lookup_key (
        return_reason::TEXT,
        'Returned loan reasons'::TEXT
      )
    ),
    loan_type CHAR(2),
    loan_agreement_type VARCHAR(6),
    issuing_province CHAR(2),
    education_institution_code CHAR(4),
    loan_class CHAR(1),
    loan_identification_division_code CHAR(1) NOT NULL,
    loan_identification_loan_number INT NOT NULL,
    contract_number INT NOT NULL,
    consolidation_date DATE,
    event_date DATE NOT NULL,
    acknowledgment_date DATE,
    original_due_date DATE NOT NULL,
    calculated_limitation_start_date DATE NOT NULL,
    review_threshold_date DATE NOT NULL,
    study_end_month DATE,
    original_balance NUMERIC(8, 2),
    total_principal_outstanding NUMERIC(8, 2) NOT NULL,
    accrued_interest NUMERIC(8, 2) NOT NULL,
    total_returned_amount NUMERIC(8, 2) NOT NULL,
    interest_owing_from_date DATE,
    interest_owing_to_date DATE,
    interest_rate_type CHAR(3),
    fixed_interest_rate NUMERIC(6, 4),
    variable_interest_spread NUMERIC(6, 4),
    -- Audit columns
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    creator INT NOT NULL REFERENCES sims.users (id),
    modifier INT NULL DEFAULT NULL REFERENCES sims.users (id),
    -- Ensure event status updated fields are provided when the event status is completed.
    CONSTRAINT returned_loan_events_status_updated_fields_required_constraint CHECK (
      event_status != 'Completed'::sims.returned_loan_event_status
      OR (
        event_status_updated_by IS NOT NULL
        AND event_status_updated_on IS NOT NULL
      )
    )
  );

-- ## Comments
COMMENT ON TABLE sims.returned_loan_events IS 'Returned loan events.';

COMMENT ON COLUMN sims.returned_loan_events.id IS 'Auto-generated sequential primary key column.';

COMMENT ON COLUMN sims.returned_loan_events.event_status IS 'Event status of the returned loan event.';

COMMENT ON COLUMN sims.returned_loan_events.preceding_event IS 'The immediate previous version of the returned loan event.';

COMMENT ON COLUMN sims.returned_loan_events.parent_event IS 'The parent or first version of the returned loan event.';

COMMENT ON COLUMN sims.returned_loan_events.event_status_updated_by IS 'User who updated the event status.';

COMMENT ON COLUMN sims.returned_loan_events.event_status_updated_on IS 'Timestamp when the event status was updated.';

COMMENT ON COLUMN sims.returned_loan_events.return_reason IS 'Return reason.';

COMMENT ON COLUMN sims.returned_loan_events.file_name IS 'Returned loan file name.';

COMMENT ON COLUMN sims.returned_loan_events.file_sequence_number IS 'Returned loan file sequence number.';

COMMENT ON COLUMN sims.returned_loan_events.file_creation_date IS 'Returned loan file creation date.';

COMMENT ON COLUMN sims.returned_loan_events.sin IS 'Customer number (Social Insurance Number).';

COMMENT ON COLUMN sims.returned_loan_events.last_name IS 'Customer last name.';

COMMENT ON COLUMN sims.returned_loan_events.first_name IS 'Customer first name.';

COMMENT ON COLUMN sims.returned_loan_events.middle_names IS 'Customer middle names.';

COMMENT ON COLUMN sims.returned_loan_events.date_of_birth IS 'Customer birth date.';

COMMENT ON COLUMN sims.returned_loan_events.gender IS 'Customer gender.';

COMMENT ON COLUMN sims.returned_loan_events.email IS 'Customer email.';

COMMENT ON COLUMN sims.returned_loan_events.address_name IS 'The name that should appear on mail outs for this address. This includes ''In Care Of'' addresses.';

COMMENT ON COLUMN sims.returned_loan_events.address_line_1 IS 'Customer address line 1.';

COMMENT ON COLUMN sims.returned_loan_events.address_line_2 IS 'Customer address line 2.';

COMMENT ON COLUMN sims.returned_loan_events.city IS 'Customer address city.';

COMMENT ON COLUMN sims.returned_loan_events.province_code IS 'Customer address province code. Applicable to Canadian address only.';

COMMENT ON COLUMN sims.returned_loan_events.country IS 'Customer address country code.';

COMMENT ON COLUMN sims.returned_loan_events.postal_zip_code IS 'Customer address postal code.';

COMMENT ON COLUMN sims.returned_loan_events.home_phone IS 'Customer home phone number.';

COMMENT ON COLUMN sims.returned_loan_events.other_phone IS 'Customer other phone number (Business or overseas).';

COMMENT ON COLUMN sims.returned_loan_events.address_effective_date IS 'Date that the address information was last updated.';

COMMENT ON COLUMN sims.returned_loan_events.address_end_date IS 'The date when the address is no longer valid.';

COMMENT ON COLUMN sims.returned_loan_events.loan_type IS 'Type of loan. FS - full-time loan, PS - part-time loan.';

COMMENT ON COLUMN sims.returned_loan_events.loan_agreement_type IS 'Type of loan agreement.';

COMMENT ON COLUMN sims.returned_loan_events.issuing_province IS 'Issuing province.';

COMMENT ON COLUMN sims.returned_loan_events.education_institution_code IS 'Education institution code.';

COMMENT ON COLUMN sims.returned_loan_events.loan_class IS 'Loan class.';

COMMENT ON COLUMN sims.returned_loan_events.loan_identification_division_code IS 'Service provider loan identification number - division code.';

COMMENT ON COLUMN sims.returned_loan_events.loan_identification_loan_number IS 'Service provider loan identification number - loan number.';

COMMENT ON COLUMN sims.returned_loan_events.contract_number IS 'Contract number.';

COMMENT ON COLUMN sims.returned_loan_events.consolidation_date IS 'Consolidation date.';

COMMENT ON COLUMN sims.returned_loan_events.event_date IS 'Date of ''Return to Government'' event.';

COMMENT ON COLUMN sims.returned_loan_events.acknowledgment_date IS 'Date the borrower last acknowledged the debt in writing.';

COMMENT ON COLUMN sims.returned_loan_events.original_due_date IS 'The final limitation start date provided by ministry user.';

COMMENT ON COLUMN sims.returned_loan_events.calculated_limitation_start_date IS 'The limitation start date calculated based on event date.';

COMMENT ON COLUMN sims.returned_loan_events.review_threshold_date IS 'Threshold date which is calculated based on file creation date to identify if calculated limitation start date falls within this date.';

COMMENT ON COLUMN sims.returned_loan_events.study_end_month IS 'Study end month stored as a date using first day of the month (e.g. 2026-10 is stored as 2026-10-01).';

COMMENT ON COLUMN sims.returned_loan_events.original_balance IS 'Original debt from this account.';

COMMENT ON COLUMN sims.returned_loan_events.total_principal_outstanding IS 'Total principal outstanding of the loan at time of return.';

COMMENT ON COLUMN sims.returned_loan_events.accrued_interest IS 'Accrued interest calculating from interest owing from date up to interest owing to date.';

COMMENT ON COLUMN sims.returned_loan_events.total_returned_amount IS 'Total returned amount.';

COMMENT ON COLUMN sims.returned_loan_events.interest_owing_from_date IS 'Interest owing from date.';

COMMENT ON COLUMN sims.returned_loan_events.interest_owing_to_date IS 'Interest owing to date.';

COMMENT ON COLUMN sims.returned_loan_events.interest_rate_type IS 'Interest rate type. FXD - fixed interest rate, PR+ - prime plus interest (variable).';

COMMENT ON COLUMN sims.returned_loan_events.fixed_interest_rate IS 'Interest rate (fixed rate).';

COMMENT ON COLUMN sims.returned_loan_events.variable_interest_spread IS 'Interest spread for floating rate.';

COMMENT ON COLUMN sims.returned_loan_events.created_at IS 'Record creation timestamp.';

COMMENT ON COLUMN sims.returned_loan_events.updated_at IS 'Record update timestamp.';

COMMENT ON COLUMN sims.returned_loan_events.creator IS 'Creator of the record.';

COMMENT ON COLUMN sims.returned_loan_events.modifier IS 'Modifier of the record.';

CREATE UNIQUE INDEX returned_loan_events_unique_customer_loan_event ON sims.returned_loan_events (
  SIN,
  file_creation_date,
  file_sequence_number,
  loan_identification_division_code,
  loan_identification_loan_number,
  contract_number
)
WHERE
  event_status != 'Edited';

COMMENT ON INDEX sims.returned_loan_events_unique_customer_loan_event IS 'Enforces uniqueness of returned loan events for a customer returned loan received in a returned loan response file. This is applicable only for events that are not edited.';

CREATE INDEX customer_first_name_last_name ON sims.returned_loan_events USING gin (
  (COALESCE(first_name || ' ', '') || last_name) gin_trgm_ops
);

COMMENT ON INDEX sims.customer_first_name_last_name IS 'Index to optimize searches by customer first and last name using trigram search.';