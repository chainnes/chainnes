(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function nav() {
    const header = document.querySelector("[data-studio-nav]");
    if (!header) return;
    header.innerHTML = `<a class="brand" href="/">Chainnes</a>
      <nav>
        <a href="/features/">Features</a>
        <a href="/blocks/">Blocks</a>
        <a href="/templates/">Templates</a>
        <a href="/pricing/">Pricing</a>
      </nav>
      <div class="nav-actions">
        <a class="btn" href="https://app.chainnes.com/login/">Log in</a>
        <a class="btn-primary" href="https://app.chainnes.com/signup/">Start building</a>
      </div>`;
  }

  function footer() {
    const root = document.querySelector("[data-studio-footer]");
    if (!root) return;
    root.innerHTML = `<div class="wordmark" aria-hidden="true">chainnes</div>
      <svg class="garden" viewBox="0 0 520 90" aria-hidden="true">
        <path d="M0 70 C80 40, 140 78, 220 52 S360 20, 520 58" fill="none" stroke="currentColor" stroke-width="1.4"/>
        <path d="M70 70 v-28 M70 50 c-12 -8 -12 -20 0 -26 c12 6 12 18 0 26" fill="none" stroke="currentColor"/>
        <path d="M160 68 v-36 M160 42 c-14 -10 -14 -24 0 -32 c14 8 14 22 0 32" fill="none" stroke="currentColor"/>
        <path d="M300 72 v-24 M300 54 c-10 -7 -10 -16 0 -22 c10 6 10 15 0 22" fill="none" stroke="currentColor"/>
        <circle cx="430" cy="28" r="10" fill="none" stroke="currentColor"/>
      </svg>
      <div class="footer-grid">
        <div>
          <h3>Notes</h3>
          <p class="line">Occasional studio notes.</p>
          <form class="news" data-newsletter>
            <input type="email" name="email" required placeholder="Email" aria-label="Email">
            <button class="btn-primary" type="submit">Join</button>
          </form>
          <p class="line" data-news-status></p>
        </div>
        <div>
          <h3>Product</h3>
          <a href="https://app.chainnes.com/">Studio</a>
          <a href="/blocks/">Blocks</a>
          <a href="/templates/">Templates</a>
          <a href="/pricing/">Pricing</a>
          <a href="/changelog/">Changelog</a>
        </div>
        <div>
          <h3>Company</h3>
          <a href="/about/">About</a>
          <a href="mailto:chai.cordero@chainnes.com">Contact</a>
          <a href="https://www.threads.com/@chainnestech" target="_blank" rel="noopener noreferrer">Threads</a>
          <a href="https://github.com/chainnes" target="_blank" rel="noopener noreferrer">GitHub</a>
        </div>
        <div>
          <h3>Legal</h3>
          <a href="/terms/">Terms</a>
          <a href="/privacy/">Privacy</a>
        </div>
      </div>
      <div class="footer-meta">
        <span data-manila-time>Manila</span>
        <span data-refresh>Weather live</span>
        <button class="linkish" type="button" data-theme-toggle>Theme</button>
        <button class="linkish" type="button" data-top>Back to top</button>
      </div>`;

    const time = root.querySelector("[data-manila-time]");
    const tick = () => {
      time.textContent = "Manila " + new Intl.DateTimeFormat("en-PH", { timeZone: "Asia/Manila", hour: "numeric", minute: "2-digit" }).format(new Date());
    };
    tick();
    setInterval(tick, 30000);
    root.querySelector("[data-theme-toggle]").addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "night" ? "day" : "night";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("chainnes-theme", next); } catch (e) {}
    });
    root.querySelector("[data-top]").addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }));
    root.querySelector("[data-newsletter]").addEventListener("submit", async (event) => {
      event.preventDefault();
      const email = new FormData(event.target).get("email");
      const local = location.hostname === "127.0.0.1" || location.hostname === "localhost";
      const endpoint = local ? "http://127.0.0.1:8788/api/newsletter" : "https://app.chainnes.com/api/newsletter";
      const status = root.querySelector("[data-news-status]");
      try {
        const response = await fetch(endpoint, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email }) });
        const data = await response.json();
        status.textContent = response.ok ? "Saved." : (data.error || "Could not save.");
      } catch (error) {
        status.textContent = "Could not save.";
      }
    });
  }

  function reveal() {
    const items = document.querySelectorAll(".reveal");
    if (reduce || !("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("in"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("in");
      });
    }, { threshold: 0.16 });
    items.forEach((item) => observer.observe(item));
  }

  function tiles() {
    document.querySelectorAll("[data-preview]").forEach((canvas) => {
      const kind = canvas.dataset.preview;
      const ctx = canvas.getContext("2d");
      const w = canvas.width = 336;
      const h = canvas.height = 224;
      let t = 0;
      function frame() {
        t += reduce ? 0 : 0.03;
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--cream");
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--forest");
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--gold");
        if (kind === "wind") {
          for (let i = 0; i < 18; i += 1) {
            const x = (i * 28 + t * 40) % w;
            const y = 30 + (i * 17) % 150;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + 16, y - 4);
            ctx.stroke();
          }
        } else if (kind === "rain") {
          for (let i = 0; i < 24; i += 1) {
            const x = (i * 19) % w;
            const y = (i * 23 + t * 80) % h;
            ctx.fillRect(x, y, 2, 10);
          }
        } else if (kind === "heat") {
          for (let i = 0; i < 8; i += 1) {
            ctx.globalAlpha = 0.25 + 0.2 * Math.sin(t + i);
            ctx.beginPath();
            ctx.arc(40 + i * 36, 110, 22, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        } else if (kind === "sat") {
          ctx.fillStyle = "#2f6b45";
          ctx.fillRect(20, 30, 140, 90);
          ctx.fillStyle = "#1d4e89";
          ctx.fillRect(170, 70, 140, 110);
        } else if (kind === "terrain") {
          ctx.beginPath();
          for (let x = 0; x < w; x += 8) ctx.lineTo(x, 120 + Math.sin(x / 28 + t) * 18);
          ctx.stroke();
        } else if (kind === "grass") {
          for (let i = 0; i < 12; i += 1) {
            const x = 20 + i * 26;
            ctx.beginPath();
            ctx.moveTo(x, 190);
            ctx.quadraticCurveTo(x + Math.sin(t + i) * 8, 140, x, 110);
            ctx.stroke();
          }
        } else if (kind === "solar") {
          ctx.strokeRect(70, 60, 180, 90);
          ctx.globalAlpha = 0.4 + 0.4 * Math.abs(Math.sin(t));
          ctx.fillRect(78, 68, 164, 74);
          ctx.globalAlpha = 1;
        } else {
          ctx.beginPath();
          for (let x = 0; x < w; x += 6) ctx.lineTo(x, 120 + Math.sin(x / 16 + t * 2) * 10);
          ctx.stroke();
        }
        if (!reduce) requestAnimationFrame(frame);
      }
      frame();
    });
  }

  function heroMotion() {
    const canvas = document.getElementById("hero-motion");
    if (!canvas || reduce) return;
    const ctx = canvas.getContext("2d");
    let t = 0;
    function resize() {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
    }
    resize();
    window.addEventListener("resize", resize);
    function frame() {
      t += 0.008;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = "rgba(196,146,42,0.35)";
      for (let i = 0; i < 5; i += 1) {
        ctx.beginPath();
        const y = canvas.height * (0.2 + i * 0.14);
        ctx.moveTo(0, y);
        for (let x = 0; x < canvas.width; x += 24) ctx.lineTo(x, y + Math.sin(x / 80 + t + i) * 10);
        ctx.stroke();
      }
      requestAnimationFrame(frame);
    }
    frame();
  }

  async function heroMap() {
    const el = document.getElementById("hero-map");
    if (!el || !window.maplibregl) return;
    const map = new maplibregl.Map({
      container: el,
      style: "https://tiles.openfreemap.org/styles/liberty",
      center: [122.0, 12.4],
      zoom: 5.1,
      attributionControl: false,
      scrollZoom: false,
      cooperativeGestures: true
    });
    const replay = document.querySelector("[data-replay]");
    const refresh = document.querySelector("[data-refresh]");
    async function loadWind() {
      const url = "https://api.open-meteo.com/v1/forecast?latitude=14.6,10.3,7.1,16.4&longitude=121.0,123.9,125.6,120.6&current=wind_speed_10m,wind_direction_10m,temperature_2m";
      const data = await fetch(url).then((r) => r.json());
      if (refresh) refresh.textContent = "Weather refreshed just now";
      return data;
    }
    map.on("load", async () => {
      await loadWind();
      if (!reduce) {
        map.easeTo({ center: [121.0, 14.5], zoom: 6.2, duration: 4000 });
      }
    });
    if (replay) replay.addEventListener("click", () => {
      map.flyTo({ center: [122.0, 12.4], zoom: 5.1, duration: reduce ? 0 : 1800 });
      loadWind();
    });
  }

  function surfaces() {
    const stage = document.querySelector(".hero-stage");
    const title = document.querySelector("[data-surface-title]");
    const copy = document.querySelector("[data-surface-copy]");
    if (!stage || !title || !copy) return;
    const views = {
      widget: ["Embeddable card", "Heat index 41. Alert on."],
      wallpaper: ["Live wallpaper", "Air and rain tint the screen."],
      mcp: ["MCP tool", "chainnes.heat({ place: \"Manila\" })"]
    };
    document.querySelectorAll("[data-surface-btn]").forEach((button) => {
      button.addEventListener("click", () => {
        const key = button.dataset.surfaceBtn;
        stage.dataset.surface = key;
        title.textContent = views[key][0];
        copy.textContent = views[key][1];
        document.querySelectorAll("[data-surface-btn]").forEach((item) => item.classList.toggle("is-on", item === button));
      });
    });
  }

  nav();
  footer();
  reveal();
  tiles();
  heroMotion();
  heroMap();
  surfaces();
})();
