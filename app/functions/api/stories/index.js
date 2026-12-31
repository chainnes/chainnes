import { newId } from "../../_lib/crypto.js";
import { assertSameOrigin, error, json, readJson } from "../../_lib/http.js";
import { userFromRequest } from "../../_lib/session.js";
import { cleanStoryData, cleanTitle } from "../../_lib/validate.js";
import { templateBySlug } from "../../../shared/catalog.js";
import { planFor } from "../../../shared/pricing.js";

const BLANK = {
  center: [122.0, 12.2],
  zoom: 5.2,
  layers: ["temperature", "wind"],
  drawings: [],
  steps: [
    {
      id: "step-1",
      title: "Philippines",
      caption: "Start over the islands.",
      camera: { center: [122.0, 12.2], zoom: 5.2, pitch: 0, bearing: 0 }
    }
  ]
};

export async function onRequestGet({ request, env }) {
  const user = await userFromRequest(env.DB, request);
  if (!user) return error("Log in required.", 401);
  const rows = await env.DB.prepare(
    "SELECT id, title, published, share_id, updated_at FROM stories WHERE user_id = ? ORDER BY updated_at DESC"
  ).bind(user.id).all();
  return json({ stories: rows.results || [] });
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
  const title = cleanTitle(body.title || "Untitled story");
  if (!title) return error("Give the story a short title.");
  let data = body.data || BLANK;
  if (body.template) {
    const template = templateBySlug(body.template);
    if (!template) return error("Unknown template.");
    const plan = planFor(user.plan);
    if (!plan.templateIds.includes(template.slug)) return error("That template is part of Pro.", 402);
    data = templateStory(template.slug);
  }
  const packed = cleanStoryData(data);
  if (!packed) return error("Story data is invalid.");
  const plan = planFor(user.plan);
  const usedLayers = Array.isArray(data.layers) ? data.layers : [];
  if (usedLayers.some((id) => !plan.layerIds.includes(id))) {
    return error("That layer is part of Pro.", 402);
  }
  const id = newId();
  const now = new Date().toISOString();
  await env.DB.prepare(
    "INSERT INTO stories (id, user_id, title, data_json, published, created_at, updated_at) VALUES (?, ?, ?, ?, 0, ?, ?)"
  ).bind(id, user.id, title, packed, now, now).run();
  return json({ story: { id, title, data: JSON.parse(packed) } }, 201);
}

function templateStory(slug) {
  const common = { drawings: [], layers: [] };
  if (slug === "manila-air") {
    return {
      ...common,
      center: [121.0, 14.6],
      zoom: 10,
      layers: ["pm25", "temperature"],
      steps: [
        { id: "a", title: "Metro Manila", caption: "A week of fine particles over the metro.", camera: { center: [121.0, 14.6], zoom: 10, pitch: 0, bearing: 0 } },
        { id: "b", title: "Bay edge", caption: "Move toward Manila Bay.", camera: { center: [120.95, 14.55], zoom: 11, pitch: 20, bearing: -12 } }
      ]
    };
  }
  if (slug === "province-rain") {
    return {
      ...common,
      center: [121.4, 14.2],
      zoom: 9,
      layers: ["rain", "wind"],
      steps: [
        { id: "a", title: "Laguna", caption: "Rain and wind over the province.", camera: { center: [121.4, 14.2], zoom: 9, pitch: 0, bearing: 0 } }
      ]
    };
  }
  if (slug === "typhoon-path") {
    return {
      ...common,
      center: [126.5, 13.5],
      zoom: 5.4,
      layers: ["wind", "rain", "satellite"],
      steps: [
        { id: "a", title: "Open sea", caption: "Start east of the islands.", camera: { center: [128.2, 12.4], zoom: 5, pitch: 0, bearing: 0 } },
        { id: "b", title: "Approach", caption: "Follow the sample track west.", camera: { center: [125.4, 13.6], zoom: 5.6, pitch: 15, bearing: -20 } },
        { id: "c", title: "Landfall view", caption: "Hold over the eastern coast.", camera: { center: [124.0, 14.2], zoom: 6.2, pitch: 25, bearing: -8 } }
      ]
    };
  }
  return {
    ...common,
    center: [118.7, 9.9],
    zoom: 8.5,
    layers: ["satellite", "terrain"],
    steps: [
      { id: "a", title: "Palawan forest", caption: "True-color cover over the forested ridge.", camera: { center: [118.7, 9.9], zoom: 8.5, pitch: 30, bearing: 10 } }
    ]
  };
}
