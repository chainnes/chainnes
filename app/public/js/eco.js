window.ChainnesEco = (function () {
  const REFERENCE_TOKENS = 400;
  const SIZE = { small: 0.45, medium: 1, large: 2.2 };
  const GOOGLE = { energyWh: 0.24, waterMl: 0.26, co2eG: 0.03 };
  const MISTRAL = { waterMl: 45, co2eG: 1.14 };
  const LI = { energyWh: 4, waterMl: 16.9 };
  const FAMILIES = {
    "workers-ai": { name: "Workers AI (estimate)", family: "google", size: "small" },
    gemini: { name: "Gemini-class", family: "google", size: "medium" },
    "mistral-large": { name: "Mistral Large 2", family: "mistral", size: "large" },
    "gpt-3": { name: "GPT-3-class", family: "li", size: "large" },
    other: { name: "Other / unknown", family: "google", size: "medium" }
  };

  function round(value) {
    return Math.round((Number(value) || 0) * 1000) / 1000;
  }

  function estimateTokens(text) {
    return Math.max(1, Math.ceil(String(text || "").length / 4));
  }

  function estimateEco(opts) {
    const model = (opts && opts.model) || "workers-ai";
    const spec = FAMILIES[model] || FAMILIES.other;
    const inputTokens = Number(opts && opts.inputTokens) || 0;
    const outputTokens = Number(opts && opts.outputTokens) || 0;
    const tokens = inputTokens + outputTokens;
    const calls = Math.max(0, Number(opts && opts.calls) || 0);
    const scale = (tokens > 0 ? tokens / REFERENCE_TOKENS : 1) * SIZE[spec.size];
    let energyWh = 0;
    let waterMl = 0;
    let co2eG = 0;
    if (spec.family === "mistral") {
      waterMl = MISTRAL.waterMl * (tokens / REFERENCE_TOKENS) * calls;
      co2eG = MISTRAL.co2eG * (tokens / REFERENCE_TOKENS) * calls;
      energyWh = GOOGLE.energyWh * scale * calls;
    } else if (spec.family === "li") {
      energyWh = LI.energyWh * (tokens > 0 ? tokens / REFERENCE_TOKENS : 1) * calls;
      waterMl = LI.waterMl * (tokens > 0 ? tokens / REFERENCE_TOKENS : 1) * calls;
      co2eG = GOOGLE.co2eG * scale * calls;
    } else {
      energyWh = GOOGLE.energyWh * scale * calls;
      waterMl = GOOGLE.waterMl * scale * calls;
      co2eG = GOOGLE.co2eG * scale * calls;
    }
    return {
      estimate: true,
      model,
      modelName: spec.name,
      inputTokens,
      outputTokens,
      calls,
      energyWh: round(energyWh),
      waterMl: round(waterMl),
      co2eG: round(co2eG)
    };
  }

  function sumEco(parts) {
    return (parts || []).reduce((acc, part) => ({
      estimate: true,
      energyWh: round(acc.energyWh + (part.energyWh || 0)),
      waterMl: round(acc.waterMl + (part.waterMl || 0)),
      co2eG: round(acc.co2eG + (part.co2eG || 0)),
      calls: acc.calls + (part.calls || 0)
    }), { estimate: true, energyWh: 0, waterMl: 0, co2eG: 0, calls: 0 });
  }

  function formatEco(eco) {
    const item = eco || { energyWh: 0, waterMl: 0, co2eG: 0 };
    return "Estimate · " + item.energyWh + " Wh · " + item.waterMl + " mL · " + item.co2eG + " g CO2e";
  }

  function badge(eco) {
    return '<p class="eco-badge" title="Estimated AI footprint, not a meter reading">' + formatEco(eco) + "</p>";
  }

  return { estimateEco, estimateTokens, sumEco, formatEco, badge, FAMILIES };
})();
