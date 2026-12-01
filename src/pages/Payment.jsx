import { useState } from "react";
import { Link } from "react-router-dom";
import MarketingFooter from "../components/MarketingFooter";
import { getPaidPlans, PRO_FEATURES } from "../utils/pricing";

export default function Payment() {
  const [region, setRegion] = useState("IN");
  const plans = getPaidPlans(region);

  return (
    <>
      <div className="bf-root">
        <div className="bm-container">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "20px", flexWrap: "wrap", marginBottom: "32px" }}>
            <header className="bf-hero" style={{ marginBottom: 0 }}>
              <span className="yc-kicker">
                <span className="yc-dot" />
                Transparent Pricing
              </span>
              <h1>
                Start free. Scale when your <span className="yc-accent-gold">pipeline grows.</span>
              </h1>
              <p>
                Start free on your first brand deal. Upgrade anytime for unlimited campaigns, analytics exports, and priority workflows.
              </p>
            </header>

            <div className="bm-switch-bar" role="group" aria-label="Pricing currency">
              <button
                type="button"
                className={region === "IN" ? "active" : ""}
                onClick={() => setRegion("IN")}
              >
                India
              </button>
              <button
                type="button"
                className={region === "US" ? "active" : ""}
                onClick={() => setRegion("US")}
              >
                Global
              </button>
            </div>
          </div>

          <div
            style={{
              borderTop: "1px solid var(--yc-line-strong)",
              borderBottom: "1px solid var(--yc-line-strong)",
              padding: "24px 0",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "16px",
              flexWrap: "wrap",
              marginBottom: "36px"
            }}
          >
            <div>
              <span className="yc-kicker">Starter Free</span>
              <h2 style={{ fontFamily: "var(--yc-display)", fontSize: "22px", fontWeight: 700, margin: "10px 0 4px" }}>
                Full studio tools on your first brand deal.
              </h2>
              <p style={{ margin: 0, fontSize: "14px", color: "var(--yc-muted)" }}>
                Includes Contract Analyzer, Deliverables, Rate Intelligence, PDF reports, and Media Kit.
              </p>
            </div>
            <Link to="/register" className="bm-btn bm-btn-ivory">
              Start free
            </Link>
          </div>

          <div className="bf-plan-matrix">
            {plans.map((plan) => (
              <article className={`bf-plan-col ${plan.featured ? "featured" : ""}`} key={`${region}-${plan.id}`}>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
                    <span
                      style={{
                        fontFamily: "var(--yc-mono)",
                        fontSize: "11px",
                        fontWeight: 700,
                        textTransform: "uppercase",
                        letterSpacing: "0.08em",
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
                  <p style={{ fontSize: "13px", margin: "8px 0 0", color: "var(--yc-muted)", fontFamily: "var(--yc-mono)" }}>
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

                <Link
                  to="/pricing"
                  className={`bm-btn ${plan.featured ? "bm-btn-ivory" : "bm-btn-ghost"}`}
                  style={{ width: "100%" }}
                >
                  Choose {plan.name.replace("Pro ", "")}
                </Link>
              </article>
            ))}
          </div>

          <div className="bf-legal-cards" style={{ marginTop: "48px" }}>
            <div className="bf-legal-card">
              <h2>Encrypted Checkout</h2>
              <p style={{ margin: 0 }}>
                Payments in India and worldwide use encrypted checkout with regional currency support. Card and banking details are never stored on Brandio servers.
              </p>
            </div>
            <div className="bf-legal-card">
              <h2>Auto-Renew & Easy Cancellation</h2>
              <p style={{ margin: 0 }}>
                Toggle auto-renew off or cancel your subscription anytime directly inside Billing. You retain Pro access until the end of your paid period. Questions? Contact support@brandio.space.
              </p>
            </div>
          </div>
        </div>
      </div>
      <MarketingFooter />
    </>
  );
}
