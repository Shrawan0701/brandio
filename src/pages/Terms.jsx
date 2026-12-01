import MarketingFooter from "../components/MarketingFooter";

const sections = [
  [
    "Use of Service",
    null,
    [
      "Brandio is provided on an as-is and as-available basis for creator business workflows",
      "You are responsible for verifying deal terms, contracts, tax figures, and invoice details you enter",
      "You must not attempt unauthorized access, scraping, or misuse of the platform"
    ]
  ],
  [
    "Accounts, Subscriptions & Cancellation",
    null,
    [
      "You are responsible for safeguarding your account credentials",
      "Free accounts include your first brand deal with full studio access",
      "Paid plans grant unlimited deals. You can toggle auto-renew off or cancel your subscription anytime in Billing while keeping Pro access until the end of your paid period"
    ]
  ],
  [
    "Limitation of Liability",
    "Brandio provides calculators, reminders, and workflow tracking to assist your business, and is not responsible for losses resulting from inaccurate entries, missed brand payments, or third-party actions.",
    null
  ],
  [
    "Changes to Terms",
    "We may update these Terms from time to time. Continued use of Brandio after updates take effect means you accept the revised terms.",
    null
  ],
  [
    "Contact",
    "For questions regarding these terms, contact support@brandio.space (Mon - Sat, 09:00 - 18:00 UTC).",
    null
  ]
];

export default function Terms() {
  return (
    <>
      <div className="bf-root">
        <div className="bm-container">
          <header className="bf-hero">
            <span className="yc-kicker">
              <span className="yc-dot" />
              Legal
            </span>
            <h1>
              Terms & <span className="yc-accent-gold">Conditions</span>
            </h1>
            <p>
              By accessing or using Brandio, you agree to these Terms and Conditions governing your workspace, free allowance, Pro renewals, and data.
            </p>
          </header>

          <div className="bf-legal-grid">
            <nav className="bf-legal-nav" aria-label="Terms sections">
              {sections.map(([heading], idx) => (
                <a href={`#${heading.replaceAll(" ", "-")}`} key={heading}>
                  {String(idx + 1).padStart(2, "0")}. {heading}
                </a>
              ))}
            </nav>

            <div className="bf-legal-cards">
              {sections.map(([heading, body, list], idx) => (
                <section className="bf-legal-card" id={heading.replaceAll(" ", "-")} key={heading}>
                  <span className="bf-bento-num">{String(idx + 1).padStart(2, "0")}</span>
                  <h2 style={{ marginTop: "6px" }}>{heading}</h2>
                  {body && <p>{body}</p>}
                  {list && (
                    <ul style={{ marginBottom: 0 }}>
                      {list.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>
          </div>
        </div>
      </div>
      <MarketingFooter />
    </>
  );
}
