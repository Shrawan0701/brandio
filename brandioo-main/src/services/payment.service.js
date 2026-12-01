import dodo, { DODO_ENVIRONMENT } from "../config/dodo.js";
import pool from "../config/db.js";
import { getDodoProductId, getPricing, isValidPlanType, PLAN_MONTHS } from "../utils/pricing.js";

const paymentError = (message, status = 400) => Object.assign(new Error(message), { status });

export const createCheckoutSession = async (userId, planType, { platform = "web" } = {}) => {
  const { rows } = await pool.query(
    `SELECT id, username, email, country_code FROM users WHERE id=$1`,
    [userId]
  );

  if (!rows.length) throw paymentError("Account not found");
  const user = rows[0];
  const pricing = getPricing(user.country_code, planType);
  const productId = getDodoProductId(user.country_code, planType);

  const clientBase = (process.env.CLIENT_URL || "https://www.brandio.space").replace(/\/+$/, "");
  const queryFlag = platform === "mobile" ? "dodo_mobile_return=1" : "dodo_return=1";
  const returnUrl = `${clientBase}/billing?${queryFlag}&plan=${encodeURIComponent(planType)}`;

  const session = await dodo.checkoutSessions.create({
    product_cart: [
      {
        product_id: productId,
        quantity: 1
      }
    ],
    billing_currency: pricing.currency,
    minimal_address: true,
    billing_address: {
      country: String(user.country_code || "IN").toUpperCase()
    },
    customer: {
      email: user.email,
      name: user.username || undefined
    },
    return_url: returnUrl,
    metadata: {
      user_id: String(user.id),
      plan: planType,
      expected_amount: String(pricing.amount),
      expected_currency: pricing.currency,
      platform: String(platform || "web")
    }
  });

  return {
    sessionId: session.session_id,
    checkoutUrl: session.checkout_url,
    amount: pricing.amount,
    currency: pricing.currency,
    environment: DODO_ENVIRONMENT,
    returnUrl
  };
};

// Both client confirmation and webhooks verify the authoritative Dodo payment object.
// The advisory lock prevents duplicate deliveries from extending the subscription twice.
export const activateDodoPayment = async ({
  payment,
  sessionId = null,
  userId = null,
  planType = null,
  webhookEventId = null
}) => {
  const metadata = payment?.metadata || {};
  const ownerId = metadata.user_id;
  const purchasedPlan = metadata.plan;

  if (!ownerId || !isValidPlanType(purchasedPlan)) {
    throw paymentError("Invalid payment metadata");
  }
  if ((userId && String(ownerId) !== String(userId)) || (planType && purchasedPlan !== planType)) {
    throw paymentError("Payment does not match this account or plan");
  }

  const dodoPaymentId = payment?.payment_id || payment?.id;
  if (!dodoPaymentId || payment?.status !== "succeeded") {
    throw paymentError("Payment has not succeeded");
  }

  const paidAmountMinor = Number(payment.total_amount ?? payment.amount ?? 0);
  const paidCurrency = String(payment.currency || metadata.expected_currency || "").toUpperCase();
  const expectedAmountMinor = Number(metadata.expected_amount || 0);
  const expectedCurrency = String(metadata.expected_currency || paidCurrency).toUpperCase();

  if (!Number.isFinite(paidAmountMinor) || paidAmountMinor <= 0) {
    throw paymentError("Payment amount is invalid");
  }

  if (expectedAmountMinor > 0 && paidCurrency === expectedCurrency && paidAmountMinor < expectedAmountMinor) {
    throw paymentError("Payment was not captured for the full plan amount");
  }

  const lockKey = String(dodoPaymentId || sessionId);
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))", [lockKey]);

    const existing = await client.query(
      `SELECT id FROM payments
       WHERE status='success'
         AND (
           dodo_payment_id = $1
           OR ($2::text IS NOT NULL AND dodo_session_id = $2)
           OR ($3::text IS NOT NULL AND webhook_event_id = $3)
         )`,
      [dodoPaymentId, sessionId, webhookEventId]
    );

    if (existing.rows.length) {
      await client.query("COMMIT");
      return {
        userId: ownerId,
        planType: purchasedPlan,
        activated: false,
        paymentId: dodoPaymentId,
        amount: paidAmountMinor / 100,
        currency: paidCurrency
      };
    }

    const dodoSubId = payment?.subscription_id || null;

    const updated = await client.query(
      `UPDATE users
       SET plan='pro',
           plan_expiry=GREATEST(COALESCE(plan_expiry, NOW()), NOW()) + make_interval(months => $2::int),
           auto_renew=TRUE,
           cancel_at_period_end=FALSE,
           subscription_status='active',
           dodo_subscription_id=COALESCE($3, dodo_subscription_id)
       WHERE id=$1
       RETURNING id`,
      [ownerId, PLAN_MONTHS[purchasedPlan], dodoSubId]
    );

    if (!updated.rows.length) throw paymentError("Account not found");

    await client.query(
      `INSERT INTO payments
       (user_id, provider, dodo_session_id, dodo_payment_id, webhook_event_id, amount, currency, plan, status)
       VALUES ($1,'dodo',$2,$3,$4,$5,$6,$7,'success')`,
      [ownerId, sessionId, dodoPaymentId, webhookEventId, paidAmountMinor / 100, paidCurrency || "USD", purchasedPlan]
    );

    await client.query("COMMIT");
    return {
      userId: ownerId,
      planType: purchasedPlan,
      activated: true,
      paymentId: dodoPaymentId,
      amount: paidAmountMinor / 100,
      currency: paidCurrency
    };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};

