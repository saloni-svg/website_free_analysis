"use client";

import { useEffect, useRef, useState } from "react";
import { BASE } from "@/lib/base";

// The details form (shown in the popup): name, email, phone, budget and notes for one website.
// Used on this site's own page and inside the popup on digitalryze.com (/start, in an iframe).

// Phone rules per country: the number without the country code or a leading 0 (national number).
export const CODES = [
  { c: "IN", dial: "+91", flag: "🇮🇳", ok: /^[6-9]\d{9}$/, eg: "98765 43210" },
  { c: "GB", dial: "+44", flag: "🇬🇧", ok: /^[1-9]\d{8,9}$/, eg: "7400 123456" },
  { c: "US", dial: "+1", flag: "🇺🇸", ok: /^[2-9]\d{2}[2-9]\d{6}$/, eg: "201 555 0123" },
  { c: "CA", dial: "+1", flag: "🇨🇦", ok: /^[2-9]\d{2}[2-9]\d{6}$/, eg: "416 555 0123" },
  { c: "AU", dial: "+61", flag: "🇦🇺", ok: /^[2-478]\d{8}$/, eg: "412 345 678" },
  { c: "AE", dial: "+971", flag: "🇦🇪", ok: /^(5\d{8}|[2-9]\d{7})$/, eg: "50 123 4567" },
  { c: "SG", dial: "+65", flag: "🇸🇬", ok: /^[3689]\d{7}$/, eg: "8123 4567" },
  { c: "KW", dial: "+965", flag: "🇰🇼", ok: /^[124569]\d{7}$/, eg: "5012 3456" },
  { c: "SA", dial: "+966", flag: "🇸🇦", ok: /^(5\d{8}|1\d{7,8})$/, eg: "51 234 5678" },
  { c: "QA", dial: "+974", flag: "🇶🇦", ok: /^[3-7]\d{7}$/, eg: "3312 3456" },
  { c: "DE", dial: "+49", flag: "🇩🇪", ok: /^[1-9]\d{6,11}$/, eg: "1512 3456789" },
  { c: "FR", dial: "+33", flag: "🇫🇷", ok: /^[1-9]\d{8}$/, eg: "6 12 34 56 78" },
  { c: "IE", dial: "+353", flag: "🇮🇪", ok: /^[1-9]\d{6,8}$/, eg: "85 012 3456" },
  { c: "NZ", dial: "+64", flag: "🇳🇿", ok: /^[2-9]\d{7,9}$/, eg: "21 123 4567" },
];
// What was typed, as the national number: digits only, without the country code or a leading 0.
export const national = (typed: string, dial: string) => {
  let d = typed.replace(/\D/g, "");
  const cc = dial.replace("+", "");
  if (typed.trim().startsWith("+") || d.startsWith("00" + cc) || (d.length >= 11 && d.startsWith(cc))) d = d.replace(new RegExp(`^(00)?${cc}`), "");
  return d.replace(/^0+/, "");
};
const BUDGETS = ["Less than $1,000", "$1,000 – $5,000", "$5,000 – $10,000", "$10,000 – $25,000", "More than $25,000", "Not sure yet"];
export const cleanSite = (s: string) => s.trim().replace(/^https?:\/\//i, "").replace(/^www\./i, "").split(/[/?#]/)[0];
export const isSite = (s: string) => /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(cleanSite(s));

export default function DetailsForm({ domain: start, onDone }: { domain: string; onDone: (id: string) => void }) {
  const [f, setF] = useState({ domain: start, name: "", email: "", code: "IN", phone: "", budget: "", notes: "", website_url: "" });
  const [editSite, setEditSite] = useState(!isSite(start));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  useEffect(() => { if (!editSite) nameRef.current?.focus(); }, [editSite]);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!isSite(f.domain)) { setEditSite(true); return setError("Enter your website, like yourwebsite.com."); }
    if (!f.name.trim()) return setError("Enter your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) return setError("Enter a valid email address.");
    const country = CODES.find((x) => x.c === f.code)!;
    const num = national(f.phone, country.dial);
    if (!num) return setError("Enter your phone number.");
    if (!country.ok.test(num)) return setError(`Enter a valid ${country.dial} phone number, like ${country.eg}.`);
    if (!f.budget) return setError("Choose your monthly marketing budget.");
    setBusy(true);
    try {
      const res = await fetch(`${BASE}/api/start`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain: cleanSite(f.domain), name: f.name.trim(), email: f.email, phone: `${country.dial} ${num}`, budget: f.budget, notes: f.notes.trim(), consent: true, website_url: f.website_url }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || "Something went wrong. Try again.");
      onDone(body.id);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <form className="fw-details" onSubmit={submit} noValidate>
      <h2>Get your SEO + AI visibility report</h2>
      {editSite ? (
        <label className="fw-field">Your website<input value={f.domain} onChange={set("domain")} placeholder="yourwebsite.com" autoComplete="url" autoFocus /></label>
      ) : (
        <p className="fw-for">For <strong>{cleanSite(f.domain)}</strong> <button type="button" className="fw-link" onClick={() => setEditSite(true)}>Change</button></p>
      )}
      <div className="fw-grid">
        <label className="fw-field fw-full">Name<input ref={nameRef} value={f.name} onChange={set("name")} autoComplete="name" /></label>
        <label className="fw-field">Email<input type="email" value={f.email} onChange={set("email")} autoComplete="email" /></label>
        <div className="fw-field">
          <label htmlFor="fw-phone">Phone</label>
          <div className="fw-phone">
            <select aria-label="Country code" value={f.code} onChange={set("code")}>
              {CODES.map((x) => <option key={x.c} value={x.c}>{x.flag} {x.dial}</option>)}
            </select>
            <input id="fw-phone" type="tel" inputMode="tel" maxLength={20} value={f.phone} placeholder={CODES.find((x) => x.c === f.code)?.eg}
              onChange={(e) => setF({ ...f, phone: e.target.value.replace(/[^\d\s()+-]/g, "") })} autoComplete="tel-national" />
          </div>
        </div>
        <label className="fw-field fw-full">Monthly marketing budget
          <select value={f.budget} onChange={set("budget")}>
            <option value="">Choose…</option>
            {BUDGETS.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </label>
        <label className="fw-field fw-full"><span>Notes <span className="fw-optional">(optional)</span></span>
          <textarea value={f.notes} onChange={set("notes")} rows={3} maxLength={1000} placeholder="Anything we should know: your goals, the services you need, your competitors…" />
        </label>
      </div>
      {/* Hidden from people; bots fill it in and are turned away. */}
      <input className="fw-hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website_url} onChange={set("website_url")} />
      <p className="fw-legal">By clicking the button below, you agree that DigitalRyze may email you this report and contact you by phone, text or email about it. Privacy policy.</p>
      {error && <p className="fw-error" role="alert">{error}</p>}
      <button type="submit" className="fw-send" disabled={busy}>{busy ? "Starting…" : "Send the report to my email"}</button>
    </form>
  );
}
