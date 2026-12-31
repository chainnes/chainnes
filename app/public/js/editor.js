(async function () {
  const session = await requireUser();
  if (!session) return;
  const id = new URLSearchParams(location.search).get("id");
  if (!id) {
    location.href = "/dashboard/";
    return;
  }
  const catalog = await api("/api/pricing");
  const caps = await api("/api/capabilities");
  const loaded = await api("/api/stories/" + id);
  const story = loaded.story;
  const data = normalize(story.data);
  document.getElementById("tool-title").value = story.title;
  fillPlace();
  document.getElementById("sat-date").value = data.satelliteDate || "2026-11-01";
  document.getElementById("csv").value = data.csv || "";
  document.getElementById("alert-email").value = data.alertEmail || session.user.email || "";

  const allowed = session.user.plan === "pro" ? catalog.pricing.pro.blockIds : catalog.pricing.free.blockIds;
  const palette = document.getElementById("palette");
  catalog.blocks.forEach((block) => {
    if (block.slug === "email" && !caps.email) return;
    const button = document.createElement("button");
    button.className = "btn block-chip";
    button.type = "button";
    button.draggable = true;
    button.dataset.type = block.slug;
    button.disabled = allowed && !allowed.includes(block.slug);
    button.textContent = block.name;
    button.title = block.summary;
    palette.appendChild(button);
  });

  function status(text) {
    document.getElementById("editor-status").textContent = text;
  }

  function normalize(raw) {
    const next = raw && typeof raw === "object" ? raw : {};
    next.place = next.place || { name: "Manila", lat: 14.5995, lon: 120.9842 };
    next.chain = Array.isArray(next.chain) ? next.chain : [];
    next.pins = next.pins || [];
    next.usage = next.usage || [];
    next.csv = next.csv || "";
    return next;
  }

  function fillPlace() {
    document.getElementById("place-name").value = data.place.name || "";
    document.getElementById("place-lat").value = data.place.lat;
    document.getElementById("place-lon").value = data.place.lon;
  }

  function readForm() {
    data.place = {
      name: document.getElementById("place-name").value.trim() || "Place",
      lat: Number(document.getElementById("place-lat").value),
      lon: Number(document.getElementById("place-lon").value)
    };
    data.satelliteDate = document.getElementById("sat-date").value;
    data.csv = document.getElementById("csv").value;
    data.alertEmail = document.getElementById("alert-email").value.trim();
    const rows = ChainnesChain.parsePins(data.csv);
    data.pins = rows.filter((row) => row.lat);
    data.usage = rows.filter((row) => row.model);
  }

  function renderChain() {
    const root = document.getElementById("chain");
    if (!data.chain.length) {
      root.innerHTML = "<p class='muted'>Click or drop a block to start the chain.</p>";
      return;
    }
    root.innerHTML = data.chain.map((block, index) => {
      const meta = catalog.blocks.find((item) => item.slug === block.type) || { name: block.type };
      return `<div class="chain-block" draggable="true" data-index="${index}">
        <strong>${meta.name}</strong>
        <span class="muted">${meta.kind || ""}</span>
        <button class="btn" type="button" data-remove="${index}">Remove</button>
      </div>${index < data.chain.length - 1 ? '<div class="chain-link" aria-hidden="true">↓</div>' : ""}`;
    }).join("");
  }

  function addBlock(type) {
    const block = { id: String(Date.now()), type };
    if (type === "threshold") {
      block.field = data.chain.some((item) => item.type === "air") ? "pm25" : "heatIndex";
      block.op = "gte";
      block.value = block.field === "pm25" ? 35 : 40;
    }
    if (type === "trend") block.field = data.usage.length ? "energyWh" : (data.chain.some((item) => item.type === "air") ? "pm25" : "rain");
    data.chain.push(block);
    renderChain();
  }

  palette.addEventListener("click", (event) => {
    const button = event.target.closest("[data-type]");
    if (button) addBlock(button.dataset.type);
  });
  palette.addEventListener("dragstart", (event) => {
    const button = event.target.closest("[data-type]");
    if (button) event.dataTransfer.setData("text/plain", button.dataset.type);
  });
  const chainRoot = document.getElementById("chain");
  chainRoot.addEventListener("dragover", (event) => event.preventDefault());
  chainRoot.addEventListener("drop", (event) => {
    event.preventDefault();
    const type = event.dataTransfer.getData("text/plain");
    if (type) addBlock(type);
  });
  chainRoot.addEventListener("click", (event) => {
    const button = event.target.closest("[data-remove]");
    if (!button) return;
    data.chain.splice(Number(button.dataset.remove), 1);
    renderChain();
  });

  async function runPreview() {
    readForm();
    status("Running…");
    const result = await ChainnesChain.run(data, {
      summarize: async (prompt) => api("/api/summarize", { method: "POST", body: JSON.stringify({ prompt }) })
    });
    data.lastRun = { headline: result.headline, eco: result.eco, summary: result.state.summary };
    const pane = document.getElementById("preview-pane");
    ChainnesChain.render(pane, result);
    if (document.getElementById("preview-map")) {
      await ChainnesPlayer.mount("preview-map", {
        center: [data.place.lon, data.place.lat],
        zoom: 11,
        layers: data.chain.some((block) => block.type === "satellite") ? ["satellite"] : [],
        satelliteDate: data.satelliteDate,
        drawings: data.pins.map((pin) => ({ label: pin.label, geometry: { type: "Point", coordinates: [pin.lon, pin.lat] } }))
      });
    }
    if (data.chain.some((block) => block.type === "email") && caps.email && result.state.alert && result.state.alert.fired) {
      await api("/api/alert", {
        method: "POST",
        body: JSON.stringify({
          to: data.alertEmail,
          toolId: id,
          subject: document.getElementById("tool-title").value + " alert",
          text: result.headline
        })
      });
      status("Ran and emailed the alert.");
    } else {
      status("Ran.");
    }
    return result;
  }

  async function save() {
    readForm();
    await api("/api/stories/" + id, {
      method: "PATCH",
      body: JSON.stringify({ title: document.getElementById("tool-title").value, data })
    });
    status("Saved.");
  }

  document.getElementById("save").addEventListener("click", () => save().catch((error) => status(error.message)));
  document.getElementById("preview").addEventListener("click", () => runPreview().catch((error) => status(error.message)));
  document.getElementById("publish").addEventListener("click", async () => {
    try {
      await save();
      const published = await api("/api/stories/" + id + "/publish", { method: "POST", body: "{}" });
      const embed = `<iframe src="https://app.chainnes.com/s/${published.shareId}" title="Chainnes tool" style="width:100%;height:480px;border:0"></iframe>`;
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
      const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${exported.title}</title></head><body><h1>${exported.title}</h1><p>${(exported.data.lastRun && exported.data.lastRun.headline) || "Open this tool in Chainnes to run the chain."}</p></body></html>`;
      const blob = new Blob([html], { type: "text/html" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "chainnes-tool.html";
      link.click();
      if (exported.embed) document.getElementById("embed-out").textContent = exported.embed;
      status("Exported.");
    } catch (error) {
      status(error.message);
    }
  });

  renderChain();
  runPreview().catch((error) => status(error.message));
})();
