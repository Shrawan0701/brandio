import { useState } from "react";
import { Link } from "react-router-dom";
import Hero3D from "./Hero3D";

const AUTH_STICKERS = [
  { badge: "$", bg: "var(--lx-lime)", color: "var(--lx-ink)", text: "Nike Running · $4,200", tag: "PAID" },
  { badge: "!", bg: "var(--lx-coral)", color: "#fff", text: "Perpetual ads caught", tag: "SAVED" },
  { badge: "+", bg: "var(--lx-mango)", color: "var(--lx-ink)", text: "Notion Launch · $3,400", tag: "NET 15" }
];

export default function AuthLayout({
  eyebrow = "Brandio Studio",
  title,
  subtitle,
  children
}) {
  const [stickerIdx, setStickerIdx] = useState(0);
  const activeSticker = AUTH_STICKERS[stickerIdx];

  return (
    <div className="ba-root">
      <aside className="ba-stage">
        <div className="lx-mesh" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </div>

        <Hero3D variant="auth" />

        <Link to="/" className="ba-home-link">
          <img src="/brandio-logo.png" alt="Brandio" className="bn-logo" />
          <strong>Brandio</strong>
        </Link>

        <div className="ba-sticker-wrap">
          <button
            type="button"
            className="lx-sticker ba-sticker-btn"
            onClick={() => setStickerIdx((i) => (i + 1) % AUTH_STICKERS.length)}
            aria-label="Cycle live studio highlight"
          >
            <i style={{ background: activeSticker.bg, color: activeSticker.color }}>{activeSticker.badge}</i>
            <span>
              {activeSticker.text} <small>{activeSticker.tag}</small>
            </span>
          </button>
        </div>

        <div className="ba-stage-copy">
          <h2>
            Every brand deal, <span className="lx-grad">in flow.</span>
          </h2>
          <p>
            Track contracts, deliverables, payouts, tax reserves, and your public media kit from one sunlit studio.
          </p>
        </div>
      </aside>

      <section className="ba-form-side">
        <div className="lx-mesh ba-mobile-mesh" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </div>

        <div className="ba-card">
          <span className="yc-kicker">
            <span className="yc-dot" />
            {eyebrow}
          </span>
          <h1>{title}</h1>
          {subtitle ? <p className="ba-card-sub">{subtitle}</p> : null}
          {children}
        </div>
      </section>
    </div>
  );
}
