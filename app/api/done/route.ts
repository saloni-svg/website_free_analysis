import { NextResponse } from "next/server";
import { emailReport } from "@/lib/email";
import { getAnalysis, keyOk } from "@/lib/ryzeiq";
import { BASE, publicUrl } from "@/lib/base";

// RyzeIQ calls this when the report email is due (10 minutes after the form was sent; RyzeIQ keeps
// the timing). Sends it now. Answers 502 if it couldn't, so RyzeIQ tries again a minute later.
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: Request) {
  if (!keyOk(req)) return NextResponse.json({ error: "Not allowed." }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const id = typeof body.id === "string" ? body.id : null;
  if (!id) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const a = await getAnalysis(id).catch(() => null);
  if (!a) return NextResponse.json({ error: "Couldn't load the report." }, { status: 502 });
  if (a.status !== "ready" || !a.data || !a.email) return NextResponse.json({ sent: false });
  const prod = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const self = prod ? `https://${prod}${BASE}/api/done` : req.url;
  const r = await emailReport({ ...a, data: a.data, email: a.email }, `${publicUrl(self)}/report/${a.id}`);
  if (!r.sent) { console.error(`Report email for ${a.id} not sent: ${r.error}`); return NextResponse.json(r, { status: 502 }); }
  console.log(`Report ${a.id} emailed.`);
  return NextResponse.json(r);
}
