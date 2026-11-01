import { useState } from "react";
import MarketingFooter from "../components/MarketingFooter";

const items = [
  ["Who is Brandio for?", "Brandio is built for creators, influencers, freelancers, and agencies who work with brands and want to manage collaborations professionally."],
  ["Is there a free plan?", "Yes. Every account includes 1 lifetime free brand deal with access to all features. Deleting a deal does not reset this allowance. Upgrade to Pro for unlimited deals, billed monthly, every 3 months, or yearly."],
  ["How do payments work?", "Payments are securely processed via Razorpay. We do not store your card or banking details."],
  ["What can I manage in Brandio?", "You can manage deals, brands, deliverables, contracts, payments, inbound opportunities, portfolio items, media kit details, and business insights."],
  ["Need help?", "Email support@brandio.world and the team will help you within 24-48 hours."]
];

export default function Faq() {
  const [open, setOpen] = useState(0);

  return (
    <>

      <div className="static-page marketing-static faq-page">
        <span className="mk-eyebrow">FAQ</span>
        <h1>Questions before you move your creator business into Brandio.</h1>
        <p className="subtitle">Clear answers about plans, payments, workflows, and support.</p>

        <div className="mk-faq-list">
          {items.map(([question, answer], index) => (
            <button className={open === index ? "open" : ""} onClick={() => setOpen(open === index ? -1 : index)} key={question}>
              <strong>{question}</strong>
              <p>{answer}</p>
            </button>
          ))}
        </div>
      </div>
      <MarketingFooter />
    </>
  );
}
