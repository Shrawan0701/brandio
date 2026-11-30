import DodoPayments from "dodopayments";

export const DODO_ENVIRONMENT =
  process.env.DODO_PAYMENTS_ENVIRONMENT ||
  (process.env.NODE_ENV === "production" ? "live_mode" : "test_mode");

let cachedClient = null;

export const getDodoClient = () => {
  const bearerToken = process.env.DODO_PAYMENTS_API_KEY;
  if (!bearerToken) {
    console.error("PAYMENT_CONFIG_ERROR: Missing DODO_PAYMENTS_API_KEY");
    const err = new Error("Billing service is temporarily unavailable");
    err.status = 503;
    throw err;
  }

  if (!cachedClient) {
    cachedClient = new DodoPayments({
      bearerToken,
      webhookKey: process.env.DODO_PAYMENTS_WEBHOOK_KEY || undefined,
      environment: DODO_ENVIRONMENT
    });
  }

  return cachedClient;
};

export default {
  checkoutSessions: {
    create: (...args) => getDodoClient().checkoutSessions.create(...args),
    retrieve: (...args) => getDodoClient().checkoutSessions.retrieve(...args)
  },
  payments: {
    retrieve: (...args) => getDodoClient().payments.retrieve(...args)
  },
  subscriptions: {
    retrieve: (...args) => getDodoClient().subscriptions.retrieve(...args),
    update: (...args) => getDodoClient().subscriptions.update(...args)
  },
  webhooks: {
    unwrap: (...args) => getDodoClient().webhooks.unwrap(...args)
  }
};
