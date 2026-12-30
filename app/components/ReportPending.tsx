// Shown on the report page during the first 10 minutes: the report arrives by email.
export default function ReportPending() {
  return (
    <main className="an-pending">
      <div className="an-pending-box" role="status">
        <span className="an-pending-tick" aria-hidden="true">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        </span>
        <h1>Thank you! Your report is on its way</h1>
        <p>We’ll email your report to you in 10 minutes. Please check your spam folder too.</p>
        <a className="an-btn" href="https://digitalryze.com">Back to digitalryze.com</a>
      </div>
    </main>
  );
}
