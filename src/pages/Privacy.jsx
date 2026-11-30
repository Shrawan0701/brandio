import MarketingFooter from "../components/MarketingFooter";

const sections = [
  [
    "Information We Collect",
    "We collect only the information necessary to provide and improve our services:",
    [
      "Email address, creator handle, and encrypted authentication details",
      "Brand deals, deliverables, contracts, and media kit content you enter",
      "Device push tokens when you opt into mobile alerts and basic usage diagnostics"
    ]
  ],
  [
    "How We Use Your Information",
    null,
    [
      "To operate and maintain your Brandio creator workspace across web and mobile",
      "To dispatch payment, deliverable, and contract reminders you configure",
      "To answer support requests and improve reliability"
    ]
  ],
  [
    "What We Never Do",
    null,
    [
      "We do not sell your personal or financial deal data",
      "We do not share your data with third-party advertisers",
      "We do not access your private deals without permission"
    ]
  ],
  [
    "Data Security & Account Deletion",
    "We use encrypted transport and industry-standard security measures to safeguard your data. You can permanently delete your account and all associated records anytime inside Studio on mobile or by contacting support@brandio.world.",
    null
  ],
  [
    "Contact",
    "If you have questions about this Privacy Policy, write to support@brandio.world (Mon - Sat, 09:00 - 18:00 UTC).",
    null
  ]
];

export default function Privacy() {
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
              Privacy <span className="yc-accent-gold">Policy</span>
            </h1>
            <p>
              At Brandio, your creator business data stays yours. This Privacy Policy explains what we collect, how it powers your workspace, and how you control or delete it.
            </p>
          </header>

          <div className="bf-legal-grid">
            <nav className="bf-legal-nav" aria-label="Privacy policy sections">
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
