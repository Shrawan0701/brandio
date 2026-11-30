import countries from "world-countries";

export function formatMoney(amount: number | string | null | undefined, currency = "INR"): string {
  const num = Number(amount);
  if (!Number.isFinite(num)) return currency === "USD" ? "$0" : "₹0";
  const sym = currency === "USD" || currency === "$" ? "$" : "₹";
  const locale = sym === "$" ? "en-US" : "en-IN";
  return `${sym}${Math.round(num).toLocaleString(locale)}`;
}

export function formatMoneyExact(amount: number | string | null | undefined, currency = "INR"): string {
  const num = Number(amount);
  if (!Number.isFinite(num)) return currency === "USD" ? "$0.00" : "₹0.00";
  const sym = currency === "USD" || currency === "$" ? "$" : "₹";
  const locale = sym === "$" ? "en-US" : "en-IN";
  return `${sym}${num.toLocaleString(locale, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

export function formatDate(value?: string | null): string {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function toIsoDateInput(value?: string | null): string {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10);
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

export function dealTotalRevenue(deal: any): number {
  const type = deal?.deal_type || "paid";
  if (type === "gifted" || type === "barter") return 0;
  if (type === "affiliate" || type === "commission") return Number(deal?.commission_earned) || 0;
  if (type === "hybrid") return (Number(deal?.fixed_amount ?? deal?.amount) || 0) + (Number(deal?.commission_earned) || 0);
  return Number(deal?.amount) || 0;
}

export function statusLabel(status?: string | null): string {
  if (!status) return "Unknown";
  return String(status)
    .replaceAll("_", " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export const COUNTRY_LIST = countries
  .map((c) => ({
    code: c.cca2,
    name: c.name.common
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

export function getCountryName(code?: string): string {
  if (!code) return "Select country";
  const found = COUNTRY_LIST.find((c) => c.code === code.toUpperCase());
  return found ? `${found.name} (${found.code})` : code;
}
