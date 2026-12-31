import { newId } from "../../_lib/crypto.js";
import { assertSameOrigin, error, json, readJson } from "../../_lib/http.js";
import { userFromRequest } from "../../_lib/session.js";
import { cleanStoryData, cleanTitle } from "../../_lib/validate.js";
import { templateBySlug, templateTool } from "../../../shared/catalog.js";
import { planFor } from "../../../shared/pricing.js";

const BLANK = templateTool("blank");

export async function onRequestGet({ request, env }) {
  const user = await userFromRequest(env.DB, request);
  if (!user) return error("Log in required.", 401);
  const rows = await env.DB.prepare(
    "SELECT id, title, published, share_id, updated_at FROM stories WHERE user_id = ? ORDER BY updated_at DESC"
  ).bind(user.id).all();
  return json({ stories: rows.results || [], tools: rows.results || [] });
}

export async function onRequestPost({ request, env }) {
  if (!assertSameOrigin(request)) return error("Bad origin", 403);
  const user = await userFromRequest(env.DB, request);
  if (!user) return error("Log in required.", 401);
  let body = {};
  try {
    body = await readJson(request, 180000);
  } catch {
    return error("Invalid request");
  }
  const title = cleanTitle(body.title || "Untitled tool");
  if (!title) return error("Give the tool a short title.");
  let data = body.data || BLANK;
  if (body.template) {
    const template = templateBySlug(body.template);
    if (!template) return error("Unknown template.");
    const plan = planFor(user.plan);
    if (!plan.templateIds.includes(template.slug)) return error("That template is part of Pro.", 402);
    data = templateTool(template.slug);
  }
  const packed = cleanStoryData(data);
  if (!packed) return error("Tool data is invalid.");
  const plan = planFor(user.plan);
  const used = chainTypes(data);
  const allowed = plan.blockIds || plan.layerIds || [];
  if (used.some((id) => !allowed.includes(id))) {
    return error("That block is part of Pro.", 402);
  }
  const id = newId();
  const now = new Date().toISOString();
  await env.DB.prepare(
    "INSERT INTO stories (id, user_id, title, data_json, published, created_at, updated_at) VALUES (?, ?, ?, ?, 0, ?, ?)"
  ).bind(id, user.id, title, packed, now, now).run();
  return json({ story: { id, title, data: JSON.parse(packed) }, tool: { id, title, data: JSON.parse(packed) } }, 201);
}

function chainTypes(data) {
  if (Array.isArray(data.chain)) return data.chain.map((block) => block.type).filter(Boolean);
  return Array.isArray(data.layers) ? data.layers : [];
}
