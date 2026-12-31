import { assertSameOrigin, json } from "../../_lib/http.js";
import { cookieHeader, destroySession } from "../../_lib/session.js";

export async function onRequestPost({ request, env }) {
  if (!assertSameOrigin(request)) return json({ error: "Bad origin" }, 403);
  await destroySession(env.DB, request);
  return json({ ok: true }, 200, { "set-cookie": cookieHeader(request, "", true) });
}
