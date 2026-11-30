-- Migrate payments metadata for Dodo Payments & add Expo push notification tokens.
-- Historical razorpay_* columns are preserved nullable for existing records.

ALTER TABLE payments
  ADD COLUMN IF NOT EXISTS provider VARCHAR(20) NOT NULL DEFAULT 'dodo';

ALTER TABLE payments
  ADD COLUMN IF NOT EXISTS dodo_session_id TEXT NULL;

ALTER TABLE payments
  ADD COLUMN IF NOT EXISTS dodo_payment_id TEXT NULL;

ALTER TABLE payments
  ADD COLUMN IF NOT EXISTS webhook_event_id TEXT NULL;

CREATE INDEX IF NOT EXISTS idx_payments_dodo_payment ON payments(dodo_payment_id);
CREATE INDEX IF NOT EXISTS idx_payments_dodo_session ON payments(dodo_session_id);
CREATE INDEX IF NOT EXISTS idx_payments_webhook_event ON payments(webhook_event_id);

CREATE TABLE IF NOT EXISTS push_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  platform VARCHAR(20) NOT NULL DEFAULT 'unknown',
  device_name VARCHAR(120) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_push_tokens_user ON push_tokens(user_id);
