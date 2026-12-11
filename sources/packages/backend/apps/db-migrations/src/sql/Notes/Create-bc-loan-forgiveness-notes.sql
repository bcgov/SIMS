CREATE TABLE IF NOT EXISTS sims.bc_loan_forgiveness_notes (
    id SERIAL PRIMARY KEY,
    student_id INT NOT NULL REFERENCES sims.students(id),
    note_id INT NOT NULL REFERENCES sims.notes(id)
);

-- Comments for table and column
COMMENT ON TABLE sims.bc_loan_forgiveness_notes IS 'Table that holds many to many mapping for the BC Loan Forgiveness notes of a student. Kept separate from the student notes to ensure they are never exposed along with the general student notes.';

COMMENT ON COLUMN sims.bc_loan_forgiveness_notes.id IS 'Auto-generated sequential primary key column.';

COMMENT ON COLUMN sims.bc_loan_forgiveness_notes.student_id IS 'Reference to student id in students table.';

COMMENT ON COLUMN sims.bc_loan_forgiveness_notes.note_id IS 'Reference to note id in notes table.';
