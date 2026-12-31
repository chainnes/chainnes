(async function () {
  const session = await requireUser();
  if (!session) return;
  const id = new URLSearchParams(location.search).get("id");
  if (!id) {
    location.href = "/dashboard/";
    return;
  }
  const catalog = await api("/api/pricing");
  const loaded = await api("/api/stories/" + id);
  const story = loaded.story;
  const data = story.data;
  data.layers = data.layers || [];
  data.drawings = data.drawings || [];
  data.steps = data.steps || [];
  document.getElementById("story-title").value = story.title;

  const planLayers = session.user.plan === "pro" ? catalog.pricing.pro.layerIds : catalog.pricing.free.layerIds;
  const layerRoot = document.getElementById("layer-list");
  catalog.layers.forEach((layer) => {
    const allowed = planLayers.includes(layer.slug);
    const label = document.createElement("label");
    label.innerHTML = `<span><input type="checkbox" data-layer="${layer.slug}" ${data.layers.includes(layer.slug) ? "checked" : ""} ${allowed ? "" : "disabled"}> ${layer.name}${allowed ? "" : " · Pro"}</span>`;
    layerRoot.appendChild(label);
  });

  const map = await ChainnesPlayer.mount("map", data);
  let drawMode = null;
  let area = [];

  function status(text) {
    document.getElementById("editor-status").textContent = text;
  }

  function renderSteps() {
    const root = document.getElementById("step-list");
    root.innerHTML = data.steps.map((step, index) => `<button class="btn" type="button" data-step="${index}">${step.title || "Step " + (index + 1)}</button>`).join("");
  }

  function syncLayers() {
    data.layers = [...layerRoot.querySelectorAll("input:checked")].map((input) => input.dataset.layer);
    data.satelliteDate = document.getElementById("sat-date").value;
    data.opacity = Number(document.getElementById("opacity").value);
    ChainnesPlayer.applyLayers(map, data);
  }

  layerRoot.addEventListener("change", syncLayers);
  document.getElementById("sat-date").addEventListener("change", syncLayers);
  document.getElementById("opacity").addEventListener("input", syncLayers);
  document.getElementById("draw-point").addEventListener("click", () => { drawMode = "point"; status("Click the map to place a point."); });
  document.getElementById("draw-area").addEventListener("click", () => { drawMode = "area"; area = []; status("Click corners, then double-click to close."); });
  map.on("click", (event) => {
    if (drawMode === "point") {
      const label = prompt("Label") || "Point";
      data.drawings.push({ label, geometry: { type: "Point", coordinates: [event.lngLat.lng, event.lngLat.lat] } });
      drawMode = null;
      ChainnesPlayer.applyLayers(map, data);
    } else if (drawMode === "area") {
      area.push([event.lngLat.lng, event.lngLat.lat]);
    }
  });
  map.on("dblclick", (event) => {
    if (drawMode !== "area" || area.length < 3) return;
    event.preventDefault();
    const label = prompt("Area label") || "Area";
    data.drawings.push({ label, geometry: { type: "Polygon", coordinates: [area.concat([area[0]])] } });
    drawMode = null;
    area = [];
    ChainnesPlayer.applyLayers(map, data);
  });
  document.getElementById("add-step").addEventListener("click", () => {
    const camera = map.getCenter();
    data.steps.push({
      id: "step-" + (data.steps.length + 1),
      title: "Step " + (data.steps.length + 1),
      caption: "",
      camera: { center: [camera.lng, camera.lat], zoom: map.getZoom(), pitch: map.getPitch(), bearing: map.getBearing() }
    });
    renderSteps();
  });
  document.getElementById("step-list").addEventListener("click", (event) => {
    const button = event.target.closest("[data-step]");
    if (!button) return;
    const step = data.steps[Number(button.dataset.step)];
    map.flyTo({ ...step.camera, duration: 1200 });
  });

  async function save() {
    syncLayers();
    await api("/api/stories/" + id, {
      method: "PATCH",
      body: JSON.stringify({ title: document.getElementById("story-title").value, data })
    });
    status("Saved.");
  }

  document.getElementById("save").addEventListener("click", () => save().catch((error) => status(error.message)));
  document.getElementById("preview").addEventListener("click", () => ChainnesPlayer.play(data));
  document.getElementById("publish").addEventListener("click", async () => {
    try {
      await save();
      const published = await api("/api/stories/" + id + "/publish", { method: "POST", body: "{}" });
      const embed = `<iframe src="https://app.chainnes.com/s/${published.shareId}" title="Chainnes story" style="width:100%;height:480px;border:0"></iframe>`;
      document.getElementById("embed-out").textContent = embed;
      status("Published: /s/" + published.shareId);
    } catch (error) {
      status(error.message);
    }
  });
  document.getElementById("export").addEventListener("click", async () => {
    try {
      await save();
      const exported = await api("/api/stories/" + id + "/export", { method: "POST", body: "{}" });
      const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${exported.title}</title><link rel="stylesheet" href="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css"><style>html,body,#map{height:100%;margin:0}</style></head><body><div id="map"></div><script src="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js"><\/script><script>const story=${JSON.stringify(exported.data)};const map=new maplibregl.Map({container:"map",style:"https://tiles.openfreemap.org/styles/liberty",center:story.center,zoom:story.zoom});<\/script></body></html>`;
      const blob = new Blob([html], { type: "text/html" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "chainnes-story.html";
      link.click();
      if (exported.embed) document.getElementById("embed-out").textContent = exported.embed;
      status("Exported.");
    } catch (error) {
      status(error.message);
    }
  });
  renderSteps();
})();
