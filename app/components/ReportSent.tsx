// Shown once the form is sent. The report itself is emailed 10 minutes later.
export default function ReportSent() {
  return (
    <div className="fw-details fw-done" role="status">
      <h2>Thank you! Your report is on its way</h2>
      <p>We’ll email your report to you in 10 minutes.</p>
    </div>
  );
}
