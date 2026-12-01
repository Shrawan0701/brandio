import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { getPricing, FREE_DEAL_LIMIT, PLAN_MONTHS } from "../src/utils/pricing.js";
import { assertCheckoutPrice, getDisplayPricing, isFreeDealLimitUsed } from "../../src/utils/pricing.js";

process.env.DODO_PRODUCT_IN_MONTHLY = "pdt_in_m";
process.env.DODO_PRODUCT_IN_QUARTERLY = "pdt_in_q";
process.env.DODO_PRODUCT_IN_YEARLY = "pdt_in_y";
process.env.DODO_PRODUCT_USD_MONTHLY = "pdt_usd_m";
process.env.DODO_PRODUCT_USD_QUARTERLY = "pdt_usd_q";
process.env.DODO_PRODUCT_USD_YEARLY = "pdt_usd_y";

const state = {
  user: { id: "user-1", username: "creator", email: "creator@example.test", country_code: "IN", plan: "free", plan_expiry: null, deal_creations_used: 0 },
  payments: [],
  sessions: []
};

const pool = {
  async query(sql, args = []) {
    if (sql.includes("FROM users WHERE id=$1")) return { rows: [state.user] };
    if (sql.includes("FROM users") && sql.includes("dodo_subscription_id = $2")) {
      return state.user.id === args[0] || (args[1] && state.user.dodo_subscription_id === args[1])
        ? { rows: [{ id: state.user.id }] }
        : { rows: [] };
    }
    if (sql.includes("UPDATE users") && sql.includes("SET subscription_status = 'active'")) {
      assert.equal(sql.includes("plan_expiry"), false);
      state.user.dodo_subscription_id = args[1] || state.user.dodo_subscription_id;
      return { rows: [] };
    }
    if (sql.includes("SET deal_creations_used = deal_creations_used + 1")) {
      assert.equal(sql.includes("deal_creations_used < $2"), true);
      const paid = state.user.plan === "pro" && (!state.user.plan_expiry || state.user.plan_expiry > new Date());
      if (state.user.id !== args[0] || (!paid && state.user.deal_creations_used >= args[1])) return { rows: [] };
      state.user.deal_creations_used++;
      return { rows: [{ email: "creator@example.test", plan: state.user.plan, deal_creations_used: state.user.deal_creations_used }] };
    }
    throw new Error(`Unexpected pool query: ${sql}`);
  },
  async connect() {
    return {
      async query(sql, args = []) {
        if (sql === "BEGIN" || sql === "COMMIT" || sql === "ROLLBACK" || sql.includes("pg_advisory_xact_lock")) return { rows: [] };
        if (sql.includes("SELECT id FROM payments")) {
          return {
            rows: state.payments.filter(
              (entry) =>
                entry.paymentId === args[0] ||
                (args[1] && entry.sessionId === args[1]) ||
                (args[2] && entry.webhookEventId === args[2])
            )
          };
        }
        if (sql.includes("UPDATE users")) {
          assert.equal(args[0], state.user.id);
          const start = state.user.plan_expiry && state.user.plan_expiry > new Date()
            ? new Date(state.user.plan_expiry) : new Date();
          start.setUTCMonth(start.getUTCMonth() + args[1]);
          state.user.plan_expiry = start;
          state.user.plan = "pro";
          return { rows: [{ id: state.user.id }] };
        }
        if (sql.includes("INSERT INTO payments")) {
          state.payments.push({
            sessionId: args[1],
            paymentId: args[2],
            webhookEventId: args[3],
            amount: args[4],
            currency: args[5],
            plan: args[6]
          });
          return { rows: [] };
        }
        throw new Error(`Unexpected transaction query: ${sql}`);
      },
      release() {}
    };
  }
};

