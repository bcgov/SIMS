ALTER TABLE
  sims.queue_configurations
ADD
  COLUMN queue_settings JSONB;

COMMENT ON COLUMN sims.queue_configurations.queue_settings IS 'Represents advanced settings to control additional queue behavior.';
