import { assertSameOrigin, error, json, readJson } from "../_lib/http.js";
import { userFromRequest } from "../_lib/session.js";

export async function onRequestPost({ request, env }) {
  if (!assertSameOrigin(request)) return error("Bad origin", 403);
  const user = await userFromRequest(env.DB, request);
  if (!user) return error("Log in to join the Pro waitlist.", 401);
  let body = {};
  try {
    body = await readJson(request, 2000);
  } catch {
    return error("Invalid request");
  }
  const interval = body.interval === "yearly" ? "yearly" : "monthly";
  await env.DB.prepare(
    `INSERT INTO pro_waitlist (user_id, email, interval, created_at) VALUES (?, ?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET interval = excluded.interval`
  ).bind(user.id, user.email, interval, new Date().toISOString()).run();
  return json({ ok: true, interval });
}
