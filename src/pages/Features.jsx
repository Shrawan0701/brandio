import { useState } from "react";
import { Link } from "react-router-dom";
import MarketingFooter from "../components/MarketingFooter";

const FEATURES = [
  {
    id: "deals",
    category: "Deals & CRM",
    title: "Deal Management",
    text: "Track every collaboration from first pitch to final bank payout.",
    rows: [
      ["Notion Launch", "$3,400", "Delivering"],
      ["Nike Running", "$4,200", "Completed"],
      ["Luma Skin", "$1,600", "Overdue 3d"]
    ],
    featured: true
  },
  {
    id: "deliverables",
    category: "Deals & CRM",
    title: "Deliverables Tracker",
    text: "See every draft, revision, brand review, and publish deadline in sequence.",
    rows: [
      ["60s Launch Reel", "Friday", "Approved"],
      ["Unboxing Cut", "Next Tue", "In Review"],
      ["Usage Proof", "Settled", "Completed"]
    ]
  },
  {
    id: "brands",
    category: "Deals & CRM",
    title: "Brands CRM",
    text: "Inspect lifetime revenue, repeat rate, payout speed, and full deal history per brand.",
    rows: [
      ["Nova Beauty", "4 deals", "Repeat Partner"],
      ["AeroFit", "2 deals", "14d Avg Payout"],
      ["Craft Coffee", "1 deal", "Active"]
    ]
  },
  {
    id: "money",
    category: "Money & ROI",
    title: "Money & Tax Ledger",
    text: "Multi-currency tax ledgers, reserve planning, expenses, and overdue follow-ups.",
    rows: [
      ["Total Paid", "$18,400", "Recorded"],
      ["Tax Reserve (20%)", "$3,680", "Suggested"],
      ["Pending Pipeline", "$4,900", "3 Open"]
    ],
    featured: true
  },
  {
    id: "roi",
    category: "Money & ROI",
    title: "Deal ROI & Analytics",
    text: "Measure true hourly earnings after logged hours and expenses, plus export PDF reports.",
    rows: [
      ["Effective Hourly", "$385/hr", "Logged"],
      ["Net Profit Margin", "94%", "Completed"],
      ["Executive PDF", "1-Click", "Ready"]
    ]
  },
  {
    id: "contracts",
    category: "Contracts & AI",
    title: "Contracts & Expiry",
    text: "Keep signed agreements attached to deals with automatic 7-day expiry reminders.",
    rows: [
      ["90d Paid Usage", "Signed", "Tracked"],
      ["Launch MSA", "Awaiting Sign", "Pending"],
      ["Retainer Annex", "7d Left", "Expiring"]
    ]
  },
  {
    id: "analyzer",
    category: "Contracts & AI",
    title: "AI Deal Analyzer",
    text: "Upload PDF or DOCX briefs to extract payment terms, usage rights, and risks.",
    rows: [
      ["Payment Window", "Net 15", "Extracted"],
      ["Paid Whitelisting", "60 Days", "Flagged"],
      ["Rate Intelligence", "Range Ready", "Calculated"]
    ]
  },
  {
    id: "mediakit",
    category: "Public Growth",
    title: "Public Media Kit",
    text: "Publish a customizable creator storefront with socials, audience, work, and packages.",
    rows: [
      ["Creator Profile", "7 Sections", "Customizable"],
      ["Custom Handle", "/yourname", "Public URL"],
      ["Reel Package", "Rates Listed", "Live"]
    ]
  },
  {
    id: "inbound",
    category: "Public Growth",
    title: "Inbound Brand Brief",
    text: "Turn Work With Me inquiries into tracked opportunities and convert straight into deals.",
    rows: [
      ["Contact Info", "Verified", "Captured"],
      ["Scope & Budget", "Structured", "Optional"],
      ["Instant Alerts", "Real-Time", "Delivered"]
    ]
  }
];

const CATEGORIES = ["All", "Deals & CRM", "Money & ROI", "Contracts & AI", "Public Growth"];

export default function Features() {
  const [category, setCategory] = useState("All");
  const visible = category === "All" ? FEATURES : FEATURES.filter((f) => f.category === category);

  return (
    <>
      <div className="bf-root">
        <div className="bm-container">
          <header className="bf-hero">
            <span className="yc-kicker">
              <span className="yc-dot" />
              Studio Capabilities
            </span>
            <h1>
              Nine connected systems for <span className="yc-accent-gold">creator businesses.</span>
            </h1>
            <p>
              Brandio replaces scattered spreadsheets, inbox threads, and guesswork with a single unified workspace.
            </p>
          </header>

          <div className="bm-chips" style={{ marginBottom: "28px" }} role="tablist" aria-label="Feature categories">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={category === cat}
                className={`bm-chip ${category === cat ? "active" : ""}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="bf-matrix">
            {visible.map((item, idx) => (
              <article className={`bf-matrix-cell ${item.featured ? "featured" : ""}`} key={item.id}>
                <div>
                  <span className="bf-bento-num">
                    {String(idx + 1).padStart(2, "0")} · {item.category}
                  </span>
                  <h2>{item.title}</h2>
                  <p>{item.text}</p>
                </div>

                <div className="bf-mini-list">
                  {item.rows.map(([label, val, status]) => (
                    <div className="bf-mini-row" key={`${item.id}-${label}`}>
                      <span>{label}</span>
                      <strong>{val}</strong>
                      <span>{status}</span>
                    </div>
                  ))}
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
                Get Started Today
              </span>
              <h2 style={{ fontFamily: "var(--yc-display)", fontSize: "clamp(24px, 3vw, 36px)", margin: "10px 0 0", letterSpacing: "-0.03em" }}>
                Open your studio in less than a minute.
              </h2>
            </div>
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              <Link to="/register" className="bm-btn bm-btn-ember">
                Start free
              </Link>
              <Link to="/payment" className="bm-btn bm-btn-ghost">
                Compare plans
              </Link>
            </div>
          </div>
        </div>
      </div>
      <MarketingFooter />
    </>
  );
}
