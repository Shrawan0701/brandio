import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { WorkspaceHeader } from "../components/WorkspaceUI";
import { fetchPaymentHistory } from "../lib/api";
import "../styles/billing.css";

const PLAN_LABELS = {
  monthly: "Pro Monthly",
  quarterly: "Pro Quarterly",
  yearly: "Pro Yearly"
};

function formatAmount(amount, currency) {
  const code = String(currency || "USD").toUpperCase();
  const num = Number(amount || 0);
  if (code === "INR") {
    return `₹${num.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
  }
  return `$${num.toLocaleString("en-US", { minimumFractionDigits: num % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 })}`;
}

function formatStatus(status) {
  const s = String(status || "").toLowerCase();
  if (s === "success" || s === "succeeded" || s === "paid") {
    return { label: "Paid", bg: "#ecfdf5", color: "#047857", border: "#a7f3d0" };
  }
  if (s === "failed" || s === "cancelled") {
    return { label: "Failed", bg: "#fef2f2", color: "#b91c1c", border: "#fecaca" };
  }
  return { label: status || "Pending", bg: "#fffbeb", color: "#b45309", border: "#fde68a" };
}

export default function PaymentHistory() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState("");

  useEffect(() => {
    let active = true;
    fetchPaymentHistory()
      .then((data) => {
        if (!active) return;
        setPayments(Array.isArray(data?.payments) ? data.payments : []);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.response?.data?.message || "Could not load payment history.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const copyPaymentId = async (pid) => {
    try {
      if (navigator?.clipboard) {
        await navigator.clipboard.writeText(pid);
        setCopiedId(pid);
        setTimeout(() => setCopiedId(""), 1800);
      }
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="billing-page workspace-page">
      <Helmet>
        <title>Payment History - Brandio</title>
      </Helmet>

      <WorkspaceHeader
        eyebrow="Account / Billing"
        title="Payment history"
        description="Your previous plan payments, statuses, and reference IDs for support."
        actions={
          <Link
            to="/billing"
            style={{
              display: "inline-flex",
              alignItems: "center",
              padding: "9px 16px",
              borderRadius: "10px",
              border: "1px solid #e5e7eb",
              background: "#ffffff",
              color: "#111827",
              fontSize: "13px",
              fontWeight: 600,
              textDecoration: "none"
            }}
          >
            Back to Billing
          </Link>
        }
      />

      {loading && (
        <section className="billing-note">
          <p style={{ margin: 0 }}>Loading payment history...</p>
        </section>
      )}

      {!loading && error && (
        <section className="billing-note">
          <p style={{ margin: 0, color: "#b91c1c" }}>{error}</p>
        </section>
      )}

      {!loading && !error && payments.length === 0 && (
        <section className="billing-note">
          <h2 style={{ marginBottom: "6px" }}>No payments recorded yet</h2>
          <p style={{ margin: 0 }}>
            Once you upgrade or renew your Brandio Pro plan, every receipt and payment ID will appear here.
          </p>
        </section>
      )}

      {!loading && !error && payments.length > 0 && (
        <section style={{ display: "grid", gap: "12px" }}>
          {payments.map((item) => {
            const st = formatStatus(item.status);
            const planLabel = PLAN_LABELS[String(item.plan || "").toLowerCase()] || `Pro ${item.plan || ""}`.trim();
            const dateStr = item.created_at
              ? new Date(item.created_at).toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "short",
                  day: "numeric"
                })
              : "Recorded";
            const pid = item.payment_id || item.id;
            const helpSubject = encodeURIComponent(`Brandio Billing Help - Payment ID ${pid}`);

            return (
              <article
                key={item.id}
                style={{
                  background: "#ffffff",
                  border: "1px solid #e5e7eb",
                  borderRadius: "14px",
                  padding: "18px 20px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "16px",
                  flexWrap: "wrap"
                }}
              >
                <div style={{ display: "grid", gap: "4px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                    <strong style={{ fontSize: "16px", color: "#111827" }}>{planLabel}</strong>
                    <span
                      style={{
                        fontSize: "11px",
                        fontWeight: 700,
                        padding: "3px 9px",
                        borderRadius: "999px",
                        background: st.bg,
                        color: st.color,
                        border: `1px solid ${st.border}`
                      }}
                    >
                      {st.label}
                    </span>
                  </div>
                  <span style={{ fontSize: "13px", color: "#6b7280" }}>
                    {dateStr} · {formatAmount(item.amount, item.currency)}
                  </span>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", marginTop: "4px" }}>
                    <span style={{ fontSize: "12px", color: "#6b7280" }}>Payment ID:</span>
                    <code
                      style={{
                        fontSize: "12px",
                        background: "#f3f4f6",
                        padding: "2px 7px",
                        borderRadius: "6px",
                        color: "#111827",
                        wordBreak: "break-all"
                      }}
                    >
                      {pid}
                    </code>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={() => copyPaymentId(pid)}
                    style={{
                      padding: "8px 13px",
                      borderRadius: "9px",
                      border: "1px solid #e5e7eb",
                      background: "#ffffff",
                      color: "#111827",
                      fontSize: "12px",
                      fontWeight: 600,
                      cursor: "pointer"
                    }}
                  >
                    {copiedId === pid ? "Copied ID" : "Copy ID"}
                  </button>
                  <a
                    href={`mailto:support@brandio.space?subject=${helpSubject}`}
                    style={{
                      padding: "8px 13px",
                      borderRadius: "9px",
                      border: "1px solid #e5e7eb",
                      background: "#f9fafb",
                      color: "#374151",
                      fontSize: "12px",
                      fontWeight: 600,
                      textDecoration: "none"
                    }}
                  >
                    Contact support
                  </a>
                </div>
              </article>
            );
          })}
        </section>
      )}

      <p className="billing-support">
        Need help with a charge? Share your Payment ID at{" "}
        <a href="mailto:support@brandio.space">support@brandio.space</a> (Mon - Sat UTC).
      </p>
    </div>
  );
}
