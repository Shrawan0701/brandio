import { DodoPayments } from "dodopayments-checkout";
import api from "./api";
import { assertCheckoutPrice } from "../utils/pricing";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function confirmDodoSession({ planType, sessionId, paymentId }) {
  for (let attempt = 0; attempt < 4; attempt += 1) {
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
  const sessionId = params.get("session_id") || params.get("checkout_session_id") || undefined;
  const status = (params.get("status") || "").toLowerCase();

  if (status === "failed" || status === "cancelled") {
    throw new Error("Payment was cancelled or failed. No plan change was made.");
  }
  if (!paymentId && !sessionId) return null;

  const result = await confirmDodoSession({ planType, sessionId, paymentId });
  const profile = result?.user || (await api.get("/profile/me")).data;
  await onSuccess?.(profile);
  return profile;
}

export async function startUpgrade(planType, onSuccess, countryCode) {
  const { data } = await api.post("/payments/upgrade", { planType, platform: "web" });
  assertCheckoutPrice(countryCode, planType, data);

  if (!data?.checkoutUrl) {
    throw new Error("Checkout session could not be created. Please try again.");
  }

  return new Promise((resolve, reject) => {
    let settled = false;
    let verifying = false;
    let pollTimer = null;

    const stopPolling = () => {
      if (pollTimer) {
        window.clearInterval(pollTimer);
        pollTimer = null;
      }
    };

    const finishSuccess = async (paymentId = null) => {
      if (settled || verifying) return;
      verifying = true;
      stopPolling();
      try {
        const result = await confirmDodoSession({
          planType,
          sessionId: data.sessionId,
          paymentId
        });
        try {
          DodoPayments.Checkout.close(false);
        } catch {
          // ignore if already closed
        }
        const profile = result?.user || (await api.get("/profile/me")).data;
        settled = true;
        await onSuccess?.(profile);
        resolve(profile);
      } catch (err) {
        settled = true;
        try {
          DodoPayments.Checkout.close(false);
        } catch {
          // ignore
        }
        reject(err);
      }
    };

    const fail = (message) => {
      if (settled) return;
      settled = true;
      stopPolling();
      try {
        DodoPayments.Checkout.close(false);
      } catch {
        // ignore
      }
      reject(new Error(message));
    };

    // Poll backend checkout status while overlay is open so web checkout never hangs on "Processing..."
    if (data.sessionId) {
      pollTimer = window.setInterval(async () => {
        if (settled || verifying) return;
        try {
          const res = await api.get(`/payments/status/${encodeURIComponent(data.sessionId)}`, {
            params: { plan: planType }
          });
          const st = String(res.data?.status || "").toLowerCase();
          if (st === "succeeded" || res.data?.activated) {
            stopPolling();
            if (settled) return;
            settled = true;
            try {
              DodoPayments.Checkout.close(false);
            } catch {
              // ignore
            }
            const profile = res.data?.user || (await api.get("/profile/me")).data;
            await onSuccess?.(profile);
            resolve(profile);
          } else if (st === "failed" || st === "cancelled") {
            fail("Payment failed or was cancelled.");
          }
        } catch {
          // keep polling quietly while user completes checkout
        }
      }, 2500);
    }

    DodoPayments.Initialize({
      mode: data.environment === "live_mode" ? "live" : "test",
      displayType: "overlay",
      onEvent: (event) => {
        const eventType = event?.event_type;
        const payload = event?.data || {};

        if (eventType === "checkout.status") {
          const st = String(payload.status || payload.payment_status || "").toLowerCase();
          if (st === "succeeded" || st === "paid" || st === "completed" || st === "active") {
            finishSuccess(payload.payment_id || payload.paymentId || null);
          } else if (st === "failed" || st === "cancelled") {
            fail("Payment failed or was cancelled.");
          }
        } else if (eventType === "checkout.redirect" || eventType === "checkout.redirect_requested") {
          const redirectUrl = String(payload.url || "");
          if (redirectUrl.includes("dodo_return=1") || redirectUrl.includes("status=succeeded")) {
            let pid = null;
            try {
              const parsed = new URL(redirectUrl);
              pid = parsed.searchParams.get("payment_id");
            } catch {
              // ignore URL parse error
            }
            finishSuccess(pid);
          } else if (redirectUrl) {
            stopPolling();
            window.location.href = redirectUrl;
          }
        } else if (eventType === "checkout.link_expired") {
          fail("Checkout session expired. Please try again.");
        } else if (eventType === "checkout.error") {
          fail(String(payload.message || "Checkout encountered an error."));
        } else if (eventType === "checkout.closed") {
          stopPolling();
          if (!verifying && !settled) {
            // Check backend once in case user closed right after completing payment
            api
              .get(`/payments/status/${encodeURIComponent(data.sessionId)}`, { params: { plan: planType } })
              .then(async (res) => {
                if (res.data?.status === "succeeded" || res.data?.activated) {
                  settled = true;
                  const profile = res.data?.user || (await api.get("/profile/me")).data;
                  await onSuccess?.(profile);
                  resolve(profile);
                } else {
                  fail("Checkout cancelled. No plan change was made.");
                }
              })
              .catch(() => fail("Checkout cancelled. No plan change was made."));
          }
        }
      }
    });

    DodoPayments.Checkout.open({
      checkoutUrl: data.checkoutUrl,
      options: {
        manualRedirect: true,
        showSecurityBadge: true
      }
    });
  });
}
