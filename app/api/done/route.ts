import { NextResponse } from "next/server";
import { emailReport } from "@/lib/email";
import { getAnalysis, keyOk } from "@/lib/ryzeiq";
import { publicUrl } from "@/lib/base";

// RyzeIQ calls this when a report is finished: email it to the person who asked.
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: Request) {
  if (!keyOk(req)) return NextResponse.json({ error: "Not allowed." }, { status: 401 });
  const { id } = await req.json().catch(() => ({ id: null }));
  const a = typeof id === "string" ? await getAnalysis(id) : null;
  if (!a) return NextResponse.json({ error: "Not found." }, { status: 404 });
  if (a.status !== "ready" || !a.data || !a.email) return NextResponse.json({ sent: false });
  const r = await emailReport({ ...a, data: a.data, email: a.email }, `${publicUrl(req.url)}/report/${a.id}`);
  if (!r.sent) console.error(`Report email to ${a.email} not sent: ${r.error}`);
  return NextResponse.json(r);
}
