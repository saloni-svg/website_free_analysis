// Shown once the form is sent. The report itself is emailed 10 minutes later.
export default function ReportSent() {
  return (
    <div className="fw-details fw-done" role="status">
      <span className="fw-tick" aria-hidden="true">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
      </span>
      <h2>Thank you! Your report is on its way</h2>
      <p>We’ll email your report to you in 10 minutes.</p>
    </div>
  );
}
