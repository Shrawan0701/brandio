import crypto from "crypto";
import dodo from "../config/dodo.js";
import {
  activateDodoPayment,
  cancelUserSubscription,
  createCheckoutSession,
  handleSubscriptionWebhook,
  updateSubscriptionAutoRenew,
  verifyCheckoutSession
} from "../services/payment.service.js";
import { isValidPlanType } from "../utils/pricing.js";
import pool from "../config/db.js";
import {
  sendPaymentActivatedEmail,
  sendSubscriptionUpdatedEmail
} from "../services/email.service.js";
import { createNotificationOnce } from "../services/notification.service.js";

const announceActivation = ({ user, planType, paymentId, amount, currency }) => {
  createNotificationOnce({
    userId: user.id,
    eventKey: `subscription:${paymentId}:payment_success`,
    type: "subscription_payment_success",
    title: "Plan activated",
    message: `Your PRO ${planType} plan is now active.`,
    entityType: "subscription",
    actionUrl: "/billing",
    metadata: { planType, paymentId }
  }).catch(() => {});

  sendPaymentActivatedEmail({
    to: user.email,
    username: user.username,
    planType,
    planExpiry: user.plan_expiry,
    amount,
    currency,
    userId: user.id
  }).catch(() => {});
};

const getPaymentUser = async (userId) => {
  const { rows } = await pool.query(
    `SELECT id, username, public_slug, email, plan, plan_expiry, country_code,
            auto_renew, cancel_at_period_end, subscription_status, dodo_subscription_id,
            deal_creations_used, profile_image_url, social_links, media_kit_enabled, media_kit
     FROM users WHERE id=$1`,
    [userId]
  );
  return rows[0];
};

export const upgrade = async (req, res, next) => {
  try {
    const { planType, platform } = req.body || {};
    const userId = req.user.id;

    if (!isValidPlanType(planType)) {
      return res.status(400).json({ message: "Invalid plan" });
    }

    const session = await createCheckoutSession(userId, planType, { platform });

    res.json({
      provider: "dodo",
      ...session
    });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ message: err.message });
    console.error("DODO UPGRADE ERROR:", err);
    next(err);
  }
};

export const confirmUpgrade = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { planType, sessionId, paymentId } = req.body || {};

    if (planType && !isValidPlanType(planType)) {
      return res.status(400).json({ message: "Invalid plan" });
    }

    if (!sessionId && !paymentId) {
      return res.status(400).json({ message: "Missing checkout session or payment reference" });
    }

    const result = await verifyCheckoutSession(userId, {
      sessionId: sessionId || null,
      paymentId: paymentId || null,
      planType: planType || null
    });

    const user = await getPaymentUser(userId);
    if (result.activated && user) {
      announceActivation({
        user,
        planType: result.planType,
        paymentId: result.paymentId,
        amount: result.amount,
        currency: result.currency
      });
    }

    res.json({
      status: result.status,
      activated: Boolean(result.activated),
      user
    });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ message: err.message });
    next(err);
  }
};

export const checkoutStatus = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { sessionId } = req.params;
    const planType = req.query.plan || null;

    if (!sessionId) {
      return res.status(400).json({ message: "Session ID is required" });
    }

    const result = await verifyCheckoutSession(userId, { sessionId, planType });
    const user = await getPaymentUser(userId);

    if (result.activated && user) {
      announceActivation({
        user,
        planType: result.planType,
        paymentId: result.paymentId,
        amount: result.amount,
        currency: result.currency
      });
    }

    res.json({
      status: result.status,
      activated: Boolean(result.activated),
      user
    });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ message: err.message });
    next(err);
  }
};

const verifyStandardWebhookSignature = (rawBody, headers, secret) => {
  if (!secret || !headers["webhook-id"] || !headers["webhook-timestamp"] || !headers["webhook-signature"]) {
    return false;
  }
  const keyBytes = Buffer.from(secret.replace(/^whsec_/, ""), "base64");
  const signedPayload = `${headers["webhook-id"]}.${headers["webhook-timestamp"]}.${rawBody}`;
  const expected = crypto.createHmac("sha256", keyBytes).update(signedPayload).digest("base64");
  const expectedBuf = Buffer.from(expected, "utf8");

  return String(headers["webhook-signature"])
    .split(" ")
    .some((part) => {
      const [version, sig] = part.split(",");
      if (version !== "v1" || !sig) return false;
      const sigBuf = Buffer.from(sig, "utf8");
      return sigBuf.length === expectedBuf.length && crypto.timingSafeEqual(sigBuf, expectedBuf);
    });
};

