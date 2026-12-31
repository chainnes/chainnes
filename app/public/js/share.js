(async function () {
  const id = window.CHAINNES_SHARE_ID;
  const response = await fetch("/api/public/" + encodeURIComponent(id));
  const payload = await response.json();
  if (!response.ok) {
    document.getElementById("story-title").textContent = "Tool not found";
    return;
  }
  document.getElementById("story-title").textContent = payload.title;
  const data = payload.data || {};
  const result = await ChainnesChain.run(data);
  document.getElementById("story-caption").textContent = result.headline;
  ChainnesChain.render(document.getElementById("preview-pane"), result);
  if (document.getElementById("preview-map") && window.ChainnesPlayer) {
    const place = data.place || { lat: 14.6, lon: 121.0 };
    await ChainnesPlayer.mount("preview-map", {
      center: [place.lon, place.lat],
      zoom: 11,
      layers: (data.chain || []).some((block) => block.type === "satellite") ? ["satellite"] : [],
      satelliteDate: data.satelliteDate,
      drawings: (data.pins || []).map((pin) => ({ label: pin.label, geometry: { type: "Point", coordinates: [pin.lon, pin.lat] } }))
    });
  }
})();