export const verifyCheckoutSession = async (userId, { sessionId = null, paymentId = null, planType = null } = {}) => {
  let resolvedPaymentId = paymentId || null;
  let session = null;

  if (sessionId) {
    session = await dodo.checkoutSessions.retrieve(sessionId);
    resolvedPaymentId = session?.payment_id || resolvedPaymentId;
  }

  if (!resolvedPaymentId) {
    return {
      status: session?.payment_status || "pending",
      activated: false,
      sessionId
    };
  }

  const payment = await dodo.payments.retrieve(resolvedPaymentId);
  if (payment?.status !== "succeeded") {
    return {
      status: payment?.status || session?.payment_status || "pending",
      activated: false,
      sessionId,
      paymentId: resolvedPaymentId
    };
  }

  const activation = await activateDodoPayment({
    payment,
    sessionId,
    userId,
    planType
  });

  return {
    status: "succeeded",
    ...activation,
    sessionId
  };
};

export const updateSubscriptionAutoRenew = async (userId, autoRenew) => {
  const { rows } = await pool.query(
    `SELECT id, plan, plan_expiry, dodo_subscription_id FROM users WHERE id=$1`,
    [userId]
  );
  const user = rows[0];
  if (!user) throw paymentError("Account not found", 404);

  const activePro =
    user.plan === "pro" && (!user.plan_expiry || new Date(user.plan_expiry) > new Date());
  if (!activePro) {
    throw paymentError("No active Pro subscription found", 400);
  }

  const nextAutoRenew = Boolean(autoRenew);
  if (user.dodo_subscription_id) {
    try {
      await dodo.subscriptions.update(user.dodo_subscription_id, {
        cancel_at_next_billing_date: !nextAutoRenew
      });
    } catch (err) {
      console.error("SUBSCRIPTION_AUTORENEW_SYNC_WARN:", err?.message || err);
    }
  }

  await pool.query(
    `UPDATE users
     SET auto_renew = $2,
         cancel_at_period_end = $3,
         subscription_status = CASE WHEN $2 THEN 'active' ELSE 'cancelling' END
     WHERE id = $1`,
    [userId, nextAutoRenew, !nextAutoRenew]
  );

  return { autoRenew: nextAutoRenew, cancelAtPeriodEnd: !nextAutoRenew };
};

