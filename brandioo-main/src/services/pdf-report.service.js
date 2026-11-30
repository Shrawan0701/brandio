import PDFDocument from "pdfkit";
import pool from "../config/db.js";
import { getAnalytics, getDealsForCSV } from "./analytics.service.js";
import { getIntelligence } from "./intelligence.service.js";
import { getRoiOverview } from "./roi.service.js";

const INK = "#111827";
const SLATE = "#475569";
const MUTED = "#64748B";
const BORDER = "#E2E8F0";
const SURFACE_SOFT = "#F8FAFC";
const TABLE_HEADER = "#F1F5F9";
const ACCENT = "#0F766E";
const AMBER = "#B45309";
const DANGER = "#B91C1C";

const formatPdfMoney = (amount, currency = "INR") => {
  const cur = String(currency || "INR").toUpperCase();
  const num = Number(amount) || 0;
  const formatted = num.toLocaleString(cur === "USD" ? "en-US" : "en-IN", {
    maximumFractionDigits: 2
  });
  return cur === "USD" ? `$${formatted}` : `INR ${formatted}`;
};

const formatDateShort = (val) => {
  if (!val) return "-";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val).slice(0, 10);
  return d.toISOString().slice(0, 10);
};

const dealValue = (deal) => {
  const type = String(deal.deal_type || "paid").toLowerCase();
  if (type === "gifted" || type === "barter") return Number(deal.product_value) || 0;
  if (type === "affiliate" || type === "commission") return Number(deal.commission_earned) || 0;
  if (type === "hybrid") {
    return (Number(deal.fixed_amount ?? deal.amount) || 0) + (Number(deal.commission_earned) || 0);
  }
  return Number(deal.amount) || 0;
};