const dodo = {
  checkoutSessions: {
    async create(options) {
      const sessionId = `cks_${state.sessions.length + 1}`;
      const session = {
        ...options,
        session_id: sessionId,
        checkout_url: `https://test.checkout.dodopayments.com/session/${sessionId}`
      };
      state.sessions.push(session);
      return session;
    },
    async retrieve(sessionId) {
      const s = state.sessions.find((entry) => entry.session_id === sessionId);
      return s ? { session_id: s.session_id, payment_id: s.payment_id || null, payment_status: s.payment_status || "succeeded" } : null;
    }
  },
  payments: {
    async retrieve(paymentId) {
      return state.mockPayments?.[paymentId] || null;
    }
  }
};

globalThis.__brandioTestPool = pool;
globalThis.__brandioTestDodo = dodo;
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "../config/db.js") {
      return { url: "data:text/javascript,export default globalThis.__brandioTestPool", shortCircuit: true };
    }
    if (specifier === "../config/dodo.js") {
      return { url: "data:text/javascript,export const DODO_ENVIRONMENT = 'test_mode'; export default globalThis.__brandioTestDodo", shortCircuit: true };
    }
    return nextResolve(specifier, context);
  }
});

const { createCheckoutSession, activateDodoPayment, handleSubscriptionWebhook } = await import("../src/services/payment.service.js");
const { reserveDealCreation } = await import("../src/services/deals.service.js");

test("all displayed paid prices match the checkout amounts", () => {
  for (const [country, symbol] of [["IN", "₹"], ["US", "$"]]) {
    const displayed = getDisplayPricing(country);
    for (const plan of Object.keys(PLAN_MONTHS)) {
      const amount = Number(displayed[plan].replaceAll(/[₹$,]/g, ""));
      assert.equal(getPricing(country, plan).amount, amount * 100);
      assert.doesNotThrow(() => assertCheckoutPrice(country, plan, getPricing(country, plan)));
      assert.ok(displayed[plan].startsWith(symbol));
    }
  }
});

test("checkout rejects an API still serving old prices", () => {
  assert.throws(() => assertCheckoutPrice("IN", "yearly", { amount: 49900, currency: "INR" }), /out of date/);
  assert.throws(() => assertCheckoutPrice("IN", "quarterly", { amount: 119900, currency: "USD" }), /out of date/);
  assert.throws(() => assertCheckoutPrice("US", "monthly", { amount: 500, currency: "USD" }), /out of date/);
});

test("free accounts get one lifetime deal, even after deleting it", async () => {
  assert.equal(FREE_DEAL_LIMIT, 1);
  assert.equal(isFreeDealLimitUsed({ plan: "free", deal_creations_used: 0 }, 0), false);
  assert.equal(isFreeDealLimitUsed({ plan: "free", deal_creations_used: 1 }, 0), true);
  assert.equal(isFreeDealLimitUsed({ plan: "pro", deal_creations_used: 1, plan_expiry: "2999-01-01" }, 1), false);
  assert.equal(isFreeDealLimitUsed({ plan: "pro", deal_creations_used: 1, plan_expiry: "2000-01-01" }, 0), true);
  state.user.deal_creations_used = 0;
  state.user.plan = "free";
  state.user.plan_expiry = null;
  assert.ok(await reserveDealCreation("user-1"));
  assert.equal(await reserveDealCreation("user-1"), null);
  state.user.plan = "pro";
  state.user.plan_expiry = new Date("2999-01-01");
  assert.ok(await reserveDealCreation("user-1"));
  state.user.plan_expiry = new Date("2000-01-01");
  assert.equal(await reserveDealCreation("user-1"), null);
});

