import { PRICING } from "../../shared/pricing.js";
import { BLOCKS, TEMPLATES } from "../../shared/catalog.js";
import { json } from "../_lib/http.js";

export async function onRequestGet() {
  return json({ pricing: PRICING, blocks: BLOCKS, layers: BLOCKS, templates: TEMPLATES });
}
