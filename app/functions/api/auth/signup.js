import { hashPassword, newId } from "../../_lib/crypto.js";
import { error, json, readJson, assertSameOrigin, clientIp } from "../../_lib/http.js";
import { createSession, cookieHeader } from "../../_lib/session.js";
import { normalizeEmail, validEmail, validPassword } from "../../_lib/validate.js";
import { rateLimit } from "../../_lib/limits.js";

export async function onRequestPost({ request, env }) {
  if (!assertSameOrigin(request)) return error("Bad origin", 403);
  if (await rateLimit(env.DB, `signup:${clientIp(request)}`, 8, 15 * 60 * 1000)) {
    return error("Too many attempts. Try again later.", 429);
  }
  let body;
  try {
    body = await readJson(request, 4000);
  } catch {
    return error("Invalid request");
  }
  const email = normalizeEmail(body.email);
  const password = body.password;
  if (!validEmail(email) || !validPassword(password)) {
    return error("Use a valid email and a password of at least 8 characters.");
  }
  const existing = await env.DB.prepare("SELECT id FROM users WHERE email = ?").bind(email).first();
  if (existing) return error("An account with that email already exists.", 409);
  const hashed = await hashPassword(password);
  const id = newId();
  await env.DB.prepare(
    "INSERT INTO users (id, email, password_hash, password_salt, plan, created_at) VALUES (?, ?, ?, ?, 'free', ?)"
  ).bind(id, email, hashed.hash, hashed.salt, new Date().toISOString()).run();
  const token = await createSession(env.DB, id);
  return json({ user: { id, email, plan: "free" } }, 201, { "set-cookie": cookieHeader(request, token) });
}
