(function () {
  const page = document.body.dataset.page;
  const root = document.querySelector("[data-page-root]");
  if (!root) return;
  const pages = {
    features: `<h1>How it works</h1><p class="line">A tool = blocks chained: data in → do something → result out.</p>
      <div class="cards"><article class="card"><h2>Pick blocks</h2><p class="line">Weather, air, maps, pins.</p></article>
      <article class="card"><h2>Chain them</h2><p class="line">Summary, rules, charts, maps.</p></article>
      <article class="card"><h2>Launch</h2><p class="line">Share, embed, or email.</p></article></div>`,
    blocks: `<h1>Blocks</h1><p class="line">Data, process, and output pieces.</p><div class="layer-grid" id="layer-grid"></div>`,
    templates: `<h1>Templates</h1><p class="line">Ready chains for real places.</p><div class="template-grid" id="template-grid"></div>`,
    pricing: `<h1>Build for free. Pay when you publish.</h1><p class="line">Pro is a waitlist. No card.</p><p><a class="btn-primary" href="https://app.chainnes.com/pricing/">See plans</a></p>`,
    changelog: `<h1>Changelog</h1><p class="line">Chain builder.</p><article class="card"><h2>Blocks, templates, eco estimates</h2><p class="line">No-code tools from chained blocks.</p></article>`,
    terms: `<h1>Terms</h1><p class="line">Use Chainnes lawfully. Sample tools are not official warnings. Open-Meteo free API is non-commercial.</p>`,
    privacy: `<h1>Privacy</h1><p class="line">Accounts store email, hashed passwords, and your tools.</p>`
  };
  root.innerHTML = pages[page] || "";
  if (page === "blocks") {
    fetch("/assets/js/catalog.json").then((r) => r.json()).then((catalog) => {
      document.getElementById("layer-grid").innerHTML = (catalog.blocks || []).map((block) =>
        `<a class="card" href="/blocks/${block.slug}/"><h2>${block.name}</h2><p class="line">${block.category}</p></a>`
      ).join("");
    });
  }
  if (page === "templates") {
    fetch("/assets/js/catalog.json").then((r) => r.json()).then((catalog) => {
      document.getElementById("template-grid").innerHTML = catalog.templates.map((template) =>
        `<a class="card" href="/templates/${template.slug}/"><h2>${template.name}</h2><p class="chain-line">${template.chainLabel || (template.chain || []).join(" → ")}</p></a>`
      ).join("");
    });
  }
})();
