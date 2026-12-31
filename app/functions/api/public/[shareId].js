import { error, json } from "../../_lib/http.js";

export async function onRequestGet({ env, params }) {
  const story = await env.DB.prepare(
    "SELECT title, data_json, share_id FROM stories WHERE share_id = ? AND published = 1"
  ).bind(params.shareId).first();
  if (!story) return error("Story not found.", 404);
  return json({ title: story.title, shareId: story.share_id, data: JSON.parse(story.data_json) });
}
