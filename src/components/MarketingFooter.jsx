import { Link } from "react-router-dom";

export default function MarketingFooter() {
  return (
    <footer className="bm-footer">
      <div className="bm-container">
        <div className="bm-footer-grid">
          <div className="bm-footer-brand">
            <h3>Brandio</h3>
            <p>
              The operating studio for modern creator partnerships. Run every collaboration from pitch to payout cleanly.
            </p>
            <a className="bm-footer-mail" href="mailto:support@brandio.world?subject=Brandio%20Support">
              support@brandio.world · Mon - Sat UTC
            </a>
          </div>

          <FooterCol
            title="Product"
            links={[
              ["Overview", "/dashboard"],
              ["Deals", "/deals"],
              ["Brands CRM", "/brands"],
              ["Deliverables", "/deliverables"],
              ["Money", "/money"],
              ["Analytics", "/analytics"],
              ["Media Kit", "/media-kit"]
            ]}
          />
          <FooterCol
            title="Company"
            links={[
              ["About", "/about"],
              ["Contact", "/contact"],
              ["FAQ", "/faq"]
            ]}
          />
          <FooterCol
            title="Resources"
            links={[
              ["Features", "/features"],
              ["Support", "/contact"]
            ]}
          />
          <FooterCol
            title="Legal"
            links={[
              ["Privacy Policy", "/privacy"],
              ["Terms & Conditions", "/terms"]
            ]}
          />
        </div>

        <div className="bm-footer-bottom">
          <span>© 2026 Brandio. All rights reserved.</span>

        </div>
      </div>

      <div className="bm-footer-mark" aria-hidden="true">
        Brandio
      </div>
    </footer>
  );
}

function FooterCol({ title, links }) {
  return (
    <div className="bm-footer-col">
      <h4>{title}</h4>
      {links.map(([label, to]) => (
        <Link to={to} key={label}>
          {label}
        </Link>
      ))}
    </div>
  );
}
