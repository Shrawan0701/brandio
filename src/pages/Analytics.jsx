import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import RevenueChart from "../components/RevenueChart";
import { WorkspaceHeader, WorkspaceStats } from "../components/WorkspaceUI";
import { useToast } from "../components/ToastProvider";
import {
  exportAnalyticsCSV,
  exportAnalyticsPDF,
  fetchAnalytics,
  fetchIntelligence
} from "../lib/api";
import { formatMoney } from "../utils/deals";
import { barPct, maxOf } from "../utils/intelligence";

export default function Analytics() {
  const { showToast } = useToast();
  const [data, setData] = useState(null);
  const [intel, setIntel] = useState(null);
  const [selectedCurrency, setSelectedCurrency] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [downloadingCsv, setDownloadingCsv] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    Promise.all([
      fetchAnalytics(selectedCurrency),
      fetchIntelligence(selectedCurrency).catch(() => null)
    ])
      .then(([analyticsRes, intelRes]) => {
        if (!alive) return;
        setData(analyticsRes.data);
        setIntel(intelRes);
      })
      .catch(() => {
        if (alive) showToast("Could not load analytics", "error");
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [selectedCurrency, showToast]);

  const handleDownloadPdf = async () => {
    setDownloadingPdf(true);
    try {
      await exportAnalyticsPDF(data?.currency || selectedCurrency);
      showToast("PDF report downloaded", "success");
    } catch {
      showToast("Could not generate PDF report", "error");
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleDownloadCsv = async () => {
    setDownloadingCsv(true);
    try {
      await exportAnalyticsCSV();
      showToast("CSV exported", "success");
    } catch {
      showToast("Could not export CSV", "error");
    } finally {
      setDownloadingCsv(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="bi-page workspace-page">
        <Helmet>
          <title>Analytics - Brandio</title>
        </Helmet>
        <div className="bi-shell">
          <p className="bi-muted">Loading analytics...</p>
        </div>
      </div>
    );
  }

  const currency = data.currency || "INR";
  const counts = data.counts || {};
  const totalDeals = Number(counts.total_deals) || 0;
  const completedDeals = Number(counts.completed) || 0;
  const completionPct = totalDeals > 0 ? Math.round((completedDeals / totalDeals) * 100) : 0;

  const revenueTrend = intel?.revenueTrend || [];
  const platformRevenue = intel?.platformRevenue || [];
  const brandRevenue = intel?.brandRevenue || [];
  const platMax = maxOf(platformRevenue, (r) => r.revenue);
  const brandMax = maxOf(brandRevenue, (r) => r.revenue);

  const statCards = [
    {
      label: "Total earned",
      value: formatMoney(data.totalEarned, currency),
      note: `${completedDeals} completed deal${completedDeals === 1 ? "" : "s"}`,
      icon: "money",
      tone: "green"
    },
    {
      label: "Pending pipeline",
      value: formatMoney(data.pendingAmount, currency),
      note: `${counts.pending || 0} pending deal${counts.pending === 1 ? "" : "s"}`,
      icon: "clock",
      tone: "amber"
    },
    {
      label: "This month",
      value: formatMoney(data.thisMonth, currency),
      note: "Completed revenue this month",
      icon: "chart",
      tone: "blue"
    },
    {
      label: "Completion rate",
      value: `${completionPct}%`,
      note: `${completedDeals} of ${totalDeals} total deals`,
      icon: "check",
      tone: "purple"
    }
  ];

  return (
    <div className="bi-page workspace-page">
      <Helmet>
        <title>Analytics - Brandio</title>
        <meta
          name="description"
          content="Revenue analytics, platform breakdown, top brands, and PDF or CSV exports for your Brandio deals."
        />
      </Helmet>

      <div className="bi-shell">
        <WorkspaceHeader
          eyebrow="Main / Analytics"
          title="Analytics"
          description="Revenue performance, platform mix, partner breakdown, and exportable reports."
          actions={
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
              <button
                type="button"
                className="ov-button ov-button-secondary"
                onClick={handleDownloadCsv}
                disabled={downloadingCsv}
              >
                {downloadingCsv ? "Exporting CSV..." : "Export CSV"}
              </button>
              <button
                type="button"
                className="ov-button ov-button-primary"
                onClick={handleDownloadPdf}
                disabled={downloadingPdf}
              >
                {downloadingPdf ? "Generating PDF..." : "Download PDF Report"}
              </button>
            </div>
          }
        />

        {data.availableCurrencies?.length > 1 && (
          <label style={{ display: "inline-block", marginBottom: "16px" }}>
            Currency{" "}
            <select
              aria-label="Analytics currency"
              value={currency}
              onChange={(event) => setSelectedCurrency(event.target.value)}
            >
              {data.availableCurrencies.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
          </label>
        )}

        <WorkspaceStats items={statCards} />

        {totalDeals === 0 ? (
          <div className="bi-empty">
            <h2>No deals recorded yet</h2>
            <p>Add your first brand deal to see revenue trends, platform mix, and exportable PDF reports.</p>
            <a className="bi-cta" href="/deals">
              Go to deals
            </a>
          </div>
        ) : (
          <>
            <section className="bi-panel">
              <h2>6-month revenue trend</h2>
              <RevenueChart data={revenueTrend} currency={currency} />
            </section>

            <div className="bi-grid2">
              <section className="bi-panel">
                <h2>Platform breakdown</h2>
                {platformRevenue.map((p) => (
                  <div key={p.platform} className="bi-split-row">
                    <div className="bi-split-top">
                      <span>{p.platform}</span>
                      <span>
                        {formatMoney(p.revenue, currency)} · {p.deals} deal{p.deals === 1 ? "" : "s"}
                      </span>
                    </div>
                    <div className="bi-split-track">
                      <div
                        className="bi-split-fill"
                        style={{ width: `${barPct(p.revenue, platMax)}%` }}
                      />
                    </div>
                  </div>
                ))}
                {!platformRevenue.length && (
                  <p className="bi-muted">Complete a deal to see platform earnings.</p>
                )}
              </section>

              <section className="bi-panel">
                <h2>Top brand partners</h2>
                {brandRevenue.map((b) => (
                  <div key={b.brand} className="bi-split-row">
                    <div className="bi-split-top">
                      <span>{b.brand}</span>
                      <span>
                        {formatMoney(b.revenue, currency)} · {b.deals} deal{b.deals === 1 ? "" : "s"}
                      </span>
                    </div>
                    <div className="bi-split-track">
                      <div
                        className="bi-split-fill violet"
                        style={{ width: `${barPct(b.revenue, brandMax)}%` }}
                      />
                    </div>
                  </div>
                ))}
                {!brandRevenue.length && (
                  <p className="bi-muted">Complete a deal to rank brand partners.</p>
                )}
              </section>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
