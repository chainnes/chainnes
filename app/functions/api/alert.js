import { assertSameOrigin, error, json, readJson } from "../_lib/http.js";
import { userFromRequest } from "../_lib/session.js";
import { rateLimit } from "../_lib/limits.js";
import { normalizeEmail, validEmail } from "../_lib/validate.js";

export async function onRequestPost({ request, env }) {
  if (!assertSameOrigin(request)) return error("Bad origin", 403);
  const user = await userFromRequest(env.DB, request);
  if (!user) return error("Log in required.", 401);
  if (!env.RESEND_API_KEY) return error("Email alerts are not configured.", 404);
  if (await rateLimit(env.DB, `alert:${user.id}`, 8, 15 * 60 * 1000)) {
    return error("Too many emails. Try again later.", 429);
  }
  let body;
  try {
    body = await readJson(request, 4000);
  } catch {
    return error("Invalid request");
  }
  const to = normalizeEmail(body.to || user.email);
  if (!validEmail(to)) return error("Enter a valid email.");
  const subject = String(body.subject || "Chainnes alert").trim().slice(0, 120);
  const text = String(body.text || "").trim().slice(0, 2000);
  if (!text) return error("Nothing to send.");
  const toolId = String(body.toolId || "tool").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40);
  const from = env.RESEND_FROM || "Chainnes <beth.t@example.com>";

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "content-type": "application/json",
      "Idempotency-Key": `tool-alert/${user.id}/${toolId}/${new Date().toISOString().slice(0, 13)}`
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject,
      text,
      html: `<p>${escapeHtml(text)}</p><p>This is a Chainnes tool alert. It is not an official warning.</p>`
    })
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) return error(payload.message || "Could not send email.", 502);
  return json({ ok: true, id: payload.id || null });
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
