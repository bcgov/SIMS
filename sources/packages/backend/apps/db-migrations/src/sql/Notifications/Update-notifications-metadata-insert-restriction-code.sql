-- Update notifications metadata to add restriction code for institution restrictions blocking assessment notification.
UPDATE sims.notifications
SET
  metadata = JSONB_SET(
    metadata,
    '{restrictionCode}',
    TO_JSONB('SUS'::TEXT)
  )
WHERE
  notification_message_id = 42;