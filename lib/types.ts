// The report's data, as RyzeIQ returns it (keep in step with ai-visibility/lib/site-analysis.ts).

export type Severity = "high" | "medium" | "low";
export type AnalysisIssue = { code: string; title: string; text: string; severity: Severity; fix: string };
export type QuickWin = { url: string; keyword: string; position: number; volume: number; tip: string; variants?: string[] };
export type Gap = { keyword: string; volume: number; competitor: string; position: number; variants?: string[] };
export type TrackKeyword = { keyword: string; volume: number; difficulty: number | null; position: number | null; variants?: string[]; live?: boolean };
export type RankingRow = { keyword: string; position: number | null; volume: number | null; url: string | null; change: number | null; variants?: string[] };
export type Rankings = { source: "tracking" | "google" | "saved"; rows: RankingRow[]; checked?: string | null; live?: boolean };
export type AnalysisData = {
  version?: number;
  domain: string; country: string; createdAt: string;
  business: { name: string; type: string; about: string[]; customers: string; strengths: string } | null;
  score: number | null; pagesChecked: number; issues: AnalysisIssue[];
  aiHealth?: number | null;
  counts?: { errors: number; warnings: number; notices: number };
  pageStats?: { healthy: number; issues: number; broken: number; redirected: number; blocked: number };
  bots?: { name: string; label: string; blocked: boolean }[];
  llmsTxt?: boolean | null;
  rankings?: Rankings | null;
  mobile: { lcp: number | null; pass: boolean; cls?: number | null; inp?: number | null; tbt?: number | null } | null;
  checked?: { date: string; where: string } | null;
  organic: { traffic: number; keywords: number; positions: { label: string; count: number }[] } | null;
  quickWins: QuickWin[]; gaps: Gap[]; competitors: string[]; keywords: TrackKeyword[];
  ai: { asked: number; platforms: string[]; share: number; mentions: number; answers: number; brands: { name: string; share: number; you: boolean }[]; questions: { q: string; mentioned: boolean }[] } | null;
  headline: string;
  volumeSource: "google_ads" | "dataforseo";
  problems: string[];
};

export type Analysis = { id: string; domain: string; name: string | null; email: string | null; status: "running" | "ready" | "failed"; step: string | null; data: AnalysisData | null; error: string | null; created_at: string };
