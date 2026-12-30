import { NextResponse, after } from "next/server";
import { emailReport } from "@/lib/email";
import { getAnalysis, keyOk } from "@/lib/ryzeiq";
import { BASE, publicUrl } from "@/lib/base";

// RyzeIQ calls this when a report is finished. The email goes out 10 minutes after the form was
// sent (that's what the form promises). A function can't wait that long in one go, so it waits in
// short steps and calls itself again until it's time. If a step can't hand over, the email goes
// out at once: early is better than never.
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const DELAY_MS = 10 * 60 * 1000;
const STEP_MS = 30 * 1000;

const wait = (ms: number) => new Promise((r) => setTimeout(r, Math.max(0, ms)));

export async function POST(req: Request) {
  if (!keyOk(req)) return NextResponse.json({ error: "Not allowed." }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const id = typeof body.id === "string" ? body.id : null;
  const a = id ? await getAnalysis(id) : null;
  if (!a) return NextResponse.json({ error: "Not found." }, { status: 404 });
  if (a.status !== "ready" || !a.data || !a.email) return NextResponse.json({ sent: false });

  const dueAt = typeof body.dueAt === "number" ? body.dueAt : new Date(a.created_at).getTime() + DELAY_MS;
  const left = dueAt - Date.now();
  const prod = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const self = prod ? `https://${prod}${BASE}/api/done` : req.url;
  const auth = req.headers.get("authorization") ?? "";

  const send = async () => {
    const r = await emailReport({ ...a, data: a.data!, email: a.email! }, `${publicUrl(self)}/report/${a.id}`);
    if (r.sent) console.log(`Report ${a.id} emailed.`);
    else console.error(`Report email for ${a.id} not sent: ${r.error}`);
  };

  after(async () => {
    try {
      if (left > 40 * 1000) {
        await wait(STEP_MS);
        console.log(`Report ${a.id}: ${Math.round((dueAt - Date.now()) / 1000)}s to go, handing over.`);
        const res = await fetch(self, { method: "POST", headers: { "Content-Type": "application/json", Authorization: auth }, body: JSON.stringify({ id: a.id, dueAt }), signal: AbortSignal.timeout(15000) });
        if (!res.ok) throw new Error(`hand-over answered ${res.status}`);
        return;
      }
      await wait(left);
      await send();
    } catch (e) {
      console.error(`Report ${a.id}: ${(e as Error).message}. Sending now instead.`);
      await send();
    }
  });
  return NextResponse.json({ queued: true, inSeconds: Math.max(0, Math.round(left / 1000)) });
}
