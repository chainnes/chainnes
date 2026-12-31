import { error, json, readJson, clientIp } from "../_lib/http.js";
import { normalizeEmail, validEmail } from "../_lib/validate.js";
import { rateLimit } from "../_lib/limits.js";

const ALLOWED = new Set([
  "https://chainnes.com",
  "https://www.chainnes.com",
  "https://app.chainnes.com"
]);

function cors(request) {
  const origin = request.headers.get("origin") || "";
  const headers = {
    "access-control-allow-methods": "POST, OPTIONS",
    "access-control-allow-headers": "content-type",
    "access-control-max-age": "86400"
  };
  if (ALLOWED.has(origin) || origin.startsWith("http://127.0.0.1") || origin.startsWith("http://localhost")) {
    headers["access-control-allow-origin"] = origin;
  }
  return headers;
}

export async function onRequestOptions({ request }) {
  return new Response(null, { status: 204, headers: cors(request) });
}

export async function onRequestPost({ request, env }) {
  const headers = cors(request);
  if (await rateLimit(env.DB, `news:${clientIp(request)}`, 8, 15 * 60 * 1000)) {
    return json({ error: "Too many attempts. Try again later." }, 429, headers);
  }
  let body;
  try {
    body = await readJson(request, 2000);
  } catch {
    return json({ error: "Invalid request" }, 400, headers);
  }
  const email = normalizeEmail(body.email);
  if (!validEmail(email)) return json({ error: "Enter a valid email." }, 400, headers);
  await env.DB.prepare(
    "INSERT INTO newsletter_signups (email, source, created_at) VALUES (?, ?, ?) ON CONFLICT(email) DO NOTHING"
  ).bind(email, "chainnes.com", new Date().toISOString()).run();
  return json({ ok: true }, 200, headers);
}
