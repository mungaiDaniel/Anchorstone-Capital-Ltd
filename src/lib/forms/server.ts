import { headers } from "next/headers";
import { siteConfig } from "@/content/site";
import { EMAIL_LOGO_BASE64 } from "./emailLogo";

/** Best-effort client IP for rate limiting (Vercel sets x-forwarded-for). */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

/* Basic in-memory rate limit. Per server instance only — fine as a first line of defence;
   move to a shared store (e.g. Upstash/Vercel KV) if abuse appears. */
const hits = new Map<string, number[]>();

export function rateLimited(key: string, limit = 5, windowMs = 10 * 60 * 1000): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (v.every((t) => now - t >= windowMs)) hits.delete(k);
  return false;
}

export type SendResult = { ok: true } | { ok: false };

/**
 * Emails the Anchorstone inbox through Resend's REST API.
 * Env: RESEND_API_KEY (required in production), RESEND_FROM (optional, a verified sender).
 * With no key: the submission is logged and treated as sent in development only.
 */
export interface Attachment {
  filename: string;
  /** base64 */
  content: string;
}


const esc = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Turns the plain-text summary (title, "Label:  value" rows, ALL-CAPS section headings, free-text
 * blocks) into a branded HTML email. The plain text is still sent alongside as a fallback.
 */
function toHtml(text: string): string {
  const lines = text.split("\n");
  const title = esc((lines.shift() ?? "").replace(/\s{2,}/g, " "));
  const rows: string[] = [];
  let block: string[] | null = null;
  const flush = () => {
    if (block && block.some((l) => l.trim())) {
      rows.push(
        `<tr><td colspan="2" style="padding:14px 18px;background:#f4f6ff;border-radius:8px;color:#12163f;font-size:15px;line-height:1.55;white-space:pre-wrap">${esc(block.join("\n").trim())}</td></tr>`,
      );
    }
    block = null;
  };
  for (const line of lines) {
    if (block) {
      block.push(line);
      continue;
    }
    const t = line.trim();
    if (!t) continue;
    if (/^[A-Z][A-Z ]+$/.test(t)) {
      rows.push(`<tr><td colspan="2" style="padding:18px 0 6px;color:#1c24a0;font-size:12px;font-weight:700;letter-spacing:1.5px">${esc(t)}</td></tr>`);
      continue;
    }
    const m = t.match(/^([^:]{2,30}):\s*(.*)$/);
    if (m && m[2] === "" && /message|note/i.test(m[1])) {
      rows.push(`<tr><td colspan="2" style="padding:18px 0 6px;color:#1c24a0;font-size:12px;font-weight:700;letter-spacing:1.5px">${esc(m[1].toUpperCase())}</td></tr>`);
      block = [];
      continue;
    }
    if (m) {
      const value = m[2] || "—";
      const link = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
        ? `<a href="mailto:${esc(value)}" style="color:#1c24a0;text-decoration:none">${esc(value)}</a>`
        : /^\+?[\d ]{9,}$/.test(value)
          ? `<a href="tel:${esc(value.replace(/\s/g, ""))}" style="color:#1c24a0;text-decoration:none">${esc(value)}</a>`
          : esc(value);
      rows.push(
        `<tr><td style="padding:9px 14px 9px 0;color:#6e7395;font-size:13px;width:150px;vertical-align:top;border-bottom:1px solid #e6e9f7">${esc(m[1])}</td><td style="padding:9px 0;color:#12163f;font-size:15px;font-weight:600;border-bottom:1px solid #e6e9f7">${link}</td></tr>`,
      );
    } else {
      rows.push(`<tr><td colspan="2" style="padding:10px 0;color:#3d4163;font-size:14px">${esc(t)}</td></tr>`);
    }
  }
  flush();
  return `<!doctype html><html><body style="margin:0;padding:24px;background:#eef0fa;font-family:Segoe UI,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden">
<tr><td style="background:#0b1050;padding:22px 26px;text-align:left"><img src="cid:anchorstone-logo" alt="Anchorstone Capital Ltd" width="150" style="display:block;border:0;width:150px;height:auto;margin-bottom:8px"><div style="color:#aeb4f0;font-size:12px;letter-spacing:.4px">Your Partner to Prosperity</div></td></tr>
<tr><td style="padding:24px 26px 8px"><div style="color:#12163f;font-size:20px;font-weight:700;line-height:1.3">${title}</div></td></tr>
<tr><td style="padding:0 26px 24px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows.join("")}</table></td></tr>
<tr><td style="background:#f4f6ff;padding:14px 26px;color:#6e7395;font-size:12px">Sent from the Anchorstone website form. Reply to this email to answer the client directly (when they gave an email address).</td></tr>
</table></body></html>`;
}

/** A bare RESEND_FROM address (no display name) is replaced by a named default so mail clients show a clean sender. */
function fromAddress(): string {
  const configured = process.env.RESEND_FROM?.trim();
  if (configured && configured.includes("<")) return configured;
  return `Anchorstone Capital Website <${siteConfig.contact.email.address}>`;
}

export async function sendToInbox({
  subject,
  text,
  replyTo,
  to = siteConfig.contact.email.address,
  attachments,
}: {
  subject: string;
  text: string;
  replyTo?: string;
  to?: string;
  attachments?: Attachment[];
}): Promise<SendResult> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[email] RESEND_API_KEY not set — logging instead of sending.\nSubject: ${subject}\n${text}`);
      return { ok: true };
    }
    console.error("[email] RESEND_API_KEY is not set; submission could not be sent.");
    return { ok: false };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: fromAddress(),
        to: [to],
        subject,
        text,
        html: toHtml(text),
        ...(replyTo ? { reply_to: replyTo } : {}),
        // The logo travels inside the email (cid:), so it shows without "download pictures".
        attachments: [
          { filename: "anchorstone-logo.png", content: EMAIL_LOGO_BASE64, content_id: "anchorstone-logo" },
          ...(attachments ?? []),
        ],
      }),
    });
    if (!res.ok) {
      console.error(`[email] Resend responded ${res.status}: ${await res.text()}`);
      return { ok: false };
    }
    return { ok: true };
  } catch (err) {
    console.error("[email] Resend request failed", err);
    return { ok: false };
  }
}
