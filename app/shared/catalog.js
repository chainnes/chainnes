/** Launch layers and story templates. Data sources are free and keyless. */
export const LAYERS = [
  {
    slug: "temperature",
    name: "Temperature",
    category: "Weather & Climate",
    tier: "free",
    source: "Open-Meteo",
    summary: "Current air temperature for places across the Philippines.",
    controls: ["opacity", "units"]
  },
  {
    slug: "wind",
    name: "Wind",
    category: "Weather & Climate",
    tier: "free",
    source: "Open-Meteo",
    summary: "Live wind speed and direction, drawn as moving particles.",
    controls: ["opacity", "speed"]
  },
  {
    slug: "rain",
    name: "Rain",
    category: "Weather & Climate",
    tier: "free",
    source: "Open-Meteo",
    summary: "Current precipitation, shown as a rain field over the map.",
    controls: ["opacity", "speed"]
  },
  {
    slug: "satellite",
    name: "Satellite true color",
    category: "Land & Nature",
    tier: "free",
    source: "NASA GIBS",
    summary: "VIIRS true-color imagery for a chosen date.",
    controls: ["opacity", "date"]
  },
  {
    slug: "terrain",
    name: "Terrain contours",
    category: "Land & Nature",
    tier: "pro",
    source: "Mapzen / AWS elevation tiles",
    summary: "Elevation shading and contour-style terrain.",
    controls: ["opacity"]
  },
  {
    slug: "pm25",
    name: "PM2.5 air quality",
    category: "Air & Water",
    tier: "free",
    source: "Open-Meteo Air Quality",
    summary: "Fine-particle readings for a week of air over a city.",
    controls: ["opacity", "timeRange"]
  },
  {
    slug: "drawings",
    name: "Points and areas",
    category: "Air & Water",
    tier: "free",
    source: "Drawn in the editor",
    summary: "Labeled points and areas you place on the map.",
    controls: ["color", "opacity"]
  }
];

export const TEMPLATES = [
  {
    slug: "manila-air",
    name: "A week of air in Metro Manila",
    tier: "free",
    summary: "Seven days of PM2.5 over Metro Manila, stepped day by day.",
    layerIds: ["pm25", "temperature"]
  },
  {
    slug: "province-rain",
    name: "Rainfall over a province",
    tier: "free",
    summary: "Current rain and wind over Laguna, with a short camera path.",
    layerIds: ["rain", "wind"]
  },
  {
    slug: "typhoon-path",
    name: "Typhoon path story",
    tier: "pro",
    summary: "A wind-and-rain story that flies along a sample storm track in the Philippine Sea.",
    layerIds: ["wind", "rain", "satellite"]
  },
  {
    slug: "tree-cover",
    name: "Forest and tree cover",
    tier: "pro",
    summary: "Satellite true color over Palawan forest, with a terrain underlay.",
    layerIds: ["satellite", "terrain"]
  }
];

export function layerBySlug(slug) {
  return LAYERS.find((layer) => layer.slug === slug) || null;
}

export function templateBySlug(slug) {
  return TEMPLATES.find((template) => template.slug === slug) || null;
}
