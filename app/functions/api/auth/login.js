import { hashPassword, timingSafeEqual } from "../../_lib/crypto.js";
import { error, json, readJson, assertSameOrigin, clientIp } from "../../_lib/http.js";
import { createSession, cookieHeader } from "../../_lib/session.js";
import { normalizeEmail, validEmail, validPassword } from "../../_lib/validate.js";
import { rateLimit } from "../../_lib/limits.js";

export async function onRequestPost({ request, env }) {
  if (!assertSameOrigin(request)) return error("Bad origin", 403);
  if (await rateLimit(env.DB, `login:${clientIp(request)}`, 10, 15 * 60 * 1000)) {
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
  if (!validEmail(email) || !validPassword(password)) return error("Email or password is incorrect.", 401);
  const user = await env.DB.prepare(
    "SELECT id, email, plan, password_hash, password_salt FROM users WHERE email = ?"
  ).bind(email).first();
  if (!user) return error("Email or password is incorrect.", 401);
  const hashed = await hashPassword(password, user.password_salt);
  if (!timingSafeEqual(hashed.hash, user.password_hash)) return error("Email or password is incorrect.", 401);
  const token = await createSession(env.DB, user.id);
  return json({ user: { id: user.id, email: user.email, plan: user.plan } }, 200, {
    "set-cookie": cookieHeader(request, token)
  });
}
