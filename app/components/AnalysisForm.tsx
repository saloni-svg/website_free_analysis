"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AnalysisForm() {
  const router = useRouter();
  const [f, setF] = useState({ domain: "", name: "", email: "", consent: true, website_url: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/start", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || "Something went wrong. Try again.");
      router.push(`/report/${body.id}`);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <form className="fw-form" onSubmit={submit} noValidate>
      <label className="fw-field fw-wide">Website
        <input value={f.domain} onChange={(e) => setF({ ...f, domain: e.target.value })} placeholder="yourwebsite.com" autoComplete="url" required />
      </label>
      <label className="fw-field">Your name
        <input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Jane Smith" autoComplete="name" />
      </label>
      <label className="fw-field fw-mid">Work email
        <input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="jane@company.com" autoComplete="email" required />
      </label>
      {/* Hidden from people; bots fill it in and are turned away. */}
      <input className="fw-hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website_url} onChange={(e) => setF({ ...f, website_url: e.target.value })} />
      <button type="submit" className="fw-go" disabled={busy}>{busy ? "Starting…" : "Email my report"}</button>
      <label className="fw-consent">
        <input type="checkbox" checked={f.consent} onChange={(e) => setF({ ...f, consent: e.target.checked })} />
        Email me the report. DigitalRyze may contact me about it.
      </label>
      {error && <p className="fw-error" role="alert">{error}</p>}
    </form>
  );
}
