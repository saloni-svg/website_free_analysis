import nodemailer from "nodemailer";
import type { Analysis, AnalysisData } from "./types";

// Sends the report email. Resend (RESEND_API_KEY, MAIL_FROM) or SMTP (SMTP_HOST, SMTP_PORT,
// SMTP_USER, SMTP_PASS, MAIL_FROM): the same settings as RyzeIQ.
type Mail = { to: string; subject: string; html: string; text: string; replyTo?: string | null };

async function sendEmail(mail: Mail): Promise<{ sent: boolean; error?: string }> {
  const from = process.env.MAIL_FROM || process.env.SMTP_USER || "";
  try {
    if (process.env.RESEND_API_KEY) {
      if (!from) return { sent: false, error: "MAIL_FROM isn't set." };
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to: [mail.to], subject: mail.subject, html: mail.html, text: mail.text, ...(mail.replyTo ? { reply_to: mail.replyTo } : {}) }),
      });
      return res.ok ? { sent: true } : { sent: false, error: `Resend: ${(await res.text()).slice(0, 200)}` };
    }
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      const port = Number(process.env.SMTP_PORT) || 465;
      const transport = nodemailer.createTransport({ host: process.env.SMTP_HOST, port, secure: port === 465, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } });
      await transport.sendMail({ from, to: mail.to, subject: mail.subject, html: mail.html, text: mail.text, replyTo: mail.replyTo ?? undefined });
      return { sent: true };
    }
    return { sent: false, error: "Email isn't set up yet." };
  } catch (e) {
    return { sent: false, error: (e as Error).message.slice(0, 200) };
  }
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function emailReport(a: Analysis & { data: AnalysisData; email: string }, link: string) {
  const d = a.data;
  const first = (a.name ?? "").trim().split(/\s+/)[0] || "there";
  const tiles: [string, string][] = [
    ["SEO health score", d.score != null ? `${d.score} / 100` : "–"],
    ["Keywords ranking", d.organic ? d.organic.keywords.toLocaleString("en") : "–"],
    ["SEO issues found", String(d.issues.length)],
    ["AI visibility", d.ai ? `${d.ai.share}%` : "–"],
  ];
  const cell = ([k, v]: [string, string]) => `<td width="50%" style="padding:6px"><div style="border:1px solid #E5E5E5;border-radius:16px;padding:14px"><div style="font-size:12px;color:#737373;font-weight:600">${k}</div><div style="font-size:26px;font-weight:700;color:#0A0A0A">${esc(v)}</div></div></td>`;
  const html = `<!doctype html><html><body style="margin:0;background:#FAFAFA;font-family:Inter,Arial,Helvetica,sans-serif;color:#0A0A0A">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#FAFAFA;padding:24px 12px"><tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#FFFFFF;border-radius:12px;overflow:hidden">
<tr><td style="background:#050509;padding:22px 28px"><img src="https://digitalryze.com/dr-logo.png" alt="DigitalRYZE" width="160" height="27" style="display:block;border:0"></td></tr>
<tr><td style="padding:28px">
<h1 style="margin:0 0 14px;font-size:24px">Hi ${esc(first)}, your report is ready</h1>
<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#262626">We analysed ${esc(a.domain)} on Google and in AI answers. Here are the headlines:</p>
<table width="100%" cellpadding="0" cellspacing="0"><tr>${cell(tiles[0])}${cell(tiles[1])}</tr><tr>${cell(tiles[2])}${cell(tiles[3])}</tr></table>
${d.headline ? `<div style="background:#E0EAFC;border-radius:10px;padding:14px 16px;margin:16px 0;font-size:15px;line-height:1.55;color:#262626"><strong>Biggest quick win:</strong> ${esc(d.headline)}</div>` : ""}
<p style="margin:20px 0;text-align:center"><a href="${link}" style="display:inline-block;background:#4262F0;background-image:linear-gradient(90deg,#4A7DEE,#3450C7);color:#FFFFFF;text-decoration:none;font-weight:600;font-size:16px;padding:14px 32px;border-radius:9999px">View your full report</a></p>
<p style="margin:0;padding-top:16px;border-top:1px solid #E5E5E5;font-size:15px;line-height:1.6;color:#262626">Want help acting on it? Reply to this email to book a free 30-minute call, and we'll walk you through a 90-day plan.</p>
</td></tr></table>
<p style="font-size:12px;color:#737373;line-height:1.5">You asked for this report on digitalryze.com. DigitalRyze · Ahmedabad · London</p>
</td></tr></table></body></html>`;
  const text = `Hi ${first}, your website analysis for ${a.domain} is ready.\n\n${tiles.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${d.headline ? `Biggest quick win: ${d.headline}\n\n` : ""}View your full report: ${link}\n\nReply to this email to book a free 30-minute call.\n\nDigitalRyze`;
  return sendEmail({ to: a.email, subject: `Your website analysis for ${a.domain} is ready`, html, text, replyTo: process.env.REPLY_TO || null });
}