export const cancelUserSubscription = async (userId, reason = "Cancelled by customer") => {
  const { rows } = await pool.query(
    `SELECT id, plan, plan_expiry, dodo_subscription_id FROM users WHERE id=$1`,
    [userId]
  );
  const user = rows[0];
  if (!user) throw paymentError("Account not found", 404);

  const activePro =
    user.plan === "pro" && (!user.plan_expiry || new Date(user.plan_expiry) > new Date());
  if (!activePro) {
    throw paymentError("No active Pro subscription found", 400);
  }

  if (user.dodo_subscription_id) {
    try {
      await dodo.subscriptions.update(user.dodo_subscription_id, {
        cancel_at_next_billing_date: true,
        cancel_reason: "cancelled_by_customer",
        cancellation_comment: String(reason || "Cancelled by customer").slice(0, 240)
      });
    } catch (err) {
      console.error("SUBSCRIPTION_CANCEL_SYNC_WARN:", err?.message || err);
    }
  }

  await pool.query(
    `UPDATE users
     SET auto_renew = FALSE,
         cancel_at_period_end = TRUE,
         subscription_status = 'cancelled'
     WHERE id = $1`,
    [userId]
  );

  return { cancelled: true, planExpiry: user.plan_expiry };
};

export const handleSubscriptionWebhook = async (eventType, data = {}) => {
  const subId = data?.subscription_id || data?.id || null;
  const metaUserId = data?.metadata?.user_id || null;
  if (!subId && !metaUserId) return null;

  const { rows } = await pool.query(
    `SELECT id FROM users
     WHERE ($1::uuid IS NOT NULL AND id = $1::uuid)
        OR ($2::text IS NOT NULL AND dodo_subscription_id = $2)
     LIMIT 1`,
    [metaUserId, subId]
  );
  if (!rows.length) return null;
  const userId = rows[0].id;

  if (eventType === "subscription.active") {
    await pool.query(
      `UPDATE users
       SET subscription_status = 'active',
           auto_renew = CASE WHEN $3::boolean IS NOT NULL THEN NOT $3::boolean ELSE TRUE END,
           cancel_at_period_end = COALESCE($3::boolean, FALSE),
           dodo_subscription_id = COALESCE($2, dodo_subscription_id)
       WHERE id = $1`,
      [
        userId,
        subId,
        typeof data?.cancel_at_next_billing_date === "boolean"
          ? data.cancel_at_next_billing_date
          : null
      ]
    );
  } else if (eventType === "subscription.renewed") {
    const nextBilling = data?.next_billing_date ? new Date(data.next_billing_date) : null;
    await pool.query(
      `UPDATE users
       SET plan = 'pro',
           subscription_status = 'active',
           auto_renew = CASE WHEN $3::boolean IS NOT NULL THEN NOT $3::boolean ELSE TRUE END,
           cancel_at_period_end = COALESCE($3::boolean, FALSE),
           dodo_subscription_id = COALESCE($2, dodo_subscription_id),
           plan_expiry = CASE
             WHEN $4::timestamp IS NOT NULL AND $4::timestamp > COALESCE(plan_expiry, NOW())
               THEN $4::timestamp
             ELSE plan_expiry
           END
       WHERE id = $1`,
      [
        userId,
        subId,
        typeof data?.cancel_at_next_billing_date === "boolean"
          ? data.cancel_at_next_billing_date
          : null,
        nextBilling && !Number.isNaN(nextBilling.getTime()) ? nextBilling : null
      ]
    );
  } else if (eventType === "subscription.cancelled") {
    await pool.query(
      `UPDATE users
       SET auto_renew = FALSE,
           cancel_at_period_end = TRUE,
           subscription_status = 'cancelled',
           dodo_subscription_id = COALESCE($2, dodo_subscription_id)
       WHERE id = $1`,
      [userId, subId]
    );
  } else if (eventType === "subscription.expired") {
    await pool.query(
      `UPDATE users
       SET plan = 'free',
           auto_renew = FALSE,
           cancel_at_period_end = FALSE,
           subscription_status = 'expired'
       WHERE id = $1`,
      [userId]
    );
  }

  return userId;
};
