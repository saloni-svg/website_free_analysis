"use client";

import { useState } from "react";
import type { AnalysisData } from "@/lib/types";

const SHOWN = 5; // rows shown per list; the full list comes with a call
const fmt = (n: number) => n.toLocaleString("en");
const pathOf = (url: string) => { try { const u = new URL(url); return u.pathname === "/" ? "Home page" : u.pathname; } catch { return url; } };
const band = (s: number) => (s >= 80 ? "Good" : s >= 60 ? "Fair" : "Needs work");
const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
// Close variants Google counts as one set of searches: "+2 similar searches" (hover lists them).
function Similar({ v }: { v?: string[] }) {
  if (!v?.length) return null;
  return <span className="an-similar" title={v.join(", ")}> +{v.length} similar search{v.length > 1 ? "es" : ""}</span>;
}
const diffLabel = (d: number | null) => (d == null ? "–" : `${d} · ${d < 30 ? "Easy" : d < 60 ? "Medium" : "Hard"}`);

type Tab = "wins" | "gaps" | "issues";

export default function AnalysisReport({ data: d, name, cta }: { data: AnalysisData; name: string | null; cta: string }) {
  const [tab, setTab] = useState<Tab>(d.quickWins.length ? "wins" : d.gaps.length ? "gaps" : "issues");
  const counts = { high: d.issues.filter((i) => i.severity === "high").length, medium: d.issues.filter((i) => i.severity === "medium").length, low: d.issues.filter((i) => i.severity === "low").length };
  const tabs: { key: Tab; label: string; total: number }[] = [
    { key: "wins", label: "Quick wins", total: d.quickWins.length },
    { key: "gaps", label: "Competitor gaps", total: d.gaps.length },
    { key: "issues", label: "SEO issues", total: d.issues.length },
  ];
  const rows: { tag: string; tone: "high" | "medium" | "info"; text: React.ReactNode }[] =
    tab === "wins" ? d.quickWins.map((q) => ({ tag: q.position <= 10 ? "Page 1" : "Page 2", tone: "info", text: <><a href={q.url} target="_blank" rel="noreferrer nofollow">{pathOf(q.url)}</a> is #{q.position} for <strong>“{q.keyword}”</strong><Similar v={q.variants} /> ({fmt(q.volume)} searches a month). {q.tip}</> }))
    : tab === "gaps" ? d.gaps.map((g) => ({ tag: "Missing", tone: "medium", text: <>{g.competitor} is #{g.position} for <strong>“{g.keyword}”</strong><Similar v={g.variants} /> ({fmt(g.volume)} searches a month). You don’t rank for it yet.</> }))
    : d.issues.map((i) => ({ tag: i.severity === "high" ? "High" : i.severity === "medium" ? "Medium" : "Low", tone: i.severity === "high" ? "high" : i.severity === "medium" ? "medium" : "info", text: <><strong>{i.title}.</strong> {i.text} <span className="an-muted">Fix: {i.fix}</span></> }));
  const total = tabs.find((t) => t.key === tab)!.total;
  // Columns: SEO score, AI visibility, issues, plus the Google tiles (all the same size).
  const tiles = 3 + (d.organic ? 2 : d.rankings?.rows.length ? 1 : 0);
  const max = Math.max(1, ...(d.organic?.positions.map((p) => p.count) ?? [1]));

  return (
    <main className="an-wrap an-main an-doc">
      <section className="an-hero">
        <span className="an-eyebrow">Website analysis</span>
        <h1>{d.domain}</h1>
      </section>

      <section className="an-stats" style={{ ["--tiles" as string]: tiles }}>
        <div className="an-card an-score">
          <div><span className="an-label">SEO health score</span><span className="an-big">{d.score ?? "–"}</span><span className="an-small">{d.score != null ? `out of 100 · ${band(d.score)}` : "couldn’t check"}</span></div>
          {d.score != null && (
            <svg width="96" height="56" viewBox="0 0 96 56" role="img" aria-label={`Score ${d.score} of 100`}>
              <path d="M8 50 A40 40 0 0 1 88 50" fill="none" stroke="#E6EAF2" strokeWidth="10" strokeLinecap="round" />
              <path d="M8 50 A40 40 0 0 1 88 50" fill="none" stroke="#1E4FE0" strokeWidth="10" strokeLinecap="round" strokeDasharray={`${(d.score / 100) * 125.7} 126`} />
            </svg>
          )}
        </div>
        <AiVisibilityTile ai={d.ai} />
        {d.organic ? (
          <>
            <div className="an-card"><span className="an-label">Organic traffic / month</span><span className="an-big">{fmt(d.organic.traffic)}</span><span className="an-small">estimated from Google rankings</span></div>
            <div className="an-card"><span className="an-label">Keywords ranking</span><span className="an-big">{fmt(d.organic.keywords)}</span><span className="an-small">in Google’s top 100</span></div>
          </>
        ) : d.rankings?.rows.length ? (
          <div className="an-card"><span className="an-label">Keywords on page 1</span><span className="an-big">{d.rankings.rows.filter((r) => r.position !== null && r.position <= 10).length}</span><span className="an-small">of {d.rankings.rows.length} keywords checked</span></div>
        ) : null}
        <div className="an-card"><span className="an-label">SEO issues found</span><span className="an-big">{d.issues.length}</span><span className="an-small">kinds of problem · {counts.high} high · {counts.medium} medium · {counts.low} low</span></div>
      </section>

      <section className="an-sec">
        <h2 className="an-h">Business overview</h2>
        {d.business ? (
          <div className="an-card an-biz">
            <div className="an-biz-head"><strong className="an-name">{d.business.name}</strong><span className="an-muted">{d.business.type}</span></div>
            <div className="an-biz-grid">
              <div><strong>About the business</strong><ul>{d.business.about.map((x) => <li key={x}>{x}</li>)}</ul></div>
              <div className="an-biz-side">
                <div><strong>Target customers</strong><p>{d.business.customers}</p></div>
                <div><strong>Strengths</strong><p>{d.business.strengths}</p></div>
              </div>
            </div>
            <p className="an-note">Summary written by AI from the website’s own pages.</p>
          </div>
        ) : <div className="an-card"><p className="an-muted">We couldn’t read enough of the website to describe the business.</p></div>}
      </section>

      {d.rankings !== undefined && <KeywordRankings rankings={d.rankings} />}

      {(d.pageStats || d.organic) && (
        <section className="an-sec">
          <h2 className="an-h">Site health</h2>
          {d.pageStats && <PagesChecked stats={d.pageStats} total={d.pagesChecked} />}
          {d.organic && (
            <div className="an-card an-chart">
              <div><strong>Where your keywords rank today</strong><p className="an-muted">Number of keywords in each Google position range</p></div>
              <div className="an-bars">
                {d.organic.positions.map((p) => (
                  <div key={p.label} className="an-bar-col">
                    <span className="an-bar-n">{fmt(p.count)}</span>
                    <div className="an-bar" style={{ height: `${Math.max(2, (p.count / max) * 160)}px` }} />
                  </div>
                ))}
              </div>
              <div className="an-bar-labels">{d.organic.positions.map((p) => <span key={p.label}>{p.label}</span>)}</div>
              {d.organic.positions[2].count > 0 && <p className="an-tip">{fmt(d.organic.positions[2].count)} keywords sit on pages 2–5. Moving them to page 1 is the fastest way to more traffic.</p>}
            </div>
          )}
        </section>
      )}

      <section className="an-sec">
        <h2 className="an-h">Next actions for your website</h2>
        <div className="an-tabs" role="tablist">
          {tabs.map((t) => (
            <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} className={tab === t.key ? "is-on" : ""} onClick={() => setTab(t.key)}>{t.label} ({t.total})</button>
          ))}
        </div>
        <div className="an-card an-list">
          {rows.length === 0 && <p className="an-row an-muted">Nothing found here.</p>}
          {rows.slice(0, SHOWN).map((r, i) => (
            <div key={i} className="an-row"><span className={`an-tag is-${r.tone}`}>{r.tag}</span><span>{r.text}</span></div>
          ))}
          {total <= SHOWN && tab === "wins" && d.checked && rows.length > 0 && <p className="an-row an-muted an-checked">Positions checked on {d.checked.where} on {day(d.checked.date)}.</p>}
          {total > SHOWN && (
            <div className="an-row an-more"><span className="an-muted">{tab === "wins" && d.checked ? `Positions checked on ${d.checked.where} on ${day(d.checked.date)}. ` : ""}Showing {SHOWN} of {total}. Your full action plan comes with a free call.</span><a href={cta}>See the full list →</a></div>
          )}
        </div>
      </section>

      {d.keywords.length > 0 && (
        <section className="an-sec">
          <h2 className="an-h">Top keywords to track</h2>
          <div className="an-table-box">
            <table className="an-table">
              <thead><tr><th scope="col" style={{ width: "46%" }}>Keyword</th><th scope="col" style={{ width: "18%" }} className="r">Your position</th><th scope="col" style={{ width: "18%" }} className="r">Searches / month</th><th scope="col" style={{ width: "18%" }} className="r">Difficulty</th></tr></thead>
              <tbody>
                {d.keywords.slice(0, RANKS_SHOWN).map((k) => (
                  <tr key={k.keyword}><td>{k.keyword}<Similar v={k.variants} /></td><td className="r">{k.position ? `#${k.position}` : <span className="an-muted">{k.live ? "Below #20" : "Not ranking"}</span>}</td><td className="r">{fmt(k.volume)}</td><td className="r">{diffLabel(k.difficulty)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="an-card an-more-box">
            <span className="an-muted">Showing {Math.min(RANKS_SHOWN, d.keywords.length)} of the keywords worth tracking{d.keywords.length > RANKS_SHOWN ? ` (${d.keywords.length} found)` : ""}. See the full list, with how hard each one is to win.</span>
            <a className="an-btn" href={MORE_KEYWORDS_URL}>See more keywords →</a>
          </div>
        </section>
      )}

      {d.ai && (
        <section className="an-sec">
          <h2 className="an-h">Visibility in AI answers</h2>
          <div className="an-card an-ai">
            <p className="an-muted">We asked {d.ai.platforms.join(", ")} {d.ai.asked} questions your customers might ask. Share of answers that name each business:</p>
            <div className="an-ai-rows">
              {d.ai.brands.map((b) => (
                <div key={b.name} className="an-ai-row">
                  <span className={b.you ? "an-you" : ""}>{b.name}</span>
                  <div className="an-track"><div className={b.you ? "an-fill is-you" : "an-fill"} style={{ width: `${b.share}%` }} /></div>
                  <span className="an-pct">{b.share}%</span>
                </div>
              ))}
            </div>
            <div className="an-lock">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4A5668" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
              <span>See which questions you’re missing from, and what each AI says about you, on a free call.</span>
              <a href={cta}>Unlock</a>
            </div>
          </div>
        </section>
      )}

      <section className="an-cta">
        <div><h2>Want us to fix these for you?</h2><p>Book a free 30-minute call. We’ll walk through this report and give you a 90-day plan for Google and AI search.</p></div>
        <a className="an-btn an-btn-lg" href={cta}>Book my free call</a>
      </section>
      <p className="an-foot">Figures are estimates from Google search data and AI checks run on {new Date(d.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}. © DigitalRyze</p>
    </main>
  );
}

// Pages checked, by state: one stacked bar and a legend with counts.
const STATES = [
  { key: "healthy", label: "Healthy", color: "#1B8A4B" },
  { key: "issues", label: "Have issues", color: "#E08A00" },
  { key: "broken", label: "Broken", color: "#C8372D" },
  { key: "redirected", label: "Redirected", color: "#1E4FE0" },
  { key: "blocked", label: "Blocked", color: "#8A9BB5" },
] as const;
function PagesChecked({ stats, total }: { stats: NonNullable<AnalysisData["pageStats"]>; total: number }) {
  const sum = Math.max(1, STATES.reduce((t, x) => t + stats[x.key], 0));
  return (
    <div className="an-card an-pages">
      <div><strong>Pages checked</strong><p className="an-muted">We checked {total} pages of your site, starting from the home page.</p></div>
      <div className="an-stack" role="img" aria-label={STATES.map((x) => `${x.label}: ${stats[x.key]}`).join(", ")}>
        {STATES.filter((x) => stats[x.key] > 0).map((x) => <span key={x.key} title={`${x.label}: ${stats[x.key]}`} style={{ width: `${(stats[x.key] / sum) * 100}%`, background: x.color }} />)}
      </div>
      <ul className="an-legend">
        {STATES.map((x) => (
          <li key={x.key}><span className="an-dot" style={{ background: x.color }} aria-hidden="true" />{x.label}<strong>{stats[x.key]}</strong></li>
        ))}
      </ul>
    </div>
  );
}

// Where the site shows up on Google for its keywords (from RyzeIQ: Position tracking, Google data or a saved report).
const SOURCE_NOTE: Record<NonNullable<AnalysisData["rankings"]>["source"], string> = {
  tracking: "From our daily rank tracking. Change is over the last month.",
  google: "Keywords your site shows up for on Google.",
  saved: "Keywords your site shows up for on Google.",
};
// The first few keywords; "See more keywords" goes to digitalryze.com.
const RANKS_SHOWN = 3;
const MORE_KEYWORDS_URL = "https://digitalryze.com";
function KeywordRankings({ rankings }: { rankings: AnalysisData["rankings"] }) {
  const rows = rankings?.rows ?? [];
  const ranked = rows.filter((r) => r.position !== null).length;
  return (
    <section className="an-sec">
      <h2 className="an-h">Keyword rankings</h2>
      {!rows.length ? <div className="an-card"><p className="an-muted">We couldn’t find Google rankings for your site yet.</p></div> : (
        <>
          <p className="an-muted an-lead">{ranked} of these {rows.length} keywords are in Google’s top {rankings?.live ? 20 : 100}. {rankings && (rankings.live && rankings.checked ? `Checked on Google on ${day(rankings.checked)} (desktop).` : SOURCE_NOTE[rankings.source])}</p>
          <div className="an-table-box">
            <table className="an-table">
              <thead><tr><th scope="col">Keyword</th><th scope="col">Ranking page</th><th scope="col" className="r">Searches / month</th>{rankings?.source === "tracking" && <th scope="col" className="r">Change</th>}<th scope="col" className="r">Position</th></tr></thead>
              <tbody>
                {rows.slice(0, RANKS_SHOWN).map((r) => (
                  <tr key={r.keyword}>
                    <td>{r.keyword}<Similar v={r.variants} /></td>
                    <td className="an-url">{r.url ? <a href={r.url} target="_blank" rel="noreferrer nofollow">{pathOf(r.url)}</a> : <span className="an-muted">–</span>}</td>
                    <td className="r">{r.volume ? fmt(r.volume) : <span className="an-muted">–</span>}</td>
                    {rankings?.source === "tracking" && <td className="r">{r.change ? <span className={r.change > 0 ? "an-rank-up" : "an-rank-down"} aria-label={`${r.change > 0 ? "up" : "down"} ${Math.abs(r.change)} places`}>{r.change > 0 ? "▲" : "▼"} {Math.abs(r.change)}</span> : <span className="an-muted">–</span>}</td>}
                    <td className="r">{r.position !== null ? <span className={r.position <= 10 ? "an-chip is-ok" : "an-chip is-warn"}>#{r.position}</span> : <span className="an-chip is-bad">{rankings?.live ? "Not in top 20" : "Not in top 100"}</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="an-card an-more-box">
            <span className="an-muted">Showing {Math.min(RANKS_SHOWN, rows.length)} of your keywords{rows.length > RANKS_SHOWN ? ` (${rows.length} checked)` : ""}. See every keyword your site ranks for, and where it could rank.</span>
            <a className="an-btn" href={MORE_KEYWORDS_URL}>See more keywords →</a>
          </div>
        </>
      )}
    </section>
  );
}

// AI visibility, as the portal's Visibility overview shows it: dark card, Low/Medium/High badge,
// score out of 100, a 20-step meter and one line on how it compares. Score = share of AI answers
// that name the business; bands as in the portal (under 30 Low, under 60 Medium, else High).
function AiVisibilityTile({ ai }: { ai: AnalysisData["ai"] }) {
  const score = ai ? Math.max(0, Math.min(100, ai.share)) : null;
  const level = score === null ? "n/a" : score < 30 ? "Low" : score < 60 ? "Medium" : "High";
  const rivals = (ai?.brands ?? []).filter((b) => !b.you);
  const ahead = rivals.filter((b) => b.share > (score ?? 0)).length;
  const note = !ai ? "We couldn’t check AI answers this time"
    : !ai.mentions ? "Not mentioned in these AI answers yet"
    : rivals.length ? (ahead === 0 ? "Mentioned more often than your competitors" : `Mentioned less often than ${ahead} of ${rivals.length} competitors`)
    : score! < 30 ? "Rarely mentioned in AI answers" : score! < 60 ? "Mentioned in some AI answers" : "Often recommended in AI answers";
  const on = Math.round((score ?? 0) / 5);
  return (
    <div className="an-card an-aivis">
      <div className="an-aivis-head"><span className="an-aivis-title">AI visibility</span><span className="an-aivis-badge">{level}</span></div>
      <p className="an-aivis-num">{score ?? "–"}<span>/100</span></p>
      <div className="an-aivis-meter" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={score ?? 0} aria-label={`AI visibility: ${score ?? 0} out of 100`}>
        {Array.from({ length: 20 }, (_, i) => <span key={i} className={i < on ? "is-on" : ""} />)}
      </div>
      <p className="an-aivis-note">{note}</p>
    </div>
  );
}