export const webhook = async (req, res, next) => {
  try {
    const rawBody = Buffer.isBuffer(req.body)
      ? req.body.toString("utf8")
      : typeof req.body === "string"
        ? req.body
        : "";
    if (!rawBody) {
      return res.status(400).json({ message: "Webhook body must be raw JSON" });
    }

    const headers = {
      "webhook-id": req.headers["webhook-id"] || "",
      "webhook-signature": req.headers["webhook-signature"] || "",
      "webhook-timestamp": req.headers["webhook-timestamp"] || ""
    };

    let event;
    try {
      event = dodo.webhooks.unwrap(rawBody, { headers });
    } catch (err) {
      const msg = String(err?.message || "");
      const isClockSkew = /timestamp too (old|new)/i.test(msg);
      if (
        isClockSkew &&
        process.env.NODE_ENV !== "production" &&
        verifyStandardWebhookSignature(rawBody, headers, process.env.DODO_PAYMENTS_WEBHOOK_KEY)
      ) {
        console.warn("DODO_WEBHOOK_DEV_CLOCK_SKEW: Cryptographic signature verified despite local clock skew.");
        event = JSON.parse(rawBody);
      } else {
        console.error("DODO_WEBHOOK_VERIFY_FAILED:", msg || err);
        return res.status(400).json({ message: "Invalid webhook signature" });
      }
    }

    const eventType = event?.type || event?.event_type;

    if (eventType === "payment.succeeded") {
      let payment = event?.data || {};
      const paymentId = payment?.payment_id || payment?.id;

      if (paymentId && (!payment?.metadata?.user_id || !payment?.metadata?.plan)) {
        payment = await dodo.payments.retrieve(paymentId);
      }

      if (payment?.metadata?.user_id && isValidPlanType(payment?.metadata?.plan)) {
        const activation = await activateDodoPayment({
          payment,
          sessionId: payment?.checkout_session_id || null,
          webhookEventId: headers["webhook-id"] || null
        });

        if (activation.activated) {
          const user = await getPaymentUser(activation.userId);
          if (user) {
            announceActivation({
              user,
              planType: activation.planType,
              paymentId: activation.paymentId,
              amount: activation.amount,
              currency: activation.currency
            });
          }
        }
      }
    }

    if (
      eventType === "subscription.active" ||
      eventType === "subscription.renewed" ||
      eventType === "subscription.cancelled" ||
      eventType === "subscription.expired"
    ) {
      await handleSubscriptionWebhook(eventType, event?.data || {});
    }

    res.json({ received: true });
  } catch (err) {
    next(err);
  }
};

export const paymentHistory = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { rows } = await pool.query(
      `SELECT
         id,
         COALESCE(dodo_payment_id, razorpay_payment_id, dodo_session_id, id::text) AS payment_id,
         plan,
         amount,
         currency,
         status,
         created_at
       FROM payments
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 100`,
      [userId]
    );
    res.json({ payments: rows });
  } catch (err) {
    next(err);
  }
};

export const setAutoRenew = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const autoRenew = Boolean(req.body?.autoRenew ?? req.body?.auto_renew);
    await updateSubscriptionAutoRenew(userId, autoRenew);
    const user = await getPaymentUser(userId);

    if (user) {
      const action = autoRenew ? "auto_renew_enabled" : "auto_renew_disabled";
      createNotificationOnce({
        userId: user.id,
        eventKey: `subscription:${action}:${Date.now()}`,
        type: "subscription_updated",
        title: autoRenew ? "Auto-renew enabled" : "Auto-renew disabled",
        message: autoRenew
          ? "Your Pro plan will renew automatically at the end of the billing period."
          : "Auto-renew is now off. Your Pro access remains active until expiry.",
        entityType: "subscription",
        actionUrl: "/billing"
      }).catch(() => {});

      sendSubscriptionUpdatedEmail({
        to: user.email,
        username: user.username,
        action,
        planExpiry: user.plan_expiry,
        userId: user.id
      }).catch(() => {});
    }

    res.json({ user });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ message: err.message });
    next(err);
  }
};

export const cancelSubscription = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const reason = req.body?.reason || "Cancelled by customer";
    await cancelUserSubscription(userId, reason);
    const user = await getPaymentUser(userId);

    if (user) {
      createNotificationOnce({
        userId: user.id,
        eventKey: `subscription:cancelled:${Date.now()}`,
        type: "subscription_cancelled",
        title: "Subscription cancelled",
        message: "Your Pro subscription was cancelled. Access remains active until period end.",
        entityType: "subscription",
        actionUrl: "/billing"
      }).catch(() => {});

      sendSubscriptionUpdatedEmail({
        to: user.email,
        username: user.username,
        action: "cancelled",
        planExpiry: user.plan_expiry,
        userId: user.id
      }).catch(() => {});
    }

    res.json({ user, cancelled: true });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ message: err.message });
    next(err);
  }
};
