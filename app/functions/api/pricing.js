import { PRICING } from "../../shared/pricing.js";
import { LAYERS, TEMPLATES } from "../../shared/catalog.js";
import { json } from "../_lib/http.js";

export async function onRequestGet() {
  return json({ pricing: PRICING, layers: LAYERS, templates: TEMPLATES });
}
