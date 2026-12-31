(function () {
  const page = document.body.dataset.page;
  const root = document.querySelector("[data-page-root]");
  if (!root) return;
  const pages = {
    features: `<h1>Features</h1><p class="line">Layer data, animate the story, share the map.</p>
      <div class="cards"><article class="card"><h2>Layers</h2><p class="line">Weather, satellite, terrain, air.</p></article>
      <article class="card"><h2>Timeline</h2><p class="line">Camera steps and captions.</p></article>
      <article class="card"><h2>Share</h2><p class="line">Public link, embed, HTML.</p></article></div>`,
    layers: `<h1>Layers</h1><p class="line">Live previews of launch data.</p><div class="layer-grid" id="layer-grid"></div>`,
    templates: `<h1>Templates</h1><p class="line">Stories built from real free data.</p><div class="template-grid" id="template-grid"></div>`,
    pricing: `<h1>Build for free. Pay when you publish.</h1><p class="line">Pro is a waitlist. No card.</p><p><a class="btn-primary" href="https://app.chainnes.com/pricing/">See plans</a></p>`,
    changelog: `<h1>Changelog</h1><p class="line">Launch.</p><article class="card"><h2>Chainnes Studio</h2><p class="line">Editor, live layers, share links.</p></article>`,
    terms: `<h1>Terms</h1><p class="line">Use the studio lawfully. Sample maps are not official warnings.</p>`,
    privacy: `<h1>Privacy</h1><p class="line">Accounts store email, hashed passwords, and your stories.</p>`
  };
  root.innerHTML = pages[page] || "";
  if (page === "layers") {
    fetch("/assets/js/catalog.json").then((r) => r.json()).then((catalog) => {
      document.getElementById("layer-grid").innerHTML = catalog.layers.map((layer) =>
        `<a class="card" href="/layers/${layer.slug}/"><h2>${layer.name}</h2><p class="line">${layer.category}</p></a>`
      ).join("");
    });
  }
  if (page === "templates") {
    fetch("/assets/js/catalog.json").then((r) => r.json()).then((catalog) => {
      document.getElementById("template-grid").innerHTML = catalog.templates.map((template) =>
        `<a class="card" href="/templates/${template.slug}/"><h2>${template.name}</h2><p class="line">${template.tier}</p></a>`
      ).join("");
    });
  }
})();
