import { useState } from "react";
import { Link } from "react-router-dom";
import MarketingFooter from "../components/MarketingFooter";

const PRINCIPLES = [
  ["01", "One Studio Record", "Every brand deal owns its deliverables, contract files, payout schedule, expenses, and ROI in one place."],
  ["02", "Zero Guesswork", "Rate suggestions, tax reserves, and effective hourly rates are computed strictly from your recorded collaborations."],
  ["03", "Proactive Alerts", "Payment reminders, overdue nudges, and expiring agreements keep every campaign on schedule."],
  ["04", "Creator Storefront", "Turn verified completed campaigns into a public media kit and clean brand collaboration brief."],
  ["05", "Portable & Private", "Export detailed executive PDF reports or full CSV spreadsheets anytime, or remove your data in one click."],
  ["06", "Built for Velocity", "Keyboard-clean workspace designed so solo creators move as fast as seasoned talent agencies."]
];

const FLOW_STAGES = [
  { id: "pitch", label: "01 Pitch", metric: "$3,400 Brief", note: "Budget and timeline captured cleanly upfront." },
  { id: "contract", label: "02 Contract", metric: "Net 15 Verified", note: "Paid usage limits and penalty clauses checked." },
  { id: "deliver", label: "03 Deliver", metric: "2 Assets Approved", note: "Publish dates, cuts, and brand feedback synced." },
  { id: "payout", label: "04 Payout", metric: "Settled + Tax Set", note: "Invoice cleared and logged directly to analytics." }
];

export default function About() {
  const [flowIdx, setFlowIdx] = useState(0);
  const current = FLOW_STAGES[flowIdx];

  return (
    <>
      <div className="bf-root">
        <div className="bm-container">
          <header className="bf-hero">
            <span className="yc-kicker">
              <span className="yc-dot" />
              About Brandio
            </span>
            <h1>
              The operating studio for <span className="yc-accent-gold">modern</span> creators.
            </h1>
            <p>
              Brandio helps creators and independent talent run brand partnerships like a real business instead of messy inbox threads and fragile spreadsheets.
            </p>
          </header>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              borderTop: "1px solid var(--yc-line-strong)",
              borderBottom: "1px solid var(--yc-line-strong)",
              marginBottom: "56px"
            }}
          >
            <article style={{ padding: "32px 28px 32px 0", borderRight: "1px solid var(--yc-line)", display: "grid", gap: "16px" }}>
              <span className="yc-kicker">Why we built this</span>
              <h2 style={{ fontFamily: "var(--yc-display)", fontSize: "26px", margin: 0 }}>
                Collaboration should not break after you say yes.
              </h2>
              <p style={{ margin: 0, fontSize: "15px", lineHeight: 1.65, color: "var(--yc-muted)" }}>
                Most creators close brand deals in Instagram DMs or email, stash contracts across random folders, forget Net 30 invoice due dates, and guess rates from memory. Brandio brings briefs, contracts, deliverables, tax reserves, and cashflow under one hairline roof.
              </p>
            </article>

            <div style={{ padding: "32px 0 32px 28px", display: "grid", gap: "20px", alignContent: "space-between" }}>
              <div className="bm-chips" role="tablist" aria-label="Workflow stages">
                {FLOW_STAGES.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={flowIdx === idx}
                    className={`bm-chip ${flowIdx === idx ? "active" : ""}`}
                    onClick={() => setFlowIdx(idx)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div>
                <span style={{ fontFamily: "var(--yc-mono)", fontSize: "11px", color: "var(--yc-gold)" }}>
                  ACTIVE STAGE
                </span>
                <div style={{ fontFamily: "var(--yc-mono)", fontSize: "28px", fontWeight: 700, marginTop: "6px" }}>
                  {current.metric}
                </div>
                <p style={{ margin: "8px 0 0", color: "var(--yc-muted)", fontSize: "14px", lineHeight: 1.55 }}>
                  {current.note}
                </p>
              </div>

              <div className="yc-progress-line">
                <div className="yc-progress-bar" style={{ width: `${(flowIdx + 1) * 25}%` }} />
              </div>
            </div>
          </div>

          <h2 style={{ fontFamily: "var(--yc-display)", fontSize: "28px", fontWeight: 700, letterSpacing: "-0.03em", marginBottom: "22px" }}>
            Principles
          </h2>

          <div className="bf-matrix">
            {PRINCIPLES.map(([num, title, desc], idx) => (
              <article className={`bf-matrix-cell ${idx === 0 ? "featured" : ""}`} key={num}>
                <div>
                  <span className="bf-bento-num">{num}</span>
                  <h2>{title}</h2>
                  <p>{desc}</p>
                </div>
              </article>
            ))}
          </div>

          <div
            style={{
              marginTop: "64px",
              padding: "36px 0",
              borderTop: "1px solid var(--yc-line-strong)",
              borderBottom: "1px solid var(--yc-line-strong)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "20px",
              flexWrap: "wrap"
            }}
          >
            <div>
              <span className="yc-kicker">
                <span className="yc-dot" />
                Start free today
              </span>
              <h2 style={{ fontFamily: "var(--yc-display)", fontSize: "clamp(24px, 3vw, 36px)", margin: "10px 0 0", letterSpacing: "-0.03em" }}>
                Ready to organize your next collaboration?
              </h2>
            </div>
            <Link to="/register" className="bm-btn bm-btn-ember">
              Create free account
            </Link>
          </div>
        </div>
      </div>
      <MarketingFooter />
    </>
  );
}
