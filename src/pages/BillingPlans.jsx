import { WorkspaceHeader } from "../components/WorkspaceUI";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useAuth } from "../context/AuthContext";
import Toast from "../components/Toast";
import { getPaidPlans, isProActive, PRO_FEATURES } from "../utils/pricing";
import { confirmDodoReturn, startUpgrade } from "../lib/payments";
import { cancelSubscription, updateSubscriptionAutoRenew } from "../lib/api";
import "../styles/billing.css";

export default function BillingPlans() {
  const { user, setUser } = useAuth();
  const location = useLocation();
  const [toast, setToast] = useState(null);
  const [loadingPlan, setLoadingPlan] = useState("");
  const [updatingSub, setUpdatingSub] = useState(false);
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);

  const status = getPlanStatus(user);
  const isPro = isProActive(user);
  const plans = getPaidPlans(user?.country_code || "IN");
  const autoRenewOn = Boolean(user?.auto_renew && !user?.cancel_at_period_end);

  const handleUpgrade = async (planType) => {
    try {
      setLoadingPlan(planType);
      const result = await startUpgrade(planType, setUser, user.country_code);
      if (result) {
        setToast({ type: "success", message: "Payment successful. Your Pro access has been extended." });
      }
    } catch (err) {
      setToast({ type: "error", message: err.response?.data?.message || err.message || "Payment cancelled or failed" });
      setLoadingPlan("");
    }
  };

  const handleToggleAutoRenew = async () => {
    if (!isPro || updatingSub) return;
    setUpdatingSub(true);
    try {
      const res = await updateSubscriptionAutoRenew(!autoRenewOn);
      if (res?.user) setUser(res.user);
      setToast({
        type: "success",
        message: !autoRenewOn ? "Auto-renew enabled." : "Auto-renew turned off."
      });
    } catch (err) {
      setToast({
        type: "error",
        message: err.response?.data?.message || "Could not update auto-renew preference"
      });
    } finally {
      setUpdatingSub(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!isPro || updatingSub) return;
    setUpdatingSub(true);
    try {
      const res = await cancelSubscription("Cancelled from billing settings");
      if (res?.user) setUser(res.user);
      setConfirmCancelOpen(false);
      setToast({
        type: "success",
        message: "Subscription cancelled. You retain full Pro access until the end of your period."
      });
    } catch (err) {
      setToast({
        type: "error",
        message: err.response?.data?.message || "Could not cancel subscription"
      });
    } finally {
      setUpdatingSub(false);
    }
  };

  const showPlans = () => document.getElementById("billing-plans")?.scrollIntoView({ behavior: "smooth", block: "center" });

  useEffect(() => {
    if (location.state?.paymentSuccess) {
      setToast({
        type: "success",
        message: location.state.message || "Payment successful. Your PRO plan is now active."
      });
      window.history.replaceState({}, document.title);
      return;
    }

    if (location.search.includes("dodo_return=1")) {
      confirmDodoReturn(location.search, setUser)
        .then((profile) => {
          if (profile) {
            setToast({
              type: "success",
              message: "Payment successful. Your PRO plan is now active."
            });
          }
          window.history.replaceState({}, document.title, location.pathname);
        })
        .catch((err) => {
          setToast({
            type: "error",
            message: err.response?.data?.message || err.message || "Could not confirm payment"
          });
          window.history.replaceState({}, document.title, location.pathname);
        });
    }
  }, [location.pathname, location.search, location.state, setUser]);

  return (
    <div className="billing-page workspace-page">
      <Helmet><title>Billing & Plans - Brandio</title></Helmet>

      <WorkspaceHeader
        eyebrow="Account / Billing"
        title="Billing & plans"
        description="Your current plan, access, and renewal controls in one place."
        actions={
          <div className={`billing-plan-chip ${isPro ? "pro" : "free"}`}>
            <span>Current plan</span>
            <strong>{isPro ? "PRO" : "FREE"}</strong>
          </div>
        }
      />

      <section className="billing-overview">
        <div>
          <span className="billing-label">Plan status</span>
          <h2>{status.label}</h2>
          <p>{status.detail}</p>
        </div>
        <div className="billing-actions">
          <button onClick={showPlans}>{isPro ? "Choose renewal period" : "Upgrade to Pro"}</button>
          <Link to="/billing/history">Payment history</Link>
        </div>
      </section>

      {isPro && (
        <section className="billing-sub-controls">
          <div>
            <span className="billing-label">Subscription management</span>
            <h2>Current plan & renewal settings</h2>
            <p>
              {user?.cancel_at_period_end
                ? `Auto-renew is off. Your Pro access remains active until ${user?.plan_expiry ? new Date(user.plan_expiry).toLocaleDateString() : "period end"
                }.`
                : "Auto-renew is enabled for uninterrupted Pro access. You can turn it off or cancel anytime."}
            </p>
          </div>
          <div className="billing-sub-buttons">
            <button
              type="button"
              className={`billing-toggle-btn ${autoRenewOn ? "on" : "off"}`}
              disabled={updatingSub}
              onClick={handleToggleAutoRenew}
            >
              {updatingSub ? "Updating..." : autoRenewOn ? "Auto-Renew: On (Turn Off)" : "Auto-Renew: Off (Turn On)"}
            </button>

            {!user?.cancel_at_period_end && (
              confirmCancelOpen ? (
                <div className="billing-cancel-confirm">
                  <span>Confirm cancellation?</span>
                  <button
                    type="button"
                    className="billing-danger-btn"
                    disabled={updatingSub}
                    onClick={handleCancelSubscription}
                  >
                    Yes, cancel subscription
                  </button>
                  <button
                    type="button"
                    className="billing-ghost-btn"
                    disabled={updatingSub}
                    onClick={() => setConfirmCancelOpen(false)}
                  >
                    Keep Pro
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="billing-ghost-btn"
                  disabled={updatingSub}
                  onClick={() => setConfirmCancelOpen(true)}
                >
                  Cancel subscription
                </button>
              )
            )}
          </div>
        </section>
      )}

      <section className="billing-grid" id="billing-plans">
        {plans.map((plan) => (
          <article key={plan.id} className={`billing-plan-card ${plan.featured ? "featured" : ""}`}>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                <span className="billing-label" style={{ margin: 0 }}>{plan.name}</span>
                {plan.badge && (
                  <span
                    style={{
                      fontSize: "11px",
                      fontWeight: 600,
                      padding: "3px 9px",
                      borderRadius: "999px",
                      background: "rgba(99, 102, 241, 0.12)",
                      color: "#4f46e5"
                    }}
                  >
                    {plan.badge}
                  </span>
                )}
              </div>
              {plan.description && (
                <p style={{ margin: "0 0 12px", fontSize: "13px", opacity: 0.78 }}>{plan.description}</p>
              )}
              <div style={{ display: "flex", alignItems: "baseline", flexWrap: "wrap", gap: "8px" }}>
                <h3 style={{ margin: 0 }}>{plan.price}</h3>
                {plan.originalPrice && (
                  <span
                    style={{
                      fontSize: "15px",
                      fontWeight: 600,
                      color: "#787268",
                      textDecoration: "line-through"
                    }}
                  >
                    {plan.originalPrice}
                  </span>
                )}
                {plan.savings && (
                  <span
                    style={{
                      fontSize: "11px",
                      fontWeight: 700,
                      padding: "2px 8px",
                      borderRadius: "999px",
                      background: "#e9fbe5",
                      color: "#15803d"
                    }}
                  >
                    {plan.savings}
                  </span>
                )}
              </div>
              <p style={{ marginBottom: "2px" }}>{plan.cadence}</p>
              <small style={{ fontSize: "12px", opacity: 0.72 }}>{plan.detail}</small>
            </div>
            <ul>
              {PRO_FEATURES.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
            <button disabled={Boolean(loadingPlan)} onClick={() => handleUpgrade(plan.id)}>
              {loadingPlan === plan.id
                ? "Opening checkout..."
                : isPro
                  ? `Extend ${plan.name.replace("Pro ", "")}`
                  : `Choose ${plan.name.replace("Pro ", "")}`}
            </button>
          </article>
        ))}
      </section>

      <section className="billing-note">
        <h2>Plan terms</h2>
        <p>Every account can access all features. Pro adds unlimited deals.</p>
        <p>You can toggle auto-renew or cancel your subscription at any time while retaining Pro access through the end of your paid period.</p>
      </section>
      <p className="billing-support">Contact <a href="mailto:support@brandio.world">support@brandio.world</a> for any help.</p>
      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}
    </div>
  );
}

function getPlanStatus(user) {
  if (!user) return { label: "Loading", detail: "Checking your account..." };
  if (user.plan !== "pro") return { label: "Free plan active", detail: "All features are available with free deal. Upgrade to create more deals." };
  if (!user.plan_expiry) return { label: "PRO active", detail: "No expiry date is currently stored for this account." };
  const expiry = new Date(user.plan_expiry);
  const days = Math.ceil((expiry - new Date()) / 86400000);
  if (days <= 0) return { label: "PRO expired", detail: `Expired on ${expiry.toLocaleDateString()}.`, expired: true };
  if (user.cancel_at_period_end) {
    return {
      label: "PRO active (Cancels at period end)",
      detail: `Access continues until ${expiry.toLocaleDateString()} (${days} days left).`
    };
  }
  return { label: days <= 7 ? "PRO expiring soon" : "PRO active", detail: `Valid until ${expiry.toLocaleDateString()} (${days} days left).` };
}
