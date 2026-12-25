-- The queue_settings column was used only by the legacy Bull queues,
-- which were all migrated to BullMQ.
ALTER TABLE
  sims.queue_configurations DROP COLUMN queue_settings;
