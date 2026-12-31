import { assertSameOrigin, error, json } from "../../../_lib/http.js";
import { userFromRequest } from "../../../_lib/session.js";
import { assertPublishQuota, recordUsage } from "../../../_lib/limits.js";

export async function onRequestPost({ request, env, params }) {
  if (!assertSameOrigin(request)) return error("Bad origin", 403);
  const user = await userFromRequest(env.DB, request);
  if (!user) return error("Log in required.", 401);
  const story = await env.DB.prepare("SELECT * FROM stories WHERE id = ? AND user_id = ?").bind(params.id, user.id).first();
  if (!story) return error("Story not found.", 404);
  const blocked = await assertPublishQuota(env.DB, user);
  if (blocked) return error(blocked, 402);
  await recordUsage(env.DB, user.id, "export", story.id);
  return json({
    title: story.title,
    data: JSON.parse(story.data_json),
    embed: story.share_id
      ? `<iframe src="https://app.chainnes.com/s/${story.share_id}" title="${story.title}" style="width:100%;height:480px;border:0"></iframe>`
      : null
  });
}
