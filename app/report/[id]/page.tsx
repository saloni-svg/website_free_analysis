import "../../report.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { bookCallUrl, getAnalysis } from "@/lib/ryzeiq";
import AnalysisReport from "../../components/AnalysisReport";
import AnalysisWait from "../../components/AnalysisWait";
import { BASE } from "@/lib/base";

// One report, opened from the emailed link (the id is the key). The data comes from RyzeIQ.
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your website analysis | DigitalRyze", robots: { index: false, follow: false } };

export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const row = await getAnalysis(id);
  if (!row) notFound();
  const cta = bookCallUrl();
  return (
    <div className="an">
      <header className="an-top">
        <div className="an-wrap an-top-row">
          <a className="an-logo" href="https://digitalryze.com"><img src={`${BASE}/dr-logo-dark.png`} alt="DigitalRYZE" width={160} height={27} /></a>
          <span className="an-top-sub">Free website analysis{row.data ? ` · ${new Date(row.data.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}` : ""}</span>
          <a className="an-btn an-top-cta" href={cta}>Book a free strategy call</a>
        </div>
      </header>
      {row.status === "ready" && row.data
        ? <AnalysisReport data={row.data} name={row.name} cta={cta} />
        : <AnalysisWait domain={row.domain} step={row.step} failed={row.status === "failed" ? row.error ?? "Something went wrong." : null} email={row.email} />}
    </div>
  );
}
