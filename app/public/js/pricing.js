(async function () {
  const catalog = await api("/api/pricing");
  let interval = "monthly";
  const root = document.getElementById("plans");

  function render() {
    const free = catalog.pricing.free;
    const pro = catalog.pricing.pro;
    const proPrice = interval === "yearly" ? pro.priceYearly : pro.priceMonthly;
    const proUnit = interval === "yearly" ? "year" : "month";
    root.innerHTML = `
      <article class="card stack">
        <h2>Free</h2>
        <p><strong>$0</strong></p>
        <ul>
          <li>Unlimited tools</li>
          <li>${free.publishOrExportPerMonth} published tool or HTML export per month</li>
          <li>Launch blocks and templates</li>
        </ul>
        <a class="btn-primary" href="/signup/">Start building</a>
      </article>
      <article class="card stack">
        <p class="tag">${pro.tag}</p>
        <h2>Pro</h2>
        <p><strong>$${proPrice}</strong> / ${proUnit}</p>
        <ul>
          <li>Unlimited publishing and exports</li>
          <li>All blocks and templates</li>
        </ul>
        <button class="btn-primary" type="button" id="join-waitlist">Join the Pro waitlist</button>
      </article>`;
    document.getElementById("join-waitlist").addEventListener("click", join);
  }

  async function join() {
    try {
      await api("/api/waitlist", { method: "POST", body: JSON.stringify({ interval }) });
      document.getElementById("waitlist-status").textContent = "You are on the Pro waitlist. No payment was taken.";
    } catch (error) {
      document.getElementById("waitlist-status").textContent = error.message;
    }
  }

  document.querySelectorAll("[data-interval]").forEach((button) => {
    button.addEventListener("click", () => {
      interval = button.dataset.interval;
      render();
    });
  });
  render();
})();
