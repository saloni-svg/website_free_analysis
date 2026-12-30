import { NextResponse, after } from "next/server";
import { emailReport } from "@/lib/email";
import { getAnalysis, keyOk } from "@/lib/ryzeiq";
import { publicUrl } from "@/lib/base";

// RyzeIQ calls this when a report is finished. The email goes out 10 minutes after the form was
// sent (that's what the form promises). A function can't wait that long in one go, so it waits in
// short steps and calls itself again until it's time.
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const DELAY_MS = 10 * 60 * 1000;
const STEP_MS = 35 * 1000;

export async function POST(req: Request) {
  if (!keyOk(req)) return NextResponse.json({ error: "Not allowed." }, { status: 401 });
  const { id } = await req.json().catch(() => ({ id: null }));
  const a = typeof id === "string" ? await getAnalysis(id) : null;
  if (!a) return NextResponse.json({ error: "Not found." }, { status: 404 });
  if (a.status !== "ready" || !a.data || !a.email) return NextResponse.json({ sent: false });

  const left = new Date(a.created_at).getTime() + DELAY_MS - Date.now();
  const self = req.url, auth = req.headers.get("authorization") ?? "";
  after(async () => {
    if (left > 40 * 1000) {
      await new Promise((r) => setTimeout(r, STEP_MS));
      // Hand over to a fresh call; it answers at once, so this doesn't wait for it.
      await fetch(self, { method: "POST", headers: { "Content-Type": "application/json", Authorization: auth }, body: JSON.stringify({ id }), signal: AbortSignal.timeout(15000) })
        .catch((e) => console.error(`Couldn't hand over report ${id}: ${(e as Error).message}`));
      return;
    }
    if (left > 0) await new Promise((r) => setTimeout(r, left));
    const r = await emailReport({ ...a, data: a.data!, email: a.email! }, `${publicUrl(self)}/report/${a.id}`);
    if (!r.sent) console.error(`Report email to ${a.email} not sent: ${r.error}`);
  });
  return NextResponse.json({ queued: true, inSeconds: Math.max(0, Math.round(left / 1000)) });
}