test("quarterly Dodo checkout uses server price and grants three months only once", async () => {
  state.user = { id: "user-1", username: "creator", email: "creator@example.test", country_code: "IN", plan: "free", plan_expiry: null };
  state.payments = [];
  state.sessions = [];
  const checkout = await createCheckoutSession("user-1", "quarterly", { platform: "mobile" });
  assert.equal(checkout.amount, 119900);
  assert.equal(checkout.currency, "INR");
  assert.ok(checkout.checkoutUrl.includes(checkout.sessionId));
  assert.ok(checkout.returnUrl.includes("dodo_mobile_return=1"));

  const createdSession = state.sessions[0];
  assert.equal(createdSession.metadata.user_id, "user-1");
  assert.equal(createdSession.metadata.plan, "quarterly");

  const payment = {
    payment_id: "pay_dodo_1",
    status: "succeeded",
    total_amount: checkout.amount,
    currency: checkout.currency,
    metadata: createdSession.metadata
  };

  const first = await activateDodoPayment({ payment, sessionId: checkout.sessionId, userId: "user-1", planType: "quarterly" });
  assert.equal(first.activated, true);
  assert.equal(state.payments.length, 1);
  assert.equal(state.payments[0].amount, 1199);
  const firstExpiry = state.user.plan_expiry.getTime();

  const duplicate = await activateDodoPayment({ payment, sessionId: checkout.sessionId, userId: "user-1", planType: "quarterly" });
  assert.equal(duplicate.activated, false);
  assert.equal(state.user.plan_expiry.getTime(), firstExpiry);

  const renewal = await createCheckoutSession("user-1", "monthly");
  await activateDodoPayment({
    payment: {
      payment_id: "pay_dodo_2",
      status: "succeeded",
      total_amount: renewal.amount,
      currency: renewal.currency,
      metadata: state.sessions[1].metadata
    },
    sessionId: renewal.sessionId,
    userId: "user-1",
    planType: "monthly"
  });
  assert.ok(state.user.plan_expiry.getTime() > firstExpiry);
});

test("succeeded Dodo payments cannot be applied to another account, plan, or underpaid amount", async () => {
  const checkout = await createCheckoutSession("user-1", "yearly");
  const payment = {
    payment_id: "pay_dodo_3",
    status: "succeeded",
    total_amount: checkout.amount,
    currency: checkout.currency,
    metadata: state.sessions.at(-1).metadata
  };
  const before = state.payments.length;
  await assert.rejects(activateDodoPayment({ payment, sessionId: checkout.sessionId, userId: "another-user", planType: "yearly" }), /account or plan/);
  await assert.rejects(activateDodoPayment({ payment, sessionId: checkout.sessionId, userId: "user-1", planType: "monthly" }), /account or plan/);
  await assert.rejects(activateDodoPayment({ payment: { ...payment, total_amount: 100 }, sessionId: checkout.sessionId, userId: "user-1", planType: "yearly" }), /full plan amount/);
  await assert.rejects(activateDodoPayment({ payment: { ...payment, status: "processing" }, sessionId: checkout.sessionId, userId: "user-1", planType: "yearly" }), /not succeeded/);
  assert.equal(state.payments.length, before);
});

test("subscription.active arriving before payment.succeeded grants 3 months once, not 6 months", async () => {
  state.user = {
    id: "user-1",
    username: "creator",
    email: "creator@example.test",
    country_code: "IN",
    plan: "free",
    plan_expiry: null,
    dodo_subscription_id: null
  };
  state.payments = [];
  state.sessions = [];

  const checkout = await createCheckoutSession("user-1", "quarterly");
  const nextBilling = new Date();
  nextBilling.setUTCMonth(nextBilling.getUTCMonth() + 3);

  await handleSubscriptionWebhook("subscription.active", {
    subscription_id: "sub_early_1",
    metadata: { user_id: "user-1" },
    next_billing_date: nextBilling.toISOString(),
    cancel_at_next_billing_date: false
  });
  assert.equal(state.user.plan_expiry, null);

  await activateDodoPayment({
    payment: {
      payment_id: "pay_order_1",
      subscription_id: "sub_early_1",
      status: "succeeded",
      total_amount: checkout.amount,
      currency: checkout.currency,
      metadata: state.sessions[0].metadata
    },
    sessionId: checkout.sessionId,
    userId: "user-1",
    planType: "quarterly"
  });

  const daysGranted = (state.user.plan_expiry.getTime() - Date.now()) / (1000 * 60 * 60 * 24);
  assert.ok(daysGranted >= 88 && daysGranted <= 93, `Expected ~90 days, got ${daysGranted}`);
});
