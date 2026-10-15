import "server-only";
import { getIntegrations } from "./integrations";

/** Sends through Resend when configured; otherwise logs (demo mode). */
export async function sendEmail(to: string, subject: string, html: string): Promise<{ sent: boolean; error?: string }> {
  const { resend } = await getIntegrations();
  if (!resend.apiKey) {
    console.info(`[email:demo] to=${to} subject="${subject}"`);
    return { sent: false };
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${resend.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: resend.from, to: [to], subject, html }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body?.message || `HTTP ${res.status}`);
    }
    return { sent: true };
  } catch (e) {
    console.warn("[email] send failed:", (e as Error).message);
    return { sent: false, error: (e as Error).message };
  }
}

export function emailLayout(title: string, body: string) {
  return `<div style="font-family:system-ui,sans-serif;background:#050505;color:#f4f3ee;padding:32px">
  <div style="max-width:480px;margin:auto;background:#111113;border-radius:20px;padding:28px">
  <p style="color:#3ee6a0;font-size:12px;letter-spacing:2px;text-transform:uppercase;margin:0 0 12px">Nivesh</p>
  <h1 style="font-size:22px;margin:0 0 16px">${title}</h1>
  <div style="color:#c9c8c3;font-size:15px;line-height:1.6">${body}</div></div></div>`;
}
