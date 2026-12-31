import { randomToken } from "../../../_lib/crypto.js";
import { assertSameOrigin, error, json } from "../../../_lib/http.js";
import { userFromRequest } from "../../../_lib/session.js";
import { assertPublishQuota, recordUsage } from "../../../_lib/limits.js";

export async function onRequestPost({ request, env, params }) {
  if (!assertSameOrigin(request)) return error("Bad origin", 403);
  const user = await userFromRequest(env.DB, request);
  if (!user) return error("Log in required.", 401);
  const story = await env.DB.prepare("SELECT * FROM stories WHERE id = ? AND user_id = ?").bind(params.id, user.id).first();
  if (!story) return error("Story not found.", 404);
  if (!story.published) {
    const blocked = await assertPublishQuota(env.DB, user);
    if (blocked) return error(blocked, 402);
    await recordUsage(env.DB, user.id, "publish", story.id);
  }
  const shareId = story.share_id || randomToken(12);
  await env.DB.prepare(
    "UPDATE stories SET published = 1, share_id = ?, updated_at = ? WHERE id = ? AND user_id = ?"
  ).bind(shareId, new Date().toISOString(), story.id, user.id).run();
  return json({ shareId, url: `/s/${shareId}` });
}
