-- The default is used only to populate the existing configurations, resetting the program
-- declaration and requiring it to be confirmed again when a program is renewed or fully
-- updated using a different configuration.
ALTER TABLE sims.education_programs_configurations
ADD COLUMN program_data_adaptation JSONB NOT NULL DEFAULT '{"programDeclaration": null}'::jsonb;

COMMENT ON COLUMN sims.education_programs_configurations.program_data_adaptation IS 'Adaptation applied to the program data saved with another configuration before it is used with this configuration. An empty object means no adaptation.';

-- The default is removed to require the adaptation to be explicitly provided for every new configuration.
ALTER TABLE sims.education_programs_configurations
ALTER COLUMN program_data_adaptation
DROP DEFAULT;