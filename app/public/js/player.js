window.ChainnesPlayer = {
  map: null,
  timer: 0,
  async mount(container, story) {
    const map = new maplibregl.Map({
      container,
      style: "https://tiles.openfreemap.org/styles/liberty",
      center: story.center || [122, 12.2],
      zoom: story.zoom || 5.2
    });
    this.map = map;
    await new Promise((resolve) => map.on("load", resolve));
    this.applyLayers(map, story);
    return map;
  },
  applyLayers(map, story) {
    const layers = story.layers || [];
    if (layers.includes("satellite") || layers.includes("map imagery")) {
      const date = story.satelliteDate || "2026-11-01";
      if (!map.getSource("gibs")) {
        map.addSource("gibs", {
          type: "raster",
          tiles: [`https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_SNPP_CorrectedReflectance_TrueColor/default/${date}/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg`],
          tileSize: 256,
          attribution: "NASA GIBS"
        });
        map.addLayer({ id: "gibs", type: "raster", source: "gibs", paint: { "raster-opacity": story.opacity ?? 0.85 } });
      }
    }
    if (layers.includes("terrain") && !map.getSource("terrain")) {
      map.addSource("terrain", {
        type: "raster-dem",
        tiles: ["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"],
        encoding: "terrarium",
        tileSize: 256
      });
      map.setTerrain({ source: "terrain", exaggeration: 1.1 });
    }
    if ((story.drawings || []).length) {
      const features = story.drawings.map((item) => ({
        type: "Feature",
        properties: { label: item.label || "" },
        geometry: item.geometry
      }));
      if (map.getSource("drawings")) map.getSource("drawings").setData({ type: "FeatureCollection", features });
      else {
        map.addSource("drawings", { type: "geojson", data: { type: "FeatureCollection", features } });
        map.addLayer({ id: "draw-fill", type: "fill", source: "drawings", filter: ["==", "$type", "Polygon"], paint: { "fill-color": "#1e4d3a", "fill-opacity": 0.25 } });
        map.addLayer({ id: "draw-line", type: "line", source: "drawings", paint: { "line-color": "#c4922a", "line-width": 2 } });
        map.addLayer({ id: "draw-point", type: "circle", source: "drawings", filter: ["==", "$type", "Point"], paint: { "circle-radius": 6, "circle-color": "#c4623a" } });
      }
    }
  },
  play(story, onStep) {
    const steps = story.steps || [];
    let index = 0;
    const tick = () => {
      const step = steps[index];
      if (!step || !this.map) return;
      if (onStep) onStep(step, index);
      this.map.flyTo({
        center: step.camera.center,
        zoom: step.camera.zoom,
        pitch: step.camera.pitch || 0,
        bearing: step.camera.bearing || 0,
        duration: 1600,
        essential: true
      });
      index += 1;
      if (index < steps.length) this.timer = window.setTimeout(tick, 2400);
    };
    window.clearTimeout(this.timer);
    tick();
  }
};
