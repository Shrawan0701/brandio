-- Subscription auto-renew & cancellation state
ALTER TABLE users ADD COLUMN IF NOT EXISTS auto_renew BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS cancel_at_period_end BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS subscription_status VARCHAR(30) NOT NULL DEFAULT 'inactive';
ALTER TABLE users ADD COLUMN IF NOT EXISTS dodo_subscription_id TEXT NULL;

UPDATE users
SET subscription_status = CASE
  WHEN plan = 'pro' AND (plan_expiry IS NULL OR plan_expiry > NOW()) THEN 'active'
  WHEN plan = 'pro' THEN 'expired'
  ELSE 'inactive'
END
WHERE subscription_status = 'inactive' AND plan = 'pro';
