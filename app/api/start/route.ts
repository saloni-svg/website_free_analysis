import { NextResponse } from "next/server";
import { startAnalysis } from "@/lib/ryzeiq";
import { BASE } from "@/lib/base";

// The form: checks what was typed and asks RyzeIQ to build the report. When it's ready, RyzeIQ
// calls /api/done, which emails it.
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b) return NextResponse.json({ error: "Something went wrong. Try again." }, { status: 400 });
  if (b.website_url) return NextResponse.json({ error: "Something went wrong. Try again." }, { status: 400 }); // hidden field only bots fill in
  const domain = String(b.domain ?? "").trim(), name = String(b.name ?? "").trim().slice(0, 120), email = String(b.email ?? "").trim().toLowerCase();
  const phone = String(b.phone ?? "").trim().slice(0, 30), budget = String(b.budget ?? "").trim().slice(0, 60);
  const notes = String(b.notes ?? "").trim().slice(0, 1000);
  if (!domain) return NextResponse.json({ error: "Enter your website." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  if (!name) return NextResponse.json({ error: "Enter your name." }, { status: 400 });
  // The form checks the number for its country; here only that it's a real-looking international number.
  if (!/^\+\d{1,4} \d{6,13}$/.test(phone)) return NextResponse.json({ error: "Enter a valid phone number." }, { status: 400 });
  if (!budget) return NextResponse.json({ error: "Choose your monthly marketing budget." }, { status: 400 });
  if (!b.consent) return NextResponse.json({ error: "Tick the box so we can email you the report." }, { status: 400 });
  try {
    const origin = new URL(req.url).origin;
    const r = await startAnalysis({ domain, name, email, phone, budget, notes, country: typeof b.country === "string" ? b.country : undefined, callback: `${origin}${BASE}/api/done` });
    return NextResponse.json({ id: r.id });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
