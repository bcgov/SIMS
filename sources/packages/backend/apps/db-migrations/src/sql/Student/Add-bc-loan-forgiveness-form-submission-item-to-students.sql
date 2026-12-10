ALTER TABLE
    sims.students
ADD
    COLUMN bc_loan_forgiveness_form_submission_item_id INT REFERENCES sims.form_submission_items (id);

COMMENT ON COLUMN sims.students.bc_loan_forgiveness_form_submission_item_id IS 'Form submission item approved by the ministry for the first successful BC Loan Forgiveness application of the student. When present, the BC Loan Forgiveness management page is available for the student.';

-- History table new column.
ALTER TABLE
    sims.students_history
ADD
    COLUMN bc_loan_forgiveness_form_submission_item_id INT;

COMMENT ON COLUMN sims.students_history.bc_loan_forgiveness_form_submission_item_id IS 'Historical data from the original table. See original table comments for details.';
