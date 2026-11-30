import { useEffect, useId, useRef, useState } from "react";
import countries from "world-countries";

const countryList = countries
  .map((c) => ({
    label: c.name.common,
    code: c.cca2
  }))
  .sort((a, b) => a.label.localeCompare(b.label));

export default function CountrySelect({ value = "IN", onChange, id }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef(null);
  const fallbackId = useId();
  const triggerId = id || fallbackId;

  const selected = countryList.find((c) => c.code === value);
  const q = search.trim().toLowerCase();
  const filtered = q
    ? countryList.filter(
        (c) => c.label.toLowerCase().includes(q) || c.code.toLowerCase().includes(q)
      )
    : countryList;

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onPointerDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <div className="ba-country" ref={containerRef}>
      <button
        id={triggerId}
        type="button"
        className="ba-country-trigger"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((v) => !v)}
      >
        <span>{selected ? `${selected.label} (${selected.code})` : "Select country"}</span>
        <span aria-hidden="true">{open ? "^" : "v"}</span>
      </button>

      {open && (
        <div className="ba-country-dropdown" role="listbox" aria-label="Countries">
          <input
            type="text"
            placeholder="Search country or code (e.g. India, US)"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="ba-input"
            style={{ height: "40px" }}
            autoFocus
          />

          <div className="ba-country-list">
            {filtered.length === 0 ? (
              <div style={{ padding: "12px", fontSize: "13px", color: "var(--yc-muted)" }}>
                No matching countries
              </div>
            ) : (
              filtered.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  role="option"
                  aria-selected={c.code === value}
                  className={`ba-country-opt ${c.code === value ? "active" : ""}`}
                  onClick={() => {
                    onChange(c.code);
                    setOpen(false);
                    setSearch("");
                  }}
                >
                  <span>{c.label}</span>
                  <span style={{ fontFamily: "var(--yc-mono)", fontSize: "12px", opacity: 0.7 }}>
                    {c.code}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
