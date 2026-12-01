import MarketingFooter from "../components/MarketingFooter";

const sections = [
  [
    "How to Request Account Deletion",
    "You can permanently delete your Brandio account and associated creator workspace data at any time using either method below:",
    [
      "In the Brandio app or web workspace: Open Profile / Studio, go to Account & Danger Zone, and tap Delete Account for immediate deletion.",
      "By email: Send a request from your registered email address to support@brandio.space with the subject line \"Delete Brandio Account\". Requests are verified and completed within 7 business days."
    ]
  ],
  [
    "Data Deleted Upon Request",
    "When your Brandio account deletion is processed, the following data is permanently erased from our active systems:",
    [
      "Account profile, email address, creator handle, and authentication credentials",
      "Brand deals, deliverables, contracts, portfolio items, and ROI or rate calculations",
      "Public Media Kit settings, inbound brand inquiries, and mobile push notification tokens"
    ]
  ],
  [
    "Data Retained & Retention Period",
    "Certain minimal records may be retained strictly to comply with legal, tax, and payment processing obligations:",
    [
      "Subscription billing and tax invoice records (such as payment transaction IDs) may be retained for up to 7 years as required by applicable accounting and tax laws, after which they are permanently purged.",
      "No personal creator workspace content, deals, or contracts are kept after account deletion."
    ]
  ],
  [
    "Developer & Support Contact",
    "Brandio is developed and operated by Servon Labs. If you need assistance deleting your account or have privacy questions, contact support@brandio.space.",
    null
  ]
];

export default function DeleteAccount() {
  return (
    <>
      <div className="bf-root">
        <div className="bm-container">
          <header className="bf-hero">
            <span className="yc-kicker">
              <span className="yc-dot" />
              Account &amp; Data
            </span>
            <h1>
              Delete <span className="yc-accent-gold">Account</span>
            </h1>
            <p>
              Follow these steps to permanently delete your Brandio account and associated data, or submit a deletion request to our support team.
            </p>
          </header>

          <div className="bf-legal-grid">
            <nav className="bf-legal-nav" aria-label="Account deletion sections">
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
