import type { Analysis } from "./types";

// RyzeIQ builds the reports; this site only asks for them (server side, with the shared password).
const base = () => (process.env.RYZEIQ_URL || "https://portal.digitalryze.com").replace(/\/$/, "");
const headers = () => ({ "Content-Type": "application/json", Authorization: `Bearer ${process.env.ANALYSIS_API_KEY ?? ""}` });

export async function startAnalysis(input: { domain: string; name: string; email: string; phone: string; budget: string; notes?: string; country?: string; callback: string }): Promise<{ id: string; ready: boolean }> {
  const res = await fetch(`${base()}/api/analysis`, { method: "POST", headers: headers(), body: JSON.stringify(input), cache: "no-store", signal: AbortSignal.timeout(30_000) });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(res.status === 401 ? "The analysis isn't set up yet." : body.error || "Something went wrong. Try again.");
  return body;
}

export async function getAnalysis(id: string): Promise<Analysis | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const res = await fetch(`${base()}/api/analysis/${id}`, { headers: headers(), cache: "no-store", signal: AbortSignal.timeout(20_000) });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Couldn't load the report.");
  return res.json();
}

export const bookCallUrl = () => process.env.BOOK_CALL_URL || "https://calendly.com/digitalryze/virtual-coffee-with-digitalryze-team";
export const keyOk = (req: Request) => {
  const key = process.env.ANALYSIS_API_KEY;
  return !!key && req.headers.get("authorization") === `Bearer ${key}`;
};
