"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

// Step 1: only the website. Step 2: who to send the report to.
const CODES = [
  { c: "IN", dial: "+91", flag: "🇮🇳" }, { c: "GB", dial: "+44", flag: "🇬🇧" }, { c: "US", dial: "+1", flag: "🇺🇸" },
  { c: "CA", dial: "+1", flag: "🇨🇦" }, { c: "AU", dial: "+61", flag: "🇦🇺" }, { c: "AE", dial: "+971", flag: "🇦🇪" },
  { c: "SG", dial: "+65", flag: "🇸🇬" }, { c: "KW", dial: "+965", flag: "🇰🇼" }, { c: "SA", dial: "+966", flag: "🇸🇦" },
  { c: "QA", dial: "+974", flag: "🇶🇦" }, { c: "DE", dial: "+49", flag: "🇩🇪" }, { c: "FR", dial: "+33", flag: "🇫🇷" },
  { c: "IE", dial: "+353", flag: "🇮🇪" }, { c: "NZ", dial: "+64", flag: "🇳🇿" },
];
const BUDGETS = ["Less than $1,000", "$1,000 – $5,000", "$5,000 – $10,000", "$10,000 – $25,000", "More than $25,000", "Not sure yet"];
const isSite = (s: string) => /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(s.trim().replace(/^https?:\/\//i, "").replace(/^www\./i, "").split(/[/?#]/)[0]);

export default function AnalysisForm() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [f, setF] = useState({ domain: "", first: "", last: "", email: "", code: "IN", phone: "", budget: "", website_url: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const firstRef = useRef<HTMLInputElement>(null);
  useEffect(() => { if (step === 2) firstRef.current?.focus(); }, [step]);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  function next(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!isSite(f.domain)) return setError("Enter your website, like yourwebsite.com.");
    setStep(2);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!f.first.trim()) return setError("Enter your first name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) return setError("Enter a valid email address.");
    if (f.phone.replace(/\D/g, "").length < 6) return setError("Enter your phone number.");
    if (!f.budget) return setError("Choose your monthly marketing budget.");
    setBusy(true);
    try {
      const dial = CODES.find((x) => x.c === f.code)?.dial ?? "";
      const res = await fetch("/api/start", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain: f.domain, name: `${f.first.trim()} ${f.last.trim()}`.trim(), email: f.email, phone: `${dial} ${f.phone.trim()}`, budget: f.budget, consent: true, website_url: f.website_url }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || "Something went wrong. Try again.");
      router.push(`/report/${body.id}`);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  if (step === 1) return (
    <form className="fw-start" onSubmit={next} noValidate>
      <label className="fw-sr" htmlFor="fw-site">Your website</label>
      <input id="fw-site" value={f.domain} onChange={set("domain")} placeholder="https://www.yourwebsite.com" autoComplete="url" autoFocus />
      <button type="submit" className="fw-go">Start my analysis</button>
      {error && <p className="fw-error" role="alert">{error}</p>}
    </form>
  );

  return (
    <form className="fw-details" onSubmit={submit} noValidate>
      <h2>Get your SEO + AI visibility report</h2>
      <p className="fw-for">For <strong>{f.domain.trim().replace(/^https?:\/\//i, "").replace(/\/$/, "")}</strong> <button type="button" className="fw-link" onClick={() => { setStep(1); setError(""); }}>Change</button></p>
      <div className="fw-grid">
        <label className="fw-field">First name<input ref={firstRef} value={f.first} onChange={set("first")} autoComplete="given-name" /></label>
        <label className="fw-field">Last name<input value={f.last} onChange={set("last")} autoComplete="family-name" /></label>
        <label className="fw-field">Email<input type="email" value={f.email} onChange={set("email")} autoComplete="email" /></label>
        <div className="fw-field">
          <label htmlFor="fw-phone">Phone</label>
          <div className="fw-phone">
            <select aria-label="Country code" value={f.code} onChange={set("code")}>
              {CODES.map((x) => <option key={x.c} value={x.c}>{x.flag} {x.dial}</option>)}
            </select>
            <input id="fw-phone" type="tel" value={f.phone} onChange={set("phone")} autoComplete="tel-national" />
          </div>
        </div>
        <label className="fw-field fw-full">Monthly marketing budget
          <select value={f.budget} onChange={set("budget")}>
            <option value="">Choose…</option>
            {BUDGETS.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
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
