import AnalysisForm from "./components/AnalysisForm";
import { BASE } from "@/lib/base";

// The "Free website analysis" section. In future this section moves into digitalryze.com itself.
export default function Home() {
  return (
    <main className="fw">
      <div className="fw-inner">
        <a className="fw-logo" href="https://digitalryze.com"><img src={`${BASE}/dr-logo.png`} alt="DigitalRYZE" width={188} height={32} /></a>
        <span className="fw-eyebrow">Free website analysis</span>
        <h1>See how you show up on Google and in AI answers</h1>
        <p className="fw-lead">Enter your website. In about two minutes we email you a report with your SEO score, the keywords you rank for, quick wins and how often ChatGPT and Gemini mention you.</p>
        <AnalysisForm />
        <ul className="fw-points">
          <li>SEO health score</li><li>Keyword rankings</li><li>Quick wins</li><li>AI visibility (ChatGPT, Gemini)</li>
        </ul>
      </div>
    </main>
  );
}
