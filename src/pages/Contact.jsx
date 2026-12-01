import { useState } from "react";
import MarketingFooter from "../components/MarketingFooter";

const SUPPORT_EMAIL = "support@brandio.space";

export default function Contact() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(SUPPORT_EMAIL);
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
      }
    } catch {
      // ignore clipboard errors in restricted environments
    }
  };

  return (
    <>
      <div className="bf-root">
        <div className="bm-container">
          <div className="bm-split-2" style={{ alignItems: "start" }}>
            <div>
              <span className="yc-kicker">
                <span className="yc-dot" />
                Support & Contact
              </span>
              <h1 style={{ fontFamily: "var(--yc-display)", fontSize: "clamp(36px, 4.6vw, 58px)", fontWeight: 800, letterSpacing: "-0.045em", lineHeight: 0.98, margin: "14px 0 14px" }}>
                Direct help from the <span className="yc-accent-gold">Brandio</span> team.
              </h1>
              <p style={{ fontSize: "17px", lineHeight: 1.65, color: "var(--yc-muted)", margin: "0 0 28px" }}>
                Need help with billing, auto-renew, account access, or your creator workspace? Write directly to us and we will follow up quickly.
              </p>

              <div className="bf-legal-cards">
                {[
                  ["Account & Workspace Help", "Login recovery, custom media kit slugs, and data export questions."],
                  ["Billing & Subscriptions", "Plan upgrades, currency queries, auto-renewals, and cancellations."],
                  ["Product Feedback", "Feature requests for your creator deal workflows."]
                ].map(([title, body]) => (
                  <div className="bf-legal-card" key={title}>
                    <h2>{title}</h2>
                    <p style={{ margin: 0 }}>{body}</p>
                  </div>
                ))}
              </div>
            </div>

            <aside
              style={{
                borderTop: "2px solid var(--yc-ember)",
                borderBottom: "1px solid var(--yc-line-strong)",
                padding: "32px 0",
                display: "grid",
                gap: "18px"
              }}
            >
              <div>
                <span className="yc-kicker">
                  <span className="yc-dot" />
                  Support Hours · Mon - Sat UTC
                </span>
                <h2 style={{ fontSize: "clamp(22px, 2.4vw, 32px)", marginTop: "18px", color: "var(--yc-ivory)", wordBreak: "break-word", fontFamily: "var(--yc-mono)" }}>
                  {SUPPORT_EMAIL}
                </h2>
                <p style={{ marginTop: "10px", fontSize: "15px", color: "var(--yc-muted)", lineHeight: 1.6 }}>
                  Active support hours: <strong style={{ color: "var(--yc-ivory)" }}>Mon - Sat · 09:00 - 18:00 UTC</strong>. We respond within 24 hours on support days.
                </p>
              </div>

              <div style={{ display: "grid", gap: "10px", marginTop: "8px" }}>
                <a
                  href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("Brandio Support")}`}
                  className="bm-btn bm-btn-ember"
                  style={{ width: "100%" }}
                >
                  Mail support@brandio.space
                </a>
                <button
                  type="button"
                  className="bm-btn bm-btn-ghost"
                  style={{ width: "100%" }}
                  onClick={handleCopy}
                >
                  {copied ? "Copied email address" : "Copy support email"}
                </button>
              </div>
            </aside>
          </div>
        </div>
      </div>
      <MarketingFooter />
    </>
  );
}
