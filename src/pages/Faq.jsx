import { useState } from "react";
import { Link } from "react-router-dom";
import MarketingFooter from "../components/MarketingFooter";

const FAQ_ITEMS = [
  {
    cat: "Getting Started",
    q: "Who is Brandio built for?",
    a: "Brandio is built for creators, influencers, UGC specialists, and talent managers who collaborate with brands and want contracts, deliverables, invoices, and analytics in one precision workspace."
  },
  {
    cat: "Getting Started",
    q: "Can I use my account everywhere?",
    a: "Yes. Your deals, deliverables, contracts, brands, media kit, and analytics stay live and synced whenever you sign in."
  },
  {
    cat: "Pricing & Billing",
    q: "What is included in the free plan?",
    a: "Start free on your first brand deal with access to Contract Analyzer, Rate Intelligence, PDF exports, and Media Kit. Upgrading removes deal limits when your pipeline scales."
  },
  {
    cat: "Pricing & Billing",
    q: "How do Pro plans, auto-renew, and cancellations work?",
    a: "Pro removes the deal limit and bills monthly, quarterly, or yearly in your local currency. You can toggle auto-renew off or cancel your subscription anytime from Billing while keeping Pro access until the end of your paid period."
  },
  {
    cat: "Pricing & Billing",
    q: "How are payments secured?",
    a: "All checkouts use encrypted payment processing. Brandio never stores your card or banking details."
  },
  {
    cat: "Workflow",
    q: "How does AI Deal Analyzer work?",
    a: "Paste brief text or upload a PDF or DOCX contract inside Deal Analyzer. Brandio extracts deliverables, payment windows, usage rights, exclusivity clauses, and potential risks before you sign."
  },
  {
    cat: "Workflow",
    q: "Can I export reports for my accountant or manager?",
    a: "Yes. Open Analytics anytime to download an executive multi-section PDF report or a full deals CSV spreadsheet."
  },
  {
    cat: "Workflow",
    q: "How do brands send me inbound inquiries?",
    a: "Enable your Public Media Kit to publish your custom brandio.space link. Brands submit their contact details and campaign scope directly into your Inbox with instant alerts."
  },
  {
    cat: "Getting Started",
    q: "Can I delete my account and data?",
    a: "Yes. You can permanently delete your account and all associated deals, contracts, portfolio items, and inquiries anytime from Studio -> Delete Account."
  },
  {
    cat: "Getting Started",
    q: "How do I reach support?",
    a: "Email support@brandio.space during our support hours (Mon - Sat, 09:00 - 18:00 UTC) and our team will assist you."
  }
];

const CATEGORIES = ["All", "Getting Started", "Pricing & Billing", "Workflow"];

export default function Faq() {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const visible = FAQ_ITEMS.filter((item) => {
    const matchesCat = category === "All" || item.cat === category;
    const matchesSearch =
      !q || item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  return (
    <>
      <div className="bf-root">
        <div className="bm-container">
          <header className="bf-hero">
            <span className="yc-kicker">
              <span className="yc-dot" />
              FAQ
            </span>
            <h1>
              Clear answers before you <span className="yc-accent-gold">start.</span>
            </h1>
            <p>
              Everything about plans, auto-renewals, workflows, exports, and creator support.
            </p>
          </header>

          <div style={{ display: "grid", gap: "14px", maxWidth: "860px", marginBottom: "24px" }}>
            <label htmlFor="faq-search" className="visually-hidden">
              Search frequently asked questions
            </label>
            <input
              id="faq-search"
              type="search"
              className="ba-input"
              placeholder="Search questions (e.g. free deal, PDF, auto-renew, delete)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ height: "48px" }}
            />

            <div className="bm-chips" style={{ marginTop: 0 }}>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`bm-chip ${category === cat ? "active" : ""}`}
                  onClick={() => setCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <section className="bf-accordion" aria-labelledby="faq-list-heading">
            <h2 id="faq-list-heading" className="visually-hidden">
              Frequently Asked Questions
            </h2>
            {visible.length === 0 ? (
              <div className="bf-legal-card">
                <p style={{ margin: 0 }}>
                  No matching questions found. Try another keyword or contact support@brandio.space.
                </p>
              </div>
            ) : (
              visible.map((item, idx) => (
                <details key={item.q} open={idx === 0 && !q}>
                  <summary>{item.q}</summary>
                  <p className="bf-faq-body">{item.a}</p>
                </details>
              ))
            )}
          </section>

          <div
            style={{
              maxWidth: "880px",
              marginTop: "48px",
              padding: "28px 0",
              borderTop: "1px solid var(--yc-line-strong)",
              borderBottom: "1px solid var(--yc-line-strong)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "16px",
              flexWrap: "wrap"
            }}
          >
            <div>
              <h2 style={{ fontFamily: "var(--yc-display)", margin: "0 0 4px" }}>Still have a question?</h2>
              <p style={{ margin: 0, color: "var(--yc-muted)" }}>Write to support@brandio.space (Mon - Sat, 09:00 - 18:00 UTC).</p>
            </div>
            <Link to="/contact" className="bm-btn bm-btn-ivory">
              Contact support
            </Link>
          </div>
        </div>
      </div>
      <MarketingFooter />
    </>
  );
}
