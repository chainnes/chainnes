(async function () {
  const id = window.CHAINNES_SHARE_ID;
  const response = await fetch("/api/public/" + encodeURIComponent(id));
  const payload = await response.json();
  if (!response.ok) {
    document.getElementById("story-title").textContent = "Story not found";
    return;
  }
  document.getElementById("story-title").textContent = payload.title;
  await ChainnesPlayer.mount("map", payload.data);
  const replay = () => ChainnesPlayer.play(payload.data, (step) => {
    document.getElementById("story-caption").textContent = step.caption || step.title || "";
  });
  document.getElementById("replay").addEventListener("click", replay);
  replay();
})();