export const generateAnalyticsReportPDF = async (userId, requestedCurrency) => {
  const [userRes, analytics, intel, roi, deals] = await Promise.all([
    pool.query(`SELECT username, email, public_slug, plan FROM users WHERE id=$1`, [userId]),
    getAnalytics(userId, requestedCurrency),
    getIntelligence(userId, requestedCurrency),
    getRoiOverview(userId, requestedCurrency),
    getDealsForCSV(userId)
  ]);

  const user = userRes.rows[0] || { username: "Creator", email: "" };
  const currency = analytics.currency || intel.currency || "INR";

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margins: { top: 42, bottom: 24, left: 42, right: 42 },
      bufferPages: true
    });
    const chunks = [];

    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const left = doc.page.margins.left;
    const pageWidth = doc.page.width - left - doc.page.margins.right;
    const maxContentY = doc.page.height - 54;

    const ensureSpace = (needed) => {
      if (doc.y + needed > maxContentY) {
        doc.addPage();
        doc.y = 42;
      }
    };

    const drawSectionHeading = (eyebrow, title) => {
      ensureSpace(44);
      doc.font("Helvetica-Bold").fontSize(7.5).fillColor(ACCENT).text(eyebrow.toUpperCase(), left, doc.y, {
        lineBreak: false
      });
      doc.y += 11;
      doc.font("Helvetica-Bold").fontSize(12.5).fillColor(INK).text(title, left, doc.y, {
        lineBreak: false
      });
      doc.y += 17;
      doc.moveTo(left, doc.y).lineTo(left + pageWidth, doc.y).strokeColor(BORDER).lineWidth(1).stroke();
      doc.y += 9;
    };

    // 1. Clean Light Executive Header
    doc.font("Helvetica-Bold").fontSize(8.5).fillColor(ACCENT).text("BRANDIO", left, 40, {
      lineBreak: false
    });
    doc.font("Helvetica-Bold").fontSize(19).fillColor(INK).text(
      "Creator Business & Analytics Report",
      left,
      54,
      { lineBreak: false }
    );
    const generatedAt = `${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC`;
    doc.font("Helvetica").fontSize(9).fillColor(MUTED).text(
      `Prepared for ${user.username || "Creator"}${user.email ? ` (${user.email})` : ""}   |   Currency: ${currency}   |   Generated: ${generatedAt}`,
      left,
      79,
      { width: pageWidth, lineBreak: false }
    );
    doc.moveTo(left, 98).lineTo(left + pageWidth, 98).strokeColor(ACCENT).lineWidth(1.5).stroke();

    doc.y = 112;

    // 2. Executive KPI Grid (4 columns)
    const kpis = [
      { label: "TOTAL EARNED", value: formatPdfMoney(analytics.totalEarned, currency), color: ACCENT },
      { label: "PENDING PIPELINE", value: formatPdfMoney(analytics.pendingAmount, currency), color: AMBER },
      { label: "THIS MONTH", value: formatPdfMoney(analytics.thisMonth, currency), color: INK },
      { label: "DEALS COMPLETED", value: `${analytics.counts?.completed || 0} / ${analytics.counts?.total_deals || 0}`, color: ACCENT }
    ];

    const colGap = 10;
    const cardW = (pageWidth - colGap * 3) / 4;
    const cardY = doc.y;

    kpis.forEach((k, idx) => {
      const x = left + idx * (cardW + colGap);
      doc.roundedRect(x, cardY, cardW, 54, 5).fillColor(SURFACE_SOFT).fill();
      doc.roundedRect(x, cardY, cardW, 54, 5).strokeColor(BORDER).lineWidth(0.8).stroke();
      doc.font("Helvetica-Bold").fontSize(7).fillColor(MUTED).text(k.label, x + 10, cardY + 10, {
        width: cardW - 20,
        lineBreak: false
      });
      doc.font("Helvetica-Bold").fontSize(12.5).fillColor(k.color).text(k.value, x + 10, cardY + 26, {
        width: cardW - 20,
        lineBreak: false
      });
    });

    doc.y = cardY + 62;

    // 2B. Secondary Efficiency & ROI Strip
    const roiTotals = roi?.totals || {};
    const avgDeal = intel?.totals?.avgDealValue || 0;
    const roiCards = [
      { label: "AVG DEAL VALUE", value: formatPdfMoney(avgDeal, currency) },
      { label: "NET PROFIT", value: formatPdfMoney(roiTotals.net || 0, currency) },
      {
        label: "EFFECTIVE HOURLY",
        value: roiTotals.avgHourly != null ? `${formatPdfMoney(roiTotals.avgHourly, currency)}/hr` : "Not enough data"
      },
      {
        label: "HOURS & EXPENSES",
        value: `${roiTotals.hours || 0}h / ${formatPdfMoney(roiTotals.expenses || 0, currency)}`
      }
    ];
    const stripY = doc.y;
    roiCards.forEach((k, idx) => {
      const x = left + idx * (cardW + colGap);
      doc.roundedRect(x, stripY, cardW, 46, 5).fillColor("#FFFFFF").fill();
      doc.roundedRect(x, stripY, cardW, 46, 5).strokeColor(BORDER).lineWidth(0.8).stroke();
      doc.font("Helvetica-Bold").fontSize(7).fillColor(MUTED).text(k.label, x + 10, stripY + 9, {
        width: cardW - 20,
        lineBreak: false
      });
      doc.font("Helvetica-Bold").fontSize(10).fillColor(INK).text(k.value, x + 10, stripY + 23, {
        width: cardW - 20,
        lineBreak: false
      });
    });

    doc.y = stripY + 62;

    // 3. 6-Month Revenue Trend
    drawSectionHeading("Momentum", "6-Month Completed Revenue Breakdown");
    const trend = intel?.revenueTrend || [];
    if (!trend.length) {
      doc.font("Helvetica").fontSize(9.5).fillColor(MUTED).text("No monthly revenue activity recorded yet.", left, doc.y, {
        lineBreak: false
      });
      doc.y += 18;
    } else {
      const maxRev = Math.max(...trend.map((t) => Number(t.revenue) || 0), 1);
      trend.forEach((m) => {
        ensureSpace(22);
        const rowY = doc.y;
        const val = Number(m.revenue) || 0;
        const barMaxW = pageWidth - 220;
        const barW = Math.max(3, Math.round((val / maxRev) * barMaxW));

        doc.font("Helvetica-Bold").fontSize(9).fillColor(INK).text(m.label || "-", left, rowY + 2, {
          width: 58,
          lineBreak: false
        });
        doc.font("Helvetica").fontSize(8.5).fillColor(MUTED).text(`${m.deals || 0} deal(s)`, left + 60, rowY + 2.5, {
          width: 58,
          lineBreak: false
        });
        doc.roundedRect(left + 122, rowY + 3, barMaxW, 9, 4).fillColor(TABLE_HEADER).fill();
        doc.roundedRect(left + 122, rowY + 3, barW, 9, 4).fillColor(ACCENT).fill();
        doc.font("Helvetica-Bold").fontSize(9).fillColor(INK).text(
          formatPdfMoney(val, currency),
          left + 122 + barMaxW + 8,
          rowY + 2,
          { width: 90, align: "right", lineBreak: false }
        );
        doc.y = rowY + 19;
      });
      doc.y += 10;
    }

    // 4. Platform Breakdown
    const plats = intel?.platformRevenue || [];
    if (plats.length) {
      drawSectionHeading("Channels", "Revenue by Platform");
      const totalPlat = plats.reduce((s, p) => s + (Number(p.revenue) || 0), 0) || 1;
      plats.forEach((p, idx) => {
        ensureSpace(22);
        const y = doc.y;
        if (idx % 2 === 0) {
          doc.rect(left, y - 2, pageWidth, 18).fillColor(SURFACE_SOFT).fill();
        }
        const pct = Math.round(((Number(p.revenue) || 0) / totalPlat) * 100);
        doc.font("Helvetica-Bold").fontSize(9).fillColor(INK).text(p.platform || "Unknown", left + 8, y + 2, {
          width: 170,
          lineBreak: false
        });
        doc.font("Helvetica").fontSize(8.5).fillColor(SLATE).text(
          `${p.deals || 0} completed deal${p.deals === 1 ? "" : "s"}`,
          left + 185,
          y + 2,
          { width: 120, lineBreak: false }
        );
        doc.font("Helvetica-Bold").fontSize(8.5).fillColor(ACCENT).text(`${pct}% share`, left + 315, y + 2, {
          width: 80,
          lineBreak: false
        });
        doc.font("Helvetica-Bold").fontSize(9).fillColor(INK).text(
          formatPdfMoney(p.revenue, currency),
          left + 400,
          y + 2,
          { width: pageWidth - 408, align: "right", lineBreak: false }
        );
        doc.y = y + 19;
      });
      doc.y += 10;
    }

    // 5. Top Brand Partners
    const brands = intel?.brandRevenue || [];
    if (brands.length) {
      drawSectionHeading("Partners", "Top Brand Partners");
      const totalBrands = brands.reduce((s, b) => s + (Number(b.revenue) || 0), 0) || 1;
      brands.slice(0, 8).forEach((b, idx) => {
        ensureSpace(22);
        const y = doc.y;
        if (idx % 2 === 0) {
          doc.rect(left, y - 2, pageWidth, 18).fillColor(SURFACE_SOFT).fill();
        }
        const pct = Math.round(((Number(b.revenue) || 0) / totalBrands) * 100);
        doc.font("Helvetica-Bold").fontSize(9).fillColor(INK).text(b.brand || "Brand", left + 8, y + 2, {
          width: 190,
          lineBreak: false
        });
        doc.font("Helvetica").fontSize(8.5).fillColor(SLATE).text(
          `${b.deals || 0} deal${b.deals === 1 ? "" : "s"}`,
          left + 205,
          y + 2,
          { width: 90, lineBreak: false }
        );
        doc.font("Helvetica-Bold").fontSize(8.5).fillColor(ACCENT).text(`${pct}% share`, left + 315, y + 2, {
          width: 80,
          lineBreak: false
        });
        doc.font("Helvetica-Bold").fontSize(9).fillColor(INK).text(
          formatPdfMoney(b.revenue, currency),
          left + 400,
          y + 2,
          { width: pageWidth - 408, align: "right", lineBreak: false }
        );
        doc.y = y + 19;
      });
      doc.y += 12;
    }

    // 6. Itemized Deals Ledger
    drawSectionHeading("Ledger", `Itemized Deals Breakdown (${deals.length} total)`);
    const drawLedgerHeader = () => {
      const y = doc.y;
      doc.rect(left, y, pageWidth, 20).fillColor(TABLE_HEADER).fill();
      doc.moveTo(left, y).lineTo(left + pageWidth, y).strokeColor(BORDER).lineWidth(0.8).stroke();
      doc.moveTo(left, y + 20).lineTo(left + pageWidth, y + 20).strokeColor(BORDER).lineWidth(0.8).stroke();
      doc.font("Helvetica-Bold").fontSize(7.5).fillColor(SLATE);
      doc.text("BRAND", left + 8, y + 6, { width: 135, lineBreak: false });
      doc.text("PLATFORM", left + 148, y + 6, { width: 78, lineBreak: false });
      doc.text("TYPE", left + 230, y + 6, { width: 58, lineBreak: false });
      doc.text("STATUS", left + 292, y + 6, { width: 65, lineBreak: false });
      doc.text("DUE DATE", left + 360, y + 6, { width: 68, lineBreak: false });
      doc.text("AMOUNT", left + 430, y + 6, { width: pageWidth - 438, align: "right", lineBreak: false });
      doc.y = y + 21;
    };

    if (!deals.length) {
      doc.font("Helvetica").fontSize(9.5).fillColor(MUTED).text("No deals recorded yet.", left, doc.y, {
        lineBreak: false
      });
      doc.y += 16;
    } else {
      ensureSpace(44);
      drawLedgerHeader();
      deals.forEach((deal, idx) => {
        if (doc.y + 19 > maxContentY) {
          doc.addPage();
          doc.y = 42;
          drawLedgerHeader();
        }
        const y = doc.y;
        if (idx % 2 === 1) {
          doc.rect(left, y, pageWidth, 18).fillColor(SURFACE_SOFT).fill();
        }
        const st = String(deal.status || "pending").toLowerCase();
        const stColor = st === "completed" ? ACCENT : st === "overdue" ? DANGER : SLATE;
        doc.font("Helvetica-Bold").fontSize(8.5).fillColor(INK).text(
          String(deal.brand_name || "-").slice(0, 26),
          left + 8,
          y + 5,
          { width: 135, lineBreak: false }
        );
        doc.font("Helvetica").fontSize(8.5).fillColor(SLATE).text(
          String(deal.platform || "-").slice(0, 14),
          left + 148,
          y + 5,
          { width: 78, lineBreak: false }
        );
        doc.font("Helvetica").fontSize(8.5).fillColor(SLATE).text(
          String(deal.deal_type || "paid"),
          left + 230,
          y + 5,
          { width: 58, lineBreak: false }
        );
        doc.font("Helvetica-Bold").fontSize(7.5).fillColor(stColor).text(
          st.toUpperCase(),
          left + 292,
          y + 5,
          { width: 65, lineBreak: false }
        );
        doc.font("Helvetica").fontSize(8.5).fillColor(SLATE).text(
          formatDateShort(deal.payment_due_date || deal.created_at),
          left + 360,
          y + 5,
          { width: 68, lineBreak: false }
        );
        doc.font("Helvetica-Bold").fontSize(8.5).fillColor(INK).text(
          formatPdfMoney(dealValue(deal), deal.currency || currency),
          left + 430,
          y + 5,
          { width: pageWidth - 438, align: "right", lineBreak: false }
        );
        doc.moveTo(left, y + 18).lineTo(left + pageWidth, y + 18).strokeColor(BORDER).lineWidth(0.4).stroke();
        doc.y = y + 18;
      });
    }

    // 7. Page Footers (zero bottom margin in footer pass prevents PDFKit auto-paging)
    const range = doc.bufferedPageRange();
    for (let i = range.start; i < range.start + range.count; i += 1) {
      doc.switchToPage(i);
      const prevBottom = doc.page.margins.bottom;
      doc.page.margins.bottom = 0;
      const footerY = doc.page.height - 30;
      doc.moveTo(left, footerY - 7).lineTo(left + pageWidth, footerY - 7).strokeColor(BORDER).lineWidth(0.7).stroke();
      doc.font("Helvetica").fontSize(8).fillColor(MUTED).text(
        "Generated by Brandio  |  Confidential Creator Business Report",
        left,
        footerY,
        { lineBreak: false }
      );
      doc.font("Helvetica").fontSize(8).fillColor(MUTED).text(
        `Page ${i + 1} of ${range.count}`,
        left,
        footerY,
        { width: pageWidth, align: "right", lineBreak: false }
      );
      doc.page.margins.bottom = prevBottom;
    }

    doc.end();
  });
};
