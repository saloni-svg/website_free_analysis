"use client";

import { useEffect, useState } from "react";
import DetailsForm, { isSite } from "./DetailsForm";
import ReportSent from "./ReportSent";

// The website box. "Start my analysis" opens a popup with the details form; when it's sent,
// the visitor is told the report will be emailed in 10 minutes.
export default function AnalysisForm() {
  const [domain, setDomain] = useState("");
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", esc); document.body.style.overflow = ""; };
  }, [open]);

  function start(e: React.FormEvent) {
    e.preventDefault();
    if (!isSite(domain)) return setError("Enter your website, like yourwebsite.com.");
    setError("");
    setOpen(true);
  }

  return (
    <>
      <form className="fw-start" onSubmit={start} noValidate>
        <label className="fw-sr" htmlFor="fw-site">Your website</label>
        <input id="fw-site" value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="https://www.yourwebsite.com" autoComplete="url" autoFocus />
        <button type="submit" className="fw-go">Start my analysis</button>
        {error && <p className="fw-error" role="alert">{error}</p>}
      </form>
      {open && (
        <div className="fw-modal" role="dialog" aria-modal="true" aria-label="Get your report" onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
          <div className="fw-modal-box">
            <button type="button" className="fw-close" onClick={() => setOpen(false)} aria-label="Close">✕</button>
            {sent ? <ReportSent /> : <DetailsForm domain={domain} onDone={() => setSent(true)} />}
          </div>
        </div>
      )}
    </>
  );
}
