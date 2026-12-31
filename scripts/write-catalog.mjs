import { writeFileSync } from "node:fs";
import { BLOCKS, TEMPLATES } from "../shared/catalog.js";

const catalog = {
  blocks: BLOCKS.map(({ slug, name, kind, category, summary }) => ({ slug, name, kind, category, summary })),
  layers: BLOCKS.map(({ slug, name, category }) => ({ slug, name, category })),
  templates: TEMPLATES.map(({ slug, name, tier, summary, chain, chainLabel, example }) => ({
    slug,
    name,
    tier: tier === "pro" ? "Pro" : "Free",
    summary,
    chain,
    chainLabel,
    example
  }))
};

writeFileSync(new URL("../public/assets/js/catalog.json", import.meta.url), JSON.stringify(catalog, null, 2) + "\n");
