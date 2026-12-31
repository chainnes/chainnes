window.ChainnesChain = (function () {
  function heatIndexC(tempC, rh) {
    const T = tempC * 9 / 5 + 32;
    if (T < 80) return tempC;
    const hi = -42.379 + 2.04901523 * T + 10.14333127 * rh - 0.22475541 * T * rh
      - 0.00683783 * T * T - 0.05481717 * rh * rh + 0.00122874 * T * T * rh
      + 0.00085282 * T * rh * rh - 0.00000199 * T * T * rh * rh;
    return (hi - 32) * 5 / 9;
  }

  function parsePins(csv) {
    return String(csv || "").split(/\n+/).map((line) => line.trim()).filter(Boolean).map((line) => {
      const parts = line.split(",").map((part) => part.trim());
      if (parts.length >= 4 && Number.isNaN(Number(parts[0]))) {
        return { model: parts[0], inputTokens: Number(parts[1]) || 0, outputTokens: Number(parts[2]) || 0, calls: Number(parts[3]) || 1 };
      }
      return { lat: Number(parts[0]), lon: Number(parts[1]), label: parts[2] || "Pin" };
    }).filter((row) => row.model || (Number.isFinite(row.lat) && Number.isFinite(row.lon)));
  }

  async function fetchWeather(place) {
    const url = "https://api.open-meteo.com/v1/forecast?latitude=" + place.lat + "&longitude=" + place.lon
      + "&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,shortwave_radiation"
      + "&hourly=temperature_2m,relative_humidity_2m,precipitation,shortwave_radiation&forecast_days=2";
    const data = await fetch(url).then((r) => r.json());
    const current = data.current || {};
    const rainHours = (data.hourly && data.hourly.precipitation) || [];
    const rain24 = rainHours.slice(0, 24).reduce((sum, value) => sum + (Number(value) || 0), 0);
    const temp = Number(current.temperature_2m);
    const rh = Number(current.relative_humidity_2m);
    return {
      temperature: temp,
      humidity: rh,
      heatIndex: heatIndexC(temp, rh),
      rain: Number(current.precipitation) || 0,
      rain24,
      wind: Number(current.wind_speed_10m) || 0,
      radiation: Number(current.shortwave_radiation) || 0,
      series: {
        temperature: (data.hourly && data.hourly.temperature_2m) || [],
        rain: rainHours,
        radiation: (data.hourly && data.hourly.shortwave_radiation) || []
      }
    };
  }

  async function fetchAir(place) {
    const url = "https://air-quality-api.open-meteo.com/v1/air-quality?latitude=" + place.lat + "&longitude=" + place.lon
      + "&current=pm2_5&hourly=pm2_5&forecast_days=2";
    const data = await fetch(url).then((r) => r.json());
    return {
      pm25: Number(data.current && data.current.pm2_5) || 0,
      series: { pm25: (data.hourly && data.hourly.pm2_5) || [] }
    };
  }

  function compare(left, op, right) {
    if (op === "gt") return left > right;
    if (op === "lt") return left < right;
    if (op === "lte") return left <= right;
    return left >= right;
  }

  function trendOf(series) {
    const values = (series || []).map(Number).filter((n) => Number.isFinite(n));
    if (!values.length) return { avg: 0, direction: "flat", latest: 0 };
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    const latest = values[Math.min(values.length, 24) - 1];
    const first = values[0];
    const direction = latest > first + 0.4 ? "rising" : latest < first - 0.4 ? "falling" : "flat";
    return { avg: Math.round(avg * 10) / 10, direction, latest: Math.round(latest * 10) / 10 };
  }

  async function run(tool, options) {
    const data = tool || {};
    const place = data.place || { name: "Manila", lat: 14.5995, lon: 120.9842 };
    const chain = data.chain || [];
    const pins = (data.pins && data.pins.length) ? data.pins : parsePins(data.csv).filter((row) => row.lat);
    const usageRows = (data.usage && data.usage.length) ? data.usage : parsePins(data.csv).filter((row) => row.model);
    const state = {
      place,
      weather: null,
      air: null,
      pins,
      usage: usageRows,
      alert: null,
      trend: null,
      summary: "",
      series: [],
      outputs: [],
      ecoParts: [],
      notes: []
    };

    for (const block of chain) {
      if (block.type === "weather") state.weather = await fetchWeather(place);
      if (block.type === "air") state.air = await fetchAir(place);
      if (block.type === "satellite") state.satelliteDate = data.satelliteDate || "2026-11-01";
      if (block.type === "pins") {
        if (usageRows.length && !pins.length) state.notes.push(usageRows.length + " AI log rows");
        else state.notes.push(pins.length + " pins");
      }
      if (block.type === "threshold") {
        const field = block.field || "heatIndex";
        const value = fieldValue(state, field);
        const limit = Number(block.value);
        const fired = compare(value, block.op || "gte", limit);
        state.alert = { field, value: round(value), limit, fired, label: fired ? "Alert" : "Clear" };
      }
      if (block.type === "trend") {
        const field = block.field || "temperature";
        const series = seriesFor(state, field);
        state.trend = trendOf(series);
        state.series = series.slice(0, 24);
      }
      if (block.type === "summary") {
        const prompt = brief(state);
        if (options && options.summarize) {
          const result = await options.summarize(prompt);
          state.summary = result.summary;
          if (result.eco) state.ecoParts.push(result.eco);
        } else {
          state.summary = prompt;
        }
      }
      if (block.type === "card" || block.type === "chart" || block.type === "map" || block.type === "share" || block.type === "embed" || block.type === "email") {
        state.outputs.push(block.type);
      }
    }

    if (usageRows.length) {
      usageRows.forEach((row) => {
        state.ecoParts.push(window.ChainnesEco.estimateEco(row));
      });
    }

    const eco = window.ChainnesEco.sumEco(state.ecoParts);
    return { state, eco, headline: headline(state) };
  }

  function fieldValue(state, field) {
    if (state.weather && state.weather[field] != null) return Number(state.weather[field]);
    if (state.air && state.air[field] != null) return Number(state.air[field]);
    if (field === "energyWh" && state.usage.length) {
      return window.ChainnesEco.sumEco(state.usage.map((row) => window.ChainnesEco.estimateEco(row))).energyWh;
    }
    return 0;
  }

  function seriesFor(state, field) {
    if (field === "energyWh") {
      return state.usage.map((row) => window.ChainnesEco.estimateEco(row).energyWh);
    }
    if (state.weather && state.weather.series && state.weather.series[field]) return state.weather.series[field];
    if (state.air && state.air.series && state.air.series[field]) return state.air.series[field];
    return [];
  }

  function brief(state) {
    const bits = [state.place.name];
    if (state.weather) bits.push("Heat index " + round(state.weather.heatIndex) + " C, rain next 24h " + round(state.weather.rain24) + " mm.");
    if (state.air) bits.push("PM2.5 " + round(state.air.pm25) + ".");
    if (state.alert) bits.push(state.alert.label + " at " + state.alert.value + ".");
    if (state.trend) bits.push("Trend " + state.trend.direction + ", average " + state.trend.avg + ".");
    return bits.join(" ");
  }

  function headline(state) {
    if (state.alert && state.alert.field === "rain24") {
      return state.alert.fired ? "Planting window · rain next 24h " + state.alert.value + " mm" : "Wait · rain next 24h " + state.alert.value + " mm";
    }
    if (state.alert) return state.alert.label + " · " + state.alert.field + " " + state.alert.value;
    if (state.air) return "PM2.5 " + round(state.air.pm25);
    if (state.weather) return round(state.weather.temperature) + " C in " + state.place.name;
    if (state.usage.length) return state.usage.length + " AI log rows";
    if (state.pins.length) return state.pins.length + " pins";
    return "Chain ready";
  }

  function round(value) {
    return Math.round((Number(value) || 0) * 10) / 10;
  }

  function render(root, result) {
    const state = result.state;
    const chart = (state.series || []).slice(0, 24).map((value) => {
      const h = Math.max(4, Math.min(72, Number(value) || 0));
      return '<i style="height:' + h + 'px"></i>';
    }).join("");
    root.innerHTML = window.ChainnesEco.badge(result.eco)
      + '<article class="card"><h2>' + escapeHtml(result.headline) + "</h2>"
      + (state.summary ? "<p>" + escapeHtml(state.summary) + "</p>" : "")
      + (state.alert ? "<p>" + escapeHtml(state.alert.label) + "</p>" : "")
      + (state.trend ? "<p>Average " + state.trend.avg + " · " + state.trend.direction + "</p>" : "")
      + "</article>"
      + (state.outputs.includes("chart") || state.series.length ? '<div class="mini-chart" aria-hidden="true">' + chart + "</div>" : "")
      + (state.outputs.includes("map") || state.pins.length || state.satelliteDate ? '<div id="preview-map" class="preview-map"></div>' : "");
  }

  function escapeHtml(value) {
    return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  return { run, render, parsePins, heatIndexC };
})();
