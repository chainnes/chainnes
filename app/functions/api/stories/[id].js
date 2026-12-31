import { newId } from "../../_lib/crypto.js";
import { assertSameOrigin, error, json, readJson } from "../../_lib/http.js";
import { userFromRequest } from "../../_lib/session.js";
import { cleanStoryData, cleanTitle } from "../../_lib/validate.js";
import { planFor } from "../../../shared/pricing.js";

async function owned(db, userId, id) {
  return db.prepare("SELECT * FROM stories WHERE id = ? AND user_id = ?").bind(id, userId).first();
}

export async function onRequestGet({ request, env, params }) {
  const user = await userFromRequest(env.DB, request);
  if (!user) return error("Log in required.", 401);
  const story = await owned(env.DB, user.id, params.id);
  if (!story) return error("Story not found.", 404);
  return json({
    story: {
      id: story.id,
      title: story.title,
      published: !!story.published,
      shareId: story.share_id,
      data: JSON.parse(story.data_json),
      updatedAt: story.updated_at
    }
  });
}

export async function onRequestPatch({ request, env, params }) {
  if (!assertSameOrigin(request)) return error("Bad origin", 403);
  const user = await userFromRequest(env.DB, request);
  if (!user) return error("Log in required.", 401);
  const story = await owned(env.DB, user.id, params.id);
  if (!story) return error("Story not found.", 404);
  let body;
  try {
    body = await readJson(request, 180000);
  } catch {
    return error("Invalid request");
  }
  const title = body.title == null ? story.title : cleanTitle(body.title);
  if (!title) return error("Give the story a short title.");
  const packed = body.data == null ? story.data_json : cleanStoryData(body.data);
  if (!packed) return error("Story data is invalid.");
  if (body.data && Array.isArray(body.data.layers)) {
    const plan = planFor(user.plan);
    if (body.data.layers.some((id) => !plan.layerIds.includes(id))) {
      return error("That layer is part of Pro.", 402);
    }
  }
  await env.DB.prepare(
    "UPDATE stories SET title = ?, data_json = ?, updated_at = ? WHERE id = ? AND user_id = ?"
  ).bind(title, packed, new Date().toISOString(), params.id, user.id).run();
  return json({ ok: true });
}

export async function onRequestDelete({ request, env, params }) {
  if (!assertSameOrigin(request)) return error("Bad origin", 403);
  const user = await userFromRequest(env.DB, request);
  if (!user) return error("Log in required.", 401);
  const story = await owned(env.DB, user.id, params.id);
  if (!story) return error("Story not found.", 404);
  await env.DB.prepare("DELETE FROM stories WHERE id = ? AND user_id = ?").bind(params.id, user.id).run();
  return json({ ok: true });
}

export async function onRequestPost({ request, env, params }) {
  if (!assertSameOrigin(request)) return error("Bad origin", 403);
  const user = await userFromRequest(env.DB, request);
  if (!user) return error("Log in required.", 401);
  const url = new URL(request.url);
  if (!url.searchParams.has("duplicate")) return error("Unsupported action.", 405);
  const story = await owned(env.DB, user.id, params.id);
  if (!story) return error("Story not found.", 404);
  const id = newId();
  const now = new Date().toISOString();
  const title = cleanTitle(`${story.title} copy`) || "Untitled story";
  await env.DB.prepare(
    "INSERT INTO stories (id, user_id, title, data_json, published, created_at, updated_at) VALUES (?, ?, ?, ?, 0, ?, ?)"
  ).bind(id, user.id, title, story.data_json, now, now).run();
  return json({ story: { id, title } }, 201);
}
