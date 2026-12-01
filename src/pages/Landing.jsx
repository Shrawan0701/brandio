import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Hero3D from "../components/Hero3D";
import MarketingFooter from "../components/MarketingFooter";
import useScrollProgress from "../hooks/useScrollProgress";

const STATEMENT_WORDS = [
  ["Stop", false],
  ["running", false],
  ["six-figure", true],
  ["brand", false],
  ["partnerships", false],
  ["from", false],
  ["scattered", false],
  ["DMs,", false],
  ["lost", false],
  ["PDFs,", false],
  ["and", false],
  ["broken", true],
  ["spreadsheets.", true]
];

const STORY_STEPS = [
  {
    num: "01",
    title: "Capture clean briefs.",
    body: "Brands pick your package right on your public media kit and submit budget, scope, and timing straight to your inbox."
  },
  {
    num: "02",
    title: "Decode fine print.",
    body: "Spot perpetual paid ads, Net 45 delays, and view penalties in seconds before you ever sign a contract."
  },
  {
    num: "03",
    title: "Ship on schedule.",
    body: "Keep every draft, revision round, tracking link, and publish date moving on one calm timeline."
  },
  {
    num: "04",
    title: "Collect & keep margin.",
    body: "Track every payout date, set aside taxes automatically, and export presentation-ready PDF reports."
  }
];

const CLAUSES = [
  {
    id: "delay",
    tag: "NET 45",
    label: "Payment Delay",
    legal: "Brand shall remit total compensation within forty-five (45) calendar days following final campaign reporting and invoice submission.",
    issue: "Net 45 holds your cash a full month longer than standard creator agreements.",
    fix: "Payment remitted Net 15 from delivery approval, or 50% upon signing and 50% upon publish."
  },
  {
    id: "usage",
    tag: "HIGH RISK",
    label: "Perpetual Paid Ads",
    legal: "Creator grants Brand a perpetual, worldwide, irrevocable license to amplify deliverables across paid social advertisements indefinitely.",
    issue: "Perpetual whitelisting lets a brand run your face in paid ads forever without paying renewals.",
    fix: "Paid social amplification licensed strictly for 60 days from go-live; extensions billed at +30% monthly."
  },
  {
    id: "penalty",
    tag: "CRITICAL",
    label: "View Guarantee",
    legal: "Should organic viewership fail to reach 100,000 impressions within 14 days, Creator agrees to film one additional Reel at zero fee.",
    issue: "Creators do not control platform algorithms. Never tie unpaid shoots to view thresholds.",
    fix: "Creator commits to creative quality and timely delivery; algorithmic reach remains outside scope guarantees."
  }
];

