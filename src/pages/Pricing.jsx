import { WorkspaceHeader } from "../components/WorkspaceUI";
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useAuth } from "../context/AuthContext";
import { startUpgrade } from "../lib/payments";
import Toast from "../components/Toast";
import MarketingFooter from "../components/MarketingFooter";
import { getPaidPlans, isProActive, PRO_FEATURES } from "../utils/pricing";
import "../styles/pricing.css";

export default function Pricing() {
  const { user, setUser, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [toast, setToast] = useState(null);
  const [loadingPlan, setLoadingPlan] = useState("");
  const [publicRegion, setPublicRegion] = useState("IN");

  const countryCode = user ? user.country_code || "IN" : publicRegion;
  const isPro = isProActive(user);
  const plans = getPaidPlans(countryCode);

  const handleUpgrade = async (planType) => {
    if (!user) {
      navigate("/register");
      return;
    }
    try {
      setLoadingPlan(planType);
      await startUpgrade(
        planType,
        (updatedUser) => {
          setUser(updatedUser);
          navigate("/billing", {
            replace: true,
            state: {
              paymentSuccess: true,
              message: "Payment successful. Your PRO plan is now active. Welcome to Brandio!"
            }
          });
        },
        user.country_code
      );
    } catch (err) {
      setToast({
        type: "error",
        message: err.response?.data?.message || err.message || "Payment cancelled or failed"
      });
    } finally {
      setLoadingPlan("");
    }
  };

  if (authLoading) {
    return (
      <div className={user ? "pricing-page workspace-page" : "bf-root"}>
        <div className="bm-container">Loading pricing...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <div className="bf-root">
          <Helmet>
            <title>Pricing - Brandio</title>
          </Helmet>
          <div className="bm-container">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "20px", flexWrap: "wrap", marginBottom: "28px" }}>
              <header className="bf-hero" style={{ marginBottom: 0 }}>
                <span className="yc-kicker">
                  <span className="yc-dot" />
                  Plans & Billing
                </span>
                <h1>
                  One workspace. Three ways to go <span className="yc-accent-gold">Pro.</span>
                </h1>
                <p>
                  Every plan unlocks unlimited deals and executive reports. Toggle auto-renew or cancel anytime.
                </p>
              </header>

              <div className="bm-switch-bar" role="group" aria-label="Pricing region">
                <button
                  type="button"
                  className={publicRegion === "IN" ? "active" : ""}
                  onClick={() => setPublicRegion("IN")}
                >
                  India
                </button>
                <button
                  type="button"
                  className={publicRegion === "US" ? "active" : ""}
                  onClick={() => setPublicRegion("US")}
                >
                  Global
                </button>
              </div>
            </div>

            <div className="bf-plan-matrix">
              {plans.map((plan) => (
                <article className={`bf-plan-col ${plan.featured ? "featured" : ""}`} key={plan.id}>
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
                      <span
                        style={{
                          fontFamily: "var(--yc-mono)",
                          fontSize: "11px",
                          fontWeight: 700,
                          textTransform: "uppercase",
                          color: plan.featured ? "var(--yc-ember)" : "var(--yc-gold)"
                        }}
                      >
                        {plan.name}
                      </span>
                      {plan.badge && (
                        <span
                          style={{
                            fontFamily: "var(--yc-mono)",
                            fontSize: "10px",
                            fontWeight: 700,
                            padding: "3px 9px",
                            borderRadius: "999px",
                            border: "1px solid var(--yc-ember)",
                            color: "var(--yc-ivory)"
                          }}
                        >
                          {plan.badge}
                        </span>
                      )}
                    </div>
                    <div className="bf-plan-price">{plan.price}</div>
                    <p
                      style={{
                        fontSize: "13px",
                        margin: "8px 0 0",
                        color: "var(--yc-muted)",
                        fontFamily: "var(--yc-mono)"
                      }}
                    >
                      {plan.cadence} · {plan.detail}
                    </p>
                  </div>

                  <ul className="bf-plan-list">
                    {PRO_FEATURES.map((feature) => (
                      <li key={feature}>
                        <i />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    className={`bm-btn ${plan.featured ? "bm-btn-ivory" : "bm-btn-ghost"}`}
                    style={{ width: "100%" }}
                    onClick={() => handleUpgrade(plan.id)}
                  >
                    Create free account
                  </button>
                </article>
              ))}
            </div>

            <div className="bf-legal-card" style={{ marginTop: "32px" }}>
              <p style={{ margin: 0 }}>
                Start free on your first brand deal and access every feature.{" "}
                <Link to="/register" style={{ fontWeight: 700, color: "var(--yc-gold)" }}>
                  Create your free studio
                </Link>{" "}
                or write to <a href="mailto:support@brandio.space" style={{ color: "var(--yc-ivory)" }}>support@brandio.space</a> for help.
              </p>
            </div>
          </div>
        </div>
        <MarketingFooter />
        {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}
      </>
    );
  }

  return <Navigate to="/billing" replace />;
}
