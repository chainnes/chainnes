export async function onRequestGet({ params }) {
  const shareId = String(params.shareId || "").replace(/[^a-zA-Z0-9_-]/g, "");
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Tool | Chainnes</title>
  <link rel="stylesheet" href="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css">
  <link rel="stylesheet" href="/css/app.css">
</head>
<body class="share-body">
  <main class="share-stage stack">
    <h1 id="story-title">Loading tool</h1>
    <p id="story-caption"></p>
    <div id="preview-pane" class="stack"></div>
  </main>
  <script src="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js"></script>
  <script src="/js/eco.js"></script>
  <script src="/js/chain.js"></script>
  <script src="/js/player.js"></script>
  <script>window.CHAINNES_SHARE_ID = ${JSON.stringify(shareId)};</script>
  <script src="/js/share.js"></script>
</body>
</html>`;
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
}
