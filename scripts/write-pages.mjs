import { mkdirSync, writeFileSync } from "node:fs";
import { BLOCKS, TEMPLATES } from "../shared/catalog.js";

function page({ title, heading, line, extra = "" }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} | Chainnes</title>
  <script src="/assets/js/theme.js"></script>
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,560&family=Outfit:wght@400;500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css">
  <link rel="stylesheet" href="/assets/css/studio.css">
</head>
<body>
  <header class="site-nav" data-studio-nav></header>
  <main class="page">
    <h1>${heading}</h1>
    <p class="line">${line}</p>
    ${extra}
  </main>
  <footer class="footer" data-studio-footer></footer>
  <script src="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js"></script>
  <script src="/assets/js/studio.js"></script>
</body>
</html>
`;
}

mkdirSync(new URL("../public/blocks", import.meta.url), { recursive: true });
writeFileSync(new URL("../public/blocks/index.html", import.meta.url), `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Blocks | Chainnes</title>
  <script src="/assets/js/theme.js"></script>
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,560&family=Outfit:wght@400;500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/assets/css/studio.css">
</head>
<body data-page="blocks">
  <header class="site-nav" data-studio-nav></header>
  <main class="page" data-page-root></main>
  <footer class="footer" data-studio-footer></footer>
  <script src="/assets/js/studio.js"></script>
  <script src="/assets/js/page.js"></script>
</body>
</html>
`);

for (const block of BLOCKS) {
  mkdirSync(new URL(`../public/blocks/${block.slug}`, import.meta.url), { recursive: true });
  writeFileSync(new URL(`../public/blocks/${block.slug}/index.html`, import.meta.url), page({
    title: block.name,
    heading: block.name,
    line: block.summary,
    extra: `<p class="line">${block.category} · ${block.source}</p>`
  }));
}

for (const template of TEMPLATES) {
  mkdirSync(new URL(`../public/templates/${template.slug}`, import.meta.url), { recursive: true });
  writeFileSync(new URL(`../public/templates/${template.slug}/index.html`, import.meta.url), page({
    title: template.name,
    heading: template.name,
    line: template.summary,
    extra: `<p class="chain-line">${template.chainLabel || template.chain.join(" → ")}</p>
    <p><a class="btn-primary" href="https://app.chainnes.com/signup/">Start building</a></p>`
  }));
}
