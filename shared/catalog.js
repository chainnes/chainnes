/** Launch blocks and tool templates. Data sources are free and keyless. */

export const BLOCKS = [
  { slug: "weather", name: "Weather", kind: "data", category: "Data", tier: "free", source: "Open-Meteo", summary: "Temperature, humidity, rain, wind, and sun for a place." },
  { slug: "air", name: "Air quality", kind: "data", category: "Data", tier: "free", source: "Open-Meteo Air Quality", summary: "PM2.5 readings for a place." },
  { slug: "satellite", name: "Map imagery", kind: "data", category: "Data", tier: "free", source: "NASA GIBS", summary: "True-color satellite imagery for a chosen date." },
  { slug: "pins", name: "Pins / CSV", kind: "data", category: "Data", tier: "free", source: "Your file", summary: "Places you paste as lat, lon, label." },
  { slug: "summary", name: "AI summary", kind: "process", category: "Process", tier: "free", source: "Workers AI", summary: "A short plain-language brief of the chain so far." },
  { slug: "threshold", name: "Rule / alert", kind: "process", category: "Process", tier: "free", source: "Chainnes", summary: "Fire an alert when a value crosses a limit." },
  { slug: "trend", name: "Average / trend", kind: "process", category: "Process", tier: "free", source: "Chainnes", summary: "Average and direction of the latest series." },
  { slug: "card", name: "Card", kind: "output", category: "Output", tier: "free", source: "Chainnes", summary: "A status card with the latest result." },
  { slug: "chart", name: "Chart", kind: "output", category: "Output", tier: "free", source: "Chainnes", summary: "A simple series chart." },
  { slug: "map", name: "Map", kind: "output", category: "Output", tier: "free", source: "OpenFreeMap", summary: "A live map of the place, imagery, and pins." },
  { slug: "share", name: "Public link", kind: "output", category: "Output", tier: "free", source: "Chainnes", summary: "A shareable page for the finished tool." },
  { slug: "embed", name: "Embed", kind: "output", category: "Output", tier: "free", source: "Chainnes", summary: "An iframe snippet for another site." },
  { slug: "email", name: "Email alert", kind: "output", category: "Output", tier: "free", source: "Resend", summary: "Send the alert by email when Resend is configured." }
];

export const LAYERS = BLOCKS;

export const TEMPLATES = [
  {
    slug: "barangay-heat",
    name: "Barangay heat alert",
    tier: "free",
    summary: "Manila weather, heat index over 40, alert card.",
    chain: ["weather", "threshold", "card"],
    chainLabel: "Weather → Heat rule → Card",
    example: "Manila weather → heat index > 40 → alert"
  },
  {
    slug: "air-quality",
    name: "Air quality checker",
    tier: "free",
    summary: "PM2.5, trend, and a live status chart.",
    chain: ["air", "trend", "chart"],
    chainLabel: "Air → Trend → Chart"
  },
  {
    slug: "garden-planner",
    name: "Garden & planting planner",
    tier: "free",
    summary: "Rain and sun, a planting rule, and an advice card.",
    chain: ["weather", "threshold", "card"],
    chainLabel: "Weather → Rain rule → Card"
  },
  {
    slug: "rain-flood",
    name: "Rain/flood watch",
    tier: "free",
    summary: "Rainfall totals, a rain chart, and a watch card.",
    chain: ["weather", "trend", "chart"],
    chainLabel: "Weather → Trend → Chart"
  },
  {
    slug: "green-space",
    name: "Green-space map",
    tier: "free",
    summary: "Satellite imagery, your pins, and a map.",
    chain: ["satellite", "pins", "map"],
    chainLabel: "Imagery → Pins → Map"
  },
  {
    slug: "ai-footprint",
    name: "AI Footprint Meter",
    tier: "free",
    summary: "Log your AI calls and estimate energy, water, and CO2e.",
    chain: ["pins", "trend", "card", "chart"],
    chainLabel: "AI log → Trend → Card"
  },
  {
    slug: "watershed-canopy",
    name: "Watershed & Canopy Watch",
    tier: "free",
    summary: "Satellite NDVI, a forest change rule, and a GIS map.",
    chain: ["satellite", "threshold", "map"],
    chainLabel: "Satellite NDVI → Forest change rule → GIS Map"
  },
  {
    slug: "solar-microgrid",
    name: "Solar & Microgrid Pulse",
    tier: "free",
    summary: "Irradiance, an efficiency rule, and a living wallpaper.",
    chain: ["weather", "threshold", "card"],
    chainLabel: "IoT inverter / irradiance → Efficiency rule → Wallpaper"
  }
];