export default function Landing() {
  const heroRef = useRef(null);
  const statementRef = useRef(null);
  const storyRef = useRef(null);
  const hscrollRef = useRef(null);
  const trackRef = useRef(null);

  const [storyStep, setStoryStep] = useState(0);
  const [storyP, setStoryP] = useState(0);
  const [hHeight, setHHeight] = useState(2600);

  const [format, setFormat] = useState("Reel");
  const [reachK, setReachK] = useState(110);
  const [rights, setRights] = useState("60d paid ads");

  const [clauseIdx, setClauseIdx] = useState(1);
  const [copiedFix, setCopiedFix] = useState(false);

  // Subtle pointer parallax for hero floating stickers
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || typeof window === "undefined") return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    const onMove = (e) => {
      const mx = (e.clientX / window.innerWidth - 0.5) * 2;
      const my = (e.clientY / window.innerHeight - 0.5) * 2;
      hero.style.setProperty("--mx", mx.toFixed(3));
      hero.style.setProperty("--my", my.toFixed(3));
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  // Measure horizontal track overflow so vertical scroll distance matches width 1:1
  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const measure = () => {
      const track = trackRef.current;
      if (!track) return;
      const overflow = Math.max(0, track.scrollWidth - window.innerWidth);
      setHHeight(window.innerHeight + overflow);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  useScrollProgress(statementRef);

  useScrollProgress(storyRef, (p) => {
    setStoryP(p);
    const idx = Math.min(3, Math.floor(p * 4));
    setStoryStep(idx);
  });

  useScrollProgress(hscrollRef, (p) => {
    const track = trackRef.current;
    if (!track || typeof window === "undefined") return;
    if (window.innerWidth <= 900) {
      track.style.setProperty("--shift", "0");
      return;
    }
    const maxShift = Math.max(0, track.scrollWidth - window.innerWidth);
    track.style.setProperty("--shift", (p * maxShift).toFixed(1));
  });

  const jumpStoryStep = (idx) => {
    setStoryStep(idx);
    const el = storyRef.current;
    if (!el || typeof window === "undefined") return;
    const rect = el.getBoundingClientRect();
    const top = window.scrollY + rect.top;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetY = top + ((idx + 0.15) / 4) * scrollable;
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  const baseRate = format === "Reel" ? 450 : format === "YouTube video" ? 1050 : 1450;
  const rightsMult = rights === "organic only" ? 1 : rights === "60d paid ads" ? 1.3 : 1.55;
  const targetQuote = Math.round(((baseRate + reachK * 14) * rightsMult) / 50) * 50;
  const floorQuote = Math.round((targetQuote * 0.8) / 50) * 50;
  const stretchQuote = Math.round((targetQuote * 1.28) / 50) * 50;
  const hourlyEst = Math.round(targetQuote / (format === "Reel" ? 6 : format === "YouTube video" ? 10 : 12));

  const activeClause = CLAUSES[clauseIdx];

  const copyFix = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(activeClause.fix);
        setCopiedFix(true);
        setTimeout(() => setCopiedFix(false), 1800);
      }
    } catch {
      // ignore clipboard restriction
    }
  };

  return (
    <>
      <main className="bm-root">
        {/* ACT 1 · HERO WITH FLOWING MESH + REAL WEBGL 3D SCULPTURE */}
        <section className="lx-hero" ref={heroRef}>
          <div className="lx-mesh" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </div>

          <div className="bm-container lx-hero-grid">
            <div className="lx-hero-copy">
              <h1>
                Brand deals, finally <span className="lx-grad">flowing.</span>
              </h1>

              <p className="lx-hero-sub">
                One sunlit workspace for inbound briefs, contract x-rays, deliverables, payouts, and your live media kit.
              </p>

              <div className="lx-hero-cta">
                <Link to="/register" className="bm-btn bm-btn-ivory">
                  Start free <span className="lx-arrow">-&gt;</span>
                </Link>
                <a href="#story-flow" className="bm-btn bm-btn-ghost">
                  See how it moves
                </a>
              </div>

              <div className="lx-platforms" aria-label="Built for modern creators">
                <small>Built for independent creators across</small>
                <span>YouTube</span>
                <span>Instagram</span>
                <span>Podcasts</span>
                <span>UGC Studios</span>
                <span>Talent</span>
              </div>
            </div>

            <div className="lx-hero-stage">
              <Hero3D variant="hero" />

              <div className="lx-sticker" style={{ top: "12%", left: "2%", "--depth": "28px" }}>
                <i style={{ background: "var(--lx-lime)" }}>$</i>
                <span>
                  Nike Running · $4,200 <small>PAID</small>
                </span>
              </div>

              <div className="lx-sticker" style={{ top: "54%", right: "0%", "--depth": "-22px" }}>
                <i style={{ background: "var(--lx-coral)", color: "#fff" }}>!</i>
                <span>
                  Perpetual ads caught <small>SAVED</small>
                </span>
              </div>

              <div className="lx-sticker" style={{ bottom: "8%", left: "10%", "--depth": "18px" }}>
                <i style={{ background: "var(--lx-mango)" }}>+</i>
                <span>
                  New Notion brief <small>$3,400</small>
                </span>
              </div>
            </div>
          </div>

          <span className="lx-scroll-cue" aria-hidden="true">
            SCROLL TO EXPLORE
          </span>
        </section>

        {/* ACT 2 · PINNED WORD-BY-WORD STATEMENT */}
        <section className="lx-statement" ref={statementRef} aria-label="Why Brandio exists">
          <div className="lx-statement-pin">
            <p>
              {STATEMENT_WORDS.map(([word, hl], idx) => (
                <span
                  key={`${word}-${idx}`}
                  className={`lx-w ${hl ? "hl" : ""}`}
                  style={{ "--i": idx, "--n": STATEMENT_WORDS.length }}
                >
                  {word}
                </span>
              ))}
            </p>
          </div>
        </section>

        {/* ACT 3 · PINNED 4-STEP MORPHING STORY */}
        <section className="lx-story" ref={storyRef} id="story-flow">
          <div className="lx-story-pin">
            <div className="bm-container lx-story-grid">
              <div className="lx-story-left">
                <div className="lx-rail" role="tablist" aria-label="Workflow steps">
                  {STORY_STEPS.map((st, idx) => {
                    const segFill = Math.min(1, Math.max(0, storyP * 4 - idx));
                    return (
                      <button
                        key={st.num}
                        type="button"
                        role="tab"
                        aria-selected={storyStep === idx}
                        aria-label={`Step ${st.num}: ${st.title}`}
                        style={{ "--fill": storyStep > idx ? 1 : storyStep === idx ? Math.max(0.2, segFill) : 0 }}
                        onClick={() => jumpStoryStep(idx)}
                      />
                    );
                  })}
                </div>

                <div className="lx-step-num" aria-hidden="true">
                  {STORY_STEPS[storyStep].num}
                </div>

                <div className="lx-step-text">
                  {STORY_STEPS.map((st, idx) => (
                    <div key={st.num} className={storyStep === idx ? "is-active" : ""}>
                      <h3>{st.title}</h3>
                      <p>{st.body}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lx-stage" data-step={storyStep}>
                <div className="lx-stage-orb" aria-hidden="true" />

                {/* Scene 0: Inbound Brief */}
                <div className={`lx-scene ${storyStep === 0 ? "is-active" : ""}`}>
                  <div style={{ display: "grid", gap: "14px", justifyItems: "center" }}>
                    <span className="lx-tag">NEW BRAND BRIEF · NOTION</span>
                    <div className="lx-frag" style={{ maxWidth: "340px", transform: "rotate(-2deg)" }}>
                      <small>SCOPE & BUDGET</small>
                      <strong>1 Dedicated YouTube Integration</strong>
                      <div style={{ marginTop: "8px", fontFamily: "var(--lx-mono)", fontSize: "13px", color: "var(--lx-rust)" }}>
                        Proposed: $3,400 · Target: Next Month
                      </div>
                    </div>
                    <span className="lx-tag light">
                      <span className="lx-check">✓</span> Routed to collaboration inbox
                    </span>
                  </div>
                </div>

                {/* Scene 1: Contract X-Ray */}
                <div className={`lx-scene ${storyStep === 1 ? "is-active" : ""}`}>
                  <div style={{ display: "grid", gap: "14px", justifyItems: "center" }}>
                    <span className="lx-tag">CONTRACT X-RAY · 2 CLAUSES CAUGHT</span>
                    <div className="lx-frag" style={{ maxWidth: "360px", transform: "rotate(1.5deg)" }}>
                      <small>CLAUSE 6.1 · PAID WHITELISTING</small>
                      <span style={{ textDecoration: "line-through", color: "var(--lx-coral)" }}>
                        Perpetual worldwide paid ads
                      </span>
                      <div style={{ marginTop: "8px", fontWeight: 700, color: "var(--lx-leaf)" }}>
                        Replaced with 60-day capped license
                      </div>
                    </div>
                  </div>
                </div>

                {/* Scene 2: Deliverables */}
                <div className={`lx-scene ${storyStep === 2 ? "is-active" : ""}`}>
                  <div style={{ display: "grid", gap: "12px", justifyItems: "center" }}>
                    <span className="lx-tag">DELIVERABLES TIMELINE</span>
                    <div className="lx-frag" style={{ minWidth: "300px" }}>
                      <small>THIS WEEK</small>
                      <div style={{ display: "grid", gap: "10px", fontWeight: 600 }}>
                        <div><span className="lx-check">✓</span> 60s Integration Draft Approved</div>
                        <div><span className="lx-check">✓</span> Tracking Links Verified</div>
                        <div style={{ color: "var(--lx-rust)" }}>• Publishes Friday · 17:00</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Scene 3: Payouts & Tax */}
                <div className={`lx-scene ${storyStep === 3 ? "is-active" : ""}`}>
                  <div style={{ display: "grid", gap: "16px", justifyItems: "center", textAlign: "center" }}>
                    <span className="lx-stamp">SETTLED</span>
                    <div className="lx-big-money">$3,400</div>
                    <div className="lx-split" aria-hidden="true">
                      <div style={{ width: "80%", background: "var(--lx-ink)" }} />
                      <div style={{ width: "20%", background: "var(--lx-coral)" }} />
                    </div>
                    <span style={{ fontFamily: "var(--lx-mono)", fontSize: "13px", fontWeight: 600 }}>
                      $2,720 Net Take-Home · $680 Tax Set-Aside
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ACT 4 · HORIZONTAL SCROLL COLOR CHAPTERS */}
        <section
          className="lx-hscroll"
          ref={hscrollRef}
          style={{ height: `${hHeight}px` }}
          aria-label="Core studio capabilities"
        >
          <div className="lx-hscroll-pin">
            <div className="lx-track" ref={trackRef}>
              <article className="lx-band intro">
                <span className="lx-band-idx">INSIDE THE STUDIO</span>
                <h3>Everything a creator studio runs on.</h3>
                <p>Scroll smoothly across the four pillars that turn side sponsorships into predictable revenue.</p>
              </article>

              <article className="lx-band coral">
                <span className="lx-band-idx">01 · PIPELINE & CRM</span>
                <h3>Every brand, one pulse.</h3>
                <p>See repeat sponsors, average payout speed, overdue nudges, and lifetime revenue per partner in one glance.</p>
                <div className="lx-band-visual" aria-hidden="true">
                  <div className="lx-mega-mono">$24.8k</div>
                  <span className="lx-tag light">4 Repeat Brand Partners</span>
                </div>
              </article>

              <article className="lx-band mango">
                <span className="lx-band-idx">02 · RATE INTELLIGENCE</span>
                <h3>Never guess your quote.</h3>
                <p>Price Reels, YouTube integrations, and paid ad usage from real deal math instead of gut feelings.</p>
                <div className="lx-band-visual" aria-hidden="true">
                  <div className="lx-mega-mono">+34%</div>
                  <span className="lx-tag">Avg Quote Lift on Usage Add-Ons</span>
                </div>
              </article>

              <article className="lx-band lime">
                <span className="lx-band-idx">03 · PUBLIC MEDIA KIT</span>
                <h3>One link that books.</h3>
                <p>Share verified reach, selected portfolio campaigns, and fixed service tiers with a built-in brand brief.</p>
                <div className="lx-band-visual" aria-hidden="true">
                  <div className="lx-mega-mono">6.8%</div>
                  <span className="lx-tag">brandio.space/yourname</span>
                </div>
              </article>

              <article className="lx-band ink">
                <span className="lx-band-idx">04 · EXECUTIVE REPORTS</span>
                <h3>Clean PDFs in one click.</h3>
                <p>Download multi-section financial statements and itemized deal ledgers ready for managers or tax season.</p>
                <div className="lx-band-visual" aria-hidden="true">
                  <div className="lx-sheet">
                    <strong style={{ fontSize: "12px" }}>Business Report</strong>
                    <i style={{ width: "85%", background: "var(--lx-coral)" }} />
                    <i style={{ width: "65%" }} />
                    <i style={{ width: "92%" }} />
                    <i style={{ width: "74%" }} />
                    <i style={{ width: "55%", background: "var(--lx-mango)" }} />
                    <i style={{ width: "88%" }} />
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* ACT 5 · MAD-LIBS INTERACTIVE RATE SENTENCE */}
        <section className="lx-madlib">
          <div className="lx-mesh" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </div>

          <div className="bm-container">
            <span className="lx-pill">
              <b>LIVE</b>
              Interactive Rate Engine
            </span>

            <p className="lx-madlib-text lx-rise">
              For a{" "}
              <label className="lx-inline">
                <span className="visually-hidden">Deliverable format</span>
                <select value={format} onChange={(e) => setFormat(e.target.value)}>
                  <option value="Reel">Reel</option>
                  <option value="YouTube video">YouTube video</option>
                  <option value="Launch bundle">Launch bundle</option>
                </select>
              </label>{" "}
              reaching{" "}
              <label className="lx-inline">
                <span className="visually-hidden">Average campaign reach</span>
                <span>{reachK}K</span>
                <input
                  type="range"
                  min={20}
                  max={400}
                  step={10}
                  value={reachK}
                  onChange={(e) => setReachK(Number(e.target.value))}
                />
              </label>{" "}
              views with{" "}
              <label className="lx-inline">
                <span className="visually-hidden">Usage rights</span>
                <select value={rights} onChange={(e) => setRights(e.target.value)}>
                  <option value="organic only">organic only</option>
                  <option value="60d paid ads">60d paid ads</option>
                  <option value="paid ads + exclusivity">paid ads + exclusivity</option>
                </select>
              </label>{" "}
              rights, quote <span className="lx-quote-out">${targetQuote.toLocaleString()}</span>.
            </p>

            <div className="lx-madlib-meta">
              <span>Floor <strong>${floorQuote.toLocaleString()}</strong></span>
              <span>Target <strong>${targetQuote.toLocaleString()}</strong></span>
              <span>Stretch <strong>${stretchQuote.toLocaleString()}</strong></span>
              <span>Est. Yield <strong>${hourlyEst}/hr</strong></span>
            </div>
          </div>
        </section>

        {/* ACT 6 · CONTRACT X-RAY PAPER */}
        <section className="lx-xray">
          <div className="bm-container lx-xray-grid">
            <div>
              <span className="lx-pill">
                <b>X-RAY</b>
                Contract Analyzer
              </span>
              <h2 className="lx-h2">Catch traps before you sign.</h2>
              <p className="lx-lede">
                Pick a clause below to see how Brandio flags risky language right on the agreement and drafts a clean replacement.
              </p>

              <div className="lx-clause-list" role="tablist" aria-label="Inspect contract clauses">
                {CLAUSES.map((c, idx) => (
                  <button
                    key={c.id}
                    type="button"
                    role="tab"
                    aria-selected={clauseIdx === idx}
                    className={`lx-clause-btn ${clauseIdx === idx ? "active" : ""}`}
                    onClick={() => {
                      setClauseIdx(idx);
                      setCopiedFix(false);
                    }}
                  >
                    <span>{c.tag}</span>
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="lx-paper-wrap">
              <div className="lx-paper">
                <div className="lx-paper-head">
                  <span>CREATOR_SPONSORSHIP_MSA.PDF</span>
                  <span>PAGE 4 OF 7</span>
                </div>

                <div className="lx-skel" style={{ width: "68%" }} />
                <div className="lx-skel" style={{ width: "92%" }} />

                {CLAUSES.map((c, idx) => (
                  <p className="lx-legal" key={c.id}>
                    <mark
                      className={clauseIdx === idx ? "on" : ""}
                      onClick={() => {
                        setClauseIdx(idx);
                        setCopiedFix(false);
                      }}
                    >
                      {c.legal}
                    </mark>
                  </p>
                ))}

                <div className="lx-skel" style={{ width: "78%" }} />

                <div className="lx-note">
                  <small>{activeClause.tag} · PLAIN-ENGLISH FIX</small>
                  <p>{activeClause.issue}</p>
                  <div className="lx-fix">{activeClause.fix}</div>
                  <button type="button" onClick={copyFix}>
                    {copiedFix ? "Copied counter-clause" : "Copy counter-clause"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ACT 7 · BIG NUMBERS */}
        <section className="lx-numbers">
          <div className="bm-container lx-num-grid">
            <div className="lx-num lx-rise">
              <strong>3x</strong>
              <span>Faster from inbound brand email to signed deal.</span>
            </div>
            <div className="lx-num lx-rise">
              <strong>0</strong>
              <span>Missed Net 30 payouts or forgotten usage renewals.</span>
            </div>
            <div className="lx-num lx-rise">
              <strong>100%</strong>
              <span>Clarity on net margin, tax set-aside, and hourly ROI.</span>
            </div>
          </div>
        </section>

        {/* ACT 8 · FINAL CTA */}
        <section className="lx-final">
          <div className="lx-mesh" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </div>

          <div className="bm-container lx-final-inner lx-zoom">
            <span className="lx-pill">
              <b>READY</b>
              Start free today
            </span>
            <h2>Start your studio.</h2>
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", justifyContent: "center" }}>
              <Link to="/register" className="bm-btn bm-btn-ember">
                Create free account <span className="lx-arrow">-&gt;</span>
              </Link>
              <Link to="/features" className="bm-btn bm-btn-ghost">
                Explore features
              </Link>
            </div>
          </div>
        </section>
      </main>
      <MarketingFooter />
    </>
  );
}
