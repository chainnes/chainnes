/** Estimated AI footprint factors. All outputs are estimates, not meter readings. */

export const ECO_SOURCES = {
  google: {
    id: "google-2025",
    label: "Google median Gemini Apps text prompt, May 2025",
    citation: "Elsworth et al., Measuring the environmental impact of delivering AI at Google Scale, 2025. arXiv:2508.15734",
    url: "https://arxiv.org/abs/2508.15734",
    energyWh: 0.24,
    waterMl: 0.26,
    co2eG: 0.03
  },
  mistral: {
    id: "mistral-2025",
    label: "Mistral Large 2 typical 400-token response",
    citation: "Mistral AI, 2025 lifecycle assessment with ADEME and Carbone 4, as cited by Elsworth et al., 2025",
    url: "https://arxiv.org/abs/2508.15734",
    tokens: 400,
    co2eG: 1.14,
    waterMl: 45
  },
  li: {
    id: "li-2023",
    label: "GPT-3 medium request, U.S. average, Li et al.",
    citation: "Li, Yang, Islam, Ren. Making AI Less Thirsty. arXiv:2304.03271",
    url: "https://arxiv.org/abs/2304.03271",
    energyKwh: 0.004,
    waterMl: 16.9
  }
};

export const REFERENCE_TOKENS = 400;

export const MODEL_FAMILIES = {
  "workers-ai": { name: "Workers AI (estimate)", family: "google", size: "small" },
  gemini: { name: "Gemini-class", family: "google", size: "medium" },
  "mistral-large": { name: "Mistral Large 2", family: "mistral", size: "large" },
  "gpt-3": { name: "GPT-3-class", family: "li", size: "large" },
  other: { name: "Other / unknown", family: "google", size: "medium" }
};

const SIZE = { small: 0.45, medium: 1, large: 2.2 };

export function estimateTokens(text) {
  return Math.max(1, Math.ceil(String(text || "").length / 4));
}

export function estimateEco({ model = "workers-ai", inputTokens = 0, outputTokens = 0, calls = 1 } = {}) {
  const spec = MODEL_FAMILIES[model] || MODEL_FAMILIES.other;
  const tokens = Math.max(0, Number(inputTokens) || 0) + Math.max(0, Number(outputTokens) || 0);
  const n = Math.max(0, Number(calls) || 0);
  const scale = (tokens > 0 ? tokens / REFERENCE_TOKENS : 1) * SIZE[spec.size];
  let energyWh = 0;
  let waterMl = 0;
  let co2eG = 0;
  let source = ECO_SOURCES.google;

  if (spec.family === "mistral") {
    source = ECO_SOURCES.mistral;
    waterMl = ECO_SOURCES.mistral.waterMl * (tokens / REFERENCE_TOKENS) * n;
    co2eG = ECO_SOURCES.mistral.co2eG * (tokens / REFERENCE_TOKENS) * n;
    energyWh = ECO_SOURCES.google.energyWh * scale * n;
  } else if (spec.family === "li") {
    source = ECO_SOURCES.li;
    energyWh = ECO_SOURCES.li.energyKwh * 1000 * (tokens > 0 ? tokens / REFERENCE_TOKENS : 1) * n;
    waterMl = ECO_SOURCES.li.waterMl * (tokens > 0 ? tokens / REFERENCE_TOKENS : 1) * n;
    co2eG = ECO_SOURCES.google.co2eG * scale * n;
  } else {
    energyWh = ECO_SOURCES.google.energyWh * scale * n;
    waterMl = ECO_SOURCES.google.waterMl * scale * n;
    co2eG = ECO_SOURCES.google.co2eG * scale * n;
  }

  return {
    estimate: true,
    model,
    modelName: spec.name,
    inputTokens: Number(inputTokens) || 0,
    outputTokens: Number(outputTokens) || 0,
    calls: n,
    energyWh: round(energyWh),
    waterMl: round(waterMl),
    co2eG: round(co2eG),
    source
  };
}

export function sumEco(parts) {
  return (parts || []).reduce((acc, part) => ({
    estimate: true,
    energyWh: round(acc.energyWh + (part.energyWh || 0)),
    waterMl: round(acc.waterMl + (part.waterMl || 0)),
    co2eG: round(acc.co2eG + (part.co2eG || 0)),
    calls: acc.calls + (part.calls || 0)
  }), { estimate: true, energyWh: 0, waterMl: 0, co2eG: 0, calls: 0 });
}

export function formatEco(eco) {
  const item = eco || { energyWh: 0, waterMl: 0, co2eG: 0 };
  return `Estimate · ${item.energyWh} Wh · ${item.waterMl} mL · ${item.co2eG} g CO2e`;
}

function round(value) {
  return Math.round((Number(value) || 0) * 1000) / 1000;
}
