(async function () {
  const session = await requireUser();
  if (!session) return;
  const limit = session.usage.limit == null ? "unlimited" : session.usage.limit;
  document.getElementById("usage").textContent = `Plan: ${session.user.plan}. Publishes and HTML exports this month: ${session.usage.used} / ${limit}.`;

  async function refresh() {
    const data = await api("/api/stories");
    const root = document.getElementById("story-list");
    root.innerHTML = "";
    const tools = data.tools || data.stories || [];
    if (!tools.length) {
      root.innerHTML = "<p class='muted'>No tools yet. Start from a blank chain or a template.</p>";
      return;
    }
    tools.forEach((story) => {
      const row = document.createElement("article");
      row.className = "card story-row";
      row.innerHTML = `<strong>${story.title}</strong>
        <a class="btn" href="/editor/?id=${encodeURIComponent(story.id)}">Open</a>
        <button class="btn" data-rename="${story.id}">Rename</button>
        <button class="btn" data-dup="${story.id}">Duplicate</button>
        <button class="btn" data-del="${story.id}">Delete</button>
        ${story.share_id ? `<a class="btn" href="/s/${story.share_id}">Share link</a>` : ""}`;
      root.appendChild(row);
    });
  }

  document.getElementById("new-story").addEventListener("click", async () => {
    const created = await api("/api/stories", { method: "POST", body: JSON.stringify({ title: "Untitled tool" }) });
    location.href = "/editor/?id=" + encodeURIComponent(created.story.id);
  });
  document.getElementById("logout").addEventListener("click", async () => {
    await api("/api/auth/logout", { method: "POST", body: "{}" });
    location.href = "/login/";
  });
  document.getElementById("story-list").addEventListener("click", async (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.rename) {
      const title = prompt("New title");
      if (!title) return;
      await api("/api/stories/" + button.dataset.rename, { method: "PATCH", body: JSON.stringify({ title }) });
    }
    if (button.dataset.dup) {
      await api("/api/stories/" + button.dataset.dup + "?duplicate=1", { method: "POST", body: "{}" });
    }
    if (button.dataset.del && confirm("Delete this tool?")) {
      await api("/api/stories/" + button.dataset.del, { method: "DELETE" });
    }
    refresh();
  });
  refresh();
})();
