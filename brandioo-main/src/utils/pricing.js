export const FREE_DEAL_LIMIT = 1;
export const PLAN_MONTHS = Object.freeze({ monthly: 1, quarterly: 3, yearly: 12 });
export const isValidPlanType = (planType) => typeof planType === "string" && Object.hasOwn(PLAN_MONTHS, planType);

const PRICING = {
  IN: {
    monthly: { amount: 49900, currency: "INR" },
    quarterly: { amount: 119900, currency: "INR" },
    yearly: { amount: 499900, currency: "INR" }
  },

  DEFAULT: {
    monthly: { amount: 900, currency: "USD" },
    quarterly: { amount: 2500, currency: "USD" },
    yearly: { amount: 8900, currency: "USD" }
  }
};

export const getPricing = (countryCode, planType) => {
  if (!isValidPlanType(planType)) throw new Error("Invalid plan");
  const countryPricing =
    PRICING[countryCode] || PRICING.DEFAULT;

  return countryPricing[planType];
};

export const getDodoProductId = (countryCode, planType) => {
  if (!isValidPlanType(planType)) throw new Error("Invalid plan");
  const suffix = planType.toUpperCase();
  const region = countryCode === "IN" ? "IN" : "USD";
  const productId =
    process.env[`DODO_PRODUCT_${region}_${suffix}`] ||
    process.env[`DODO_PRODUCT_${suffix}`];

  if (!productId) {
    const err = new Error(`Dodo product ID is not configured for ${region} ${planType}`);
    err.status = 503;
    throw err;
  }

  return productId.trim();
};
