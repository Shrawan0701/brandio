import api from "./api";
import { assertCheckoutPrice } from "../utils/pricing";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function confirmDodoSession({ planType, sessionId, paymentId }) {
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const { data } = await api.post("/payments/confirm", {
      planType,
      sessionId,
      paymentId
    });
    if (data?.status === "succeeded" || data?.activated || data?.user?.plan === "pro") {
      return data;
    }
    if (data?.status === "failed" || data?.status === "cancelled") {
      throw new Error("Payment was not completed. No plan change was made.");
    }
    await wait(1200);
  }
  throw new Error("Payment verification is still pending. Please refresh in a moment.");
}

export async function confirmDodoReturn(searchString, onSuccess) {
  const params = new URLSearchParams(searchString || "");
  if (params.get("dodo_return") !== "1") return null;

  const planType = params.get("plan") || undefined;
  const paymentId = params.get("payment_id") || params.get("paymentId") || undefined;
  const sessionId =
    params.get("session_id") ||
    params.get("checkout_session_id") ||
    (typeof sessionStorage !== "undefined" ? sessionStorage.getItem("brandio_dodo_session_id") : null) ||
    undefined;
  const status = (params.get("status") || "").toLowerCase();

  if (status === "failed" || status === "cancelled") {
    try {
      sessionStorage.removeItem("brandio_dodo_session_id");
    } catch {
      // ignore
    }
    throw new Error("Payment was cancelled or failed. No plan change was made.");
  }
  if (!paymentId && !sessionId) return null;

  const result = await confirmDodoSession({ planType, sessionId, paymentId });
  try {
    sessionStorage.removeItem("brandio_dodo_session_id");
  } catch {
    // ignore
  }
  const profile = result?.user || (await api.get("/profile/me")).data;
  await onSuccess?.(profile);
  return profile;
}

export async function startUpgrade(planType, _onSuccess, countryCode) {
  const { data } = await api.post("/payments/upgrade", { planType, platform: "web" });
  assertCheckoutPrice(countryCode, planType, data);

  if (!data?.checkoutUrl) {
    throw new Error("Checkout session could not be created. Please try again.");
  }

  // Save sessionId so return_url confirmation works even if Dodo omits session_id in query params.
  try {
    if (data.sessionId && typeof sessionStorage !== "undefined") {
      sessionStorage.setItem("brandio_dodo_session_id", data.sessionId);
    }
  } catch {
    // ignore storage restriction
  }

  // Use Dodo Hosted Checkout full-page redirect so UPI QR, 3DS, and cards never hang inside an overlay iframe.
  window.location.assign(data.checkoutUrl);
  return null;
}
