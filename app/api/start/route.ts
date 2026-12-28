import { NextResponse } from "next/server";
import { startAnalysis } from "@/lib/ryzeiq";

// The form: checks what was typed and asks RyzeIQ to build the report. When it's ready, RyzeIQ
// calls /api/done, which emails it.
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b) return NextResponse.json({ error: "Something went wrong. Try again." }, { status: 400 });
  if (b.website_url) return NextResponse.json({ error: "Something went wrong. Try again." }, { status: 400 }); // hidden field only bots fill in
  const domain = String(b.domain ?? "").trim(), name = String(b.name ?? "").trim().slice(0, 120), email = String(b.email ?? "").trim().toLowerCase();
  if (!domain) return NextResponse.json({ error: "Enter your website." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  if (!b.consent) return NextResponse.json({ error: "Tick the box so we can email you the report." }, { status: 400 });
  try {
    const origin = new URL(req.url).origin;
    const r = await startAnalysis({ domain, name, email, country: typeof b.country === "string" ? b.country : undefined, callback: `${origin}/api/done` });
    return NextResponse.json({ id: r.id });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
