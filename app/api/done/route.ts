import { NextResponse, after } from "next/server";
import { emailReport } from "@/lib/email";
import { getAnalysis, keyOk } from "@/lib/ryzeiq";
import { BASE, publicUrl } from "@/lib/base";
import type { Analysis } from "@/lib/types";

// RyzeIQ calls this when a report is finished (about 2 minutes in). The email goes out 10 minutes
// after the form was sent, as the form promises. One call can wait about 4.5 minutes, so it waits,
// hands over to one fresh call once, and that one waits the rest and sends. Vercel blocks long
// chains of a function calling itself, so the steps are kept long and few. Nothing is sent early:
// failures are retried.
export const dynamic = "force-dynamic";
export const maxDuration = 300;

const DELAY_MS = 10 * 60 * 1000;
const HOLD_MS = 280 * 1000;

const wait = (ms: number) => new Promise((r) => setTimeout(r, Math.max(0, ms)));

async function retry<T>(what: string, fn: () => Promise<T>, tries = 3): Promise<T> {
  for (let i = 1; ; i++) {
    try { return await fn(); } catch (e) {
      console.error(`${what} failed (try ${i}): ${(e as Error).message}`);
      if (i >= tries) throw e;
      await wait(4000 * i);
    }
  }
}

export async function POST(req: Request) {
  if (!keyOk(req)) return NextResponse.json({ error: "Not allowed." }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const id = typeof body.id === "string" ? body.id : null;
  if (!id) return NextResponse.json({ error: "Not found." }, { status: 404 });
  let a: Analysis | null;
  try { a = await retry(`Loading report ${id}`, () => getAnalysis(id)); }
  catch { return NextResponse.json({ error: "Couldn't load the report." }, { status: 502 }); }
  if (!a) return NextResponse.json({ error: "Not found." }, { status: 404 });
  if (a.status !== "ready" || !a.data || !a.email) return NextResponse.json({ sent: false });
  const r = a;

  const dueAt = typeof body.dueAt === "number" ? body.dueAt : new Date(r.created_at).getTime() + DELAY_MS;
  const left = dueAt - Date.now();
  const prod = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const self = prod ? `https://${prod}${BASE}/api/done` : req.url;
  const auth = req.headers.get("authorization") ?? "";

  const send = async () => {
    const res = await emailReport({ ...r, data: r.data!, email: r.email! }, `${publicUrl(self)}/report/${r.id}`);
    if (res.sent) console.log(`Report ${r.id} emailed.`);
    else console.error(`Report email for ${r.id} not sent: ${res.error}`);
  };

  after(async () => {
    // The first call waits until 280s are left, then hands over; the second waits the rest (max
    // ~285s) and sends. So there's only ever one hand-over.
    const handedOver = typeof body.dueAt === "number";
    if (!handedOver && left > HOLD_MS) {
      await wait(Math.min(left - HOLD_MS, HOLD_MS));
      console.log(`Report ${r.id}: ${Math.round((dueAt - Date.now()) / 1000)}s to go, handing over.`);
      try {
        await retry(`Handing over report ${r.id}`, async () => {
          const res = await fetch(self, { method: "POST", headers: { "Content-Type": "application/json", Authorization: auth }, body: JSON.stringify({ id: r.id, dueAt }), signal: AbortSignal.timeout(8_000) });
          if (!res.ok) throw new Error(`answered ${res.status}`);
        });
      } catch {
        await send(); // couldn't hand over at all: send now rather than never
      }
      return;
    }
    await wait(Math.min(dueAt - Date.now(), 285_000));
    await send();
  });
  return NextResponse.json({ queued: true, inSeconds: Math.max(0, Math.round(left / 1000)) });
}