export function blockBySlug(slug) {
  return BLOCKS.find((block) => block.slug === slug) || null;
}

export function layerBySlug(slug) {
  return blockBySlug(slug);
}

export function templateBySlug(slug) {
  return TEMPLATES.find((template) => template.slug === slug) || null;
}

export function templateTool(slug) {
  const place = { name: "Manila", lat: 14.5995, lon: 120.9842 };
  const base = {
    place,
    satelliteDate: "2026-11-01",
    pins: [],
    csv: "",
    usage: [],
    chain: []
  };
  if (slug === "barangay-heat") {
    return {
      ...base,
      chain: [
        { id: "1", type: "weather" },
        { id: "2", type: "threshold", field: "heatIndex", op: "gte", value: 40 },
        { id: "3", type: "card" }
      ]
    };
  }
  if (slug === "air-quality") {
    return {
      ...base,
      chain: [
        { id: "1", type: "air" },
        { id: "2", type: "trend", field: "pm25" },
        { id: "3", type: "chart" }
      ]
    };
  }
  if (slug === "garden-planner") {
    return {
      ...base,
      place: { name: "Los Baños", lat: 14.1699, lon: 121.2441 },
      chain: [
        { id: "1", type: "weather" },
        { id: "2", type: "threshold", field: "rain24", op: "lt", value: 4 },
        { id: "3", type: "card" }
      ]
    };
  }
  if (slug === "rain-flood") {
    return {
      ...base,
      place: { name: "Marikina", lat: 14.6507, lon: 121.1029 },
      chain: [
        { id: "1", type: "weather" },
        { id: "2", type: "trend", field: "rain" },
        { id: "3", type: "chart" },
        { id: "4", type: "card" }
      ]
    };
  }
  if (slug === "green-space") {
    return {
      ...base,
      place: { name: "Quezon City", lat: 14.676, lon: 121.0437 },
      pins: [
        { lat: 14.676, lon: 121.0437, label: "Park" },
        { lat: 14.653, lon: 121.068, label: "Tree row" }
      ],
      csv: "14.676,121.0437,Park\n14.653,121.068,Tree row",
      chain: [
        { id: "1", type: "satellite" },
        { id: "2", type: "pins" },
        { id: "3", type: "map" }
      ]
    };
  }
  if (slug === "watershed-canopy") {
    return {
      ...base,
      place: { name: "Marikina watershed", lat: 14.6507, lon: 121.1029 },
      chain: [
        { id: "1", type: "satellite" },
        { id: "2", type: "threshold", field: "rain24", op: "gte", value: 20 },
        { id: "3", type: "map" }
      ]
    };
  }
  if (slug === "solar-microgrid") {
    return {
      ...base,
      chain: [
        { id: "1", type: "weather" },
        { id: "2", type: "threshold", field: "radiation", op: "gte", value: 400 },
        { id: "3", type: "card" }
      ]
    };
  }
  if (slug === "ai-footprint") {
    return {
      ...base,
      usage: [
        { model: "gemini", inputTokens: 220, outputTokens: 180, calls: 4 },
        { model: "workers-ai", inputTokens: 160, outputTokens: 90, calls: 2 }
      ],
      csv: "gemini,220,180,4\nworkers-ai,160,90,2",
      chain: [
        { id: "1", type: "pins" },
        { id: "2", type: "trend", field: "energyWh" },
        { id: "3", type: "card" },
        { id: "4", type: "chart" }
      ]
    };
  }
  return {
    ...base,
    chain: [
      { id: "1", type: "weather" },
      { id: "2", type: "card" }
    ]
  };
}
