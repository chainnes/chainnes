(function () {
  const filterButtons = document.querySelectorAll("[data-tool-filter]");
  const tools = document.querySelectorAll("[data-tool]");
  const countEl = document.querySelector("[data-tool-count]");

  function applyToolFilter(filter) {
    let visible = 0;
    filterButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", button.getAttribute("data-tool-filter") === filter ? "true" : "false");
    });
    tools.forEach(function (card) {
      const match = filter === "all" || card.getAttribute("data-niche") === filter;
      card.hidden = !match;
      if (match) visible += 1;
    });
    if (countEl) {
      countEl.textContent = visible === 1 ? "Showing 1 tool" : "Showing " + visible + " tools";
    }
  }

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      applyToolFilter(button.getAttribute("data-tool-filter"));
    });
  });

  const preview = document.querySelector("[data-chain-preview]");
  if (!preview) return;

  const STEPS = [
    {
      id: "place",
      prompt: "Where does the chain begin?",
      options: [
        { id: "barangay", label: "A city barangay", note: "Streets, shade, and local heat" },
        { id: "coast", label: "A mangrove coast", note: "Tide, habitat, and survey lines" },
        { id: "balcony", label: "A balcony or desk", note: "Plants, compost, and small solar" },
        { id: "farm", label: "A farm plot", note: "Soil, rain, and growing beds" }
      ]
    },
    {
      id: "signal",
      prompt: "What live signal should the chain watch?",
      options: [
        { id: "rain", label: "Heavy rain", note: "A storm threshold" },
        { id: "heat", label: "Heat pocket", note: "Thin canopy, hot pavement" },
        { id: "aqi", label: "AQI spike", note: "Air that needs a plain brief" },
        { id: "sun", label: "Sunlight hours", note: "What a roof or panel can catch" }
      ]
    },
    {
      id: "lens",
      prompt: "Which studio lens should read it?",
      options: [
        { id: "map", label: "Map layers", note: "Earth-data and canopy views" },
        { id: "workflow", label: "Alert workflow", note: "Trigger, rule, and AI brief" },
        { id: "unfold", label: "3D unfold", note: "See the system in pieces" },
        { id: "sandbox", label: "Sensor sandbox", note: "Simulate without hardware" }
      ]
    },
    {
      id: "story",
      prompt: "The chain writes a short brief.",
      options: []
    }
  ];

  const PLACE = {
    barangay: "this barangay",
    coast: "this mangrove coast",
    balcony: "this balcony",
    farm: "this farm plot"
  };

  const SIGNAL = {
    rain: "heavy rain",
    heat: "a heat pocket",
    aqi: "an air-quality spike",
    sun: "peak sunlight"
  };

  const LENS = {
    map: {
      name: "Earth-Data Chain Builder",
      line: "The map chains weather, sunlight, air, and terrain into one card."
    },
    workflow: {
      name: "Eco-Alert Chain Simulator",
      line: "The workflow links the trigger to a threshold and a plain-language brief."
    },
    unfold: {
      name: "Unfold",
      line: "The 3D lab opens the system so each part can be named and learned."
    },
    sandbox: {
      name: "AEGIS Sensor & Microgrid Sandbox",
      line: "Virtual sensors react to the storm or drought with no hardware on the desk."
    }
  };

  const EXTRA = {
    "barangay-heat-map": "CanopyWatch can then compare green cover with the hot pockets.",
    "coast-rain-sandbox": "A drone path can later cover the same mangrove edge.",
    "balcony-sun-unfold": "WebAR Balcony Preview can place a mini panel on the real rail.",
    "farm-rain-sandbox": "Soil and rain nodes stay local, and a person can pause the rule.",
    "balcony-heat-map": "Cyber Cottage Designer can balance shade, water, and a small solar kit.",
    "barangay-aqi-workflow": "Civi can carry the same brief to neighbors as a live community note."
  };

  const state = { place: "", signal: "", lens: "", step: "place" };
  const stepButtons = preview.querySelectorAll("[data-chain-step]");
  const promptEl = preview.querySelector("[data-chain-prompt]");
  const optionsEl = preview.querySelector("[data-chain-options]");
  const storyEl = preview.querySelector("[data-chain-story]");

  function stepById(id) {
    return STEPS.filter(function (step) { return step.id === id; })[0];
  }

  function optionLabel(stepId, optionId) {
    const step = stepById(stepId);
    if (!step) return "";
    const match = step.options.filter(function (option) { return option.id === optionId; })[0];
    return match ? match.label : "";
  }

  function nextStep(id) {
    const index = STEPS.findIndex(function (step) { return step.id === id; });
    return STEPS[Math.min(index + 1, STEPS.length - 1)].id;
  }

  function renderStory() {
    if (!storyEl) return;
    if (!state.place || !state.signal || !state.lens) {
      const missing = !state.place ? "a place" : !state.signal ? "a signal" : "a lens";
      storyEl.innerHTML =
        '<p class="type">Chain in progress</p>' +
        "<h3>Still waiting on " + missing + ".</h3>" +
        "<p>Pick each link. The brief stays on this page and uses no live feed yet.</p>";
      return;
    }

    const lens = LENS[state.lens];
    const extraKey = state.place + "-" + state.signal + "-" + state.lens;
    const extra = EXTRA[extraKey] || "The same chain can grow into a custom build for a team that needs to keep it.";
    storyEl.innerHTML =
      '<p class="type">Studio brief</p>' +
      "<h3>" + optionLabel("place", state.place) + " · " + optionLabel("signal", state.signal) + "</h3>" +
      "<p>On " + PLACE[state.place] + ", the chain watches for " + SIGNAL[state.signal] + ". " +
      lens.line + " Suggested studio tool: " + lens.name + ". " + extra + "</p>" +
      '<p class="chain-story-meta">' +
      optionLabel("place", state.place) + " → " +
      optionLabel("signal", state.signal) + " → " +
      optionLabel("lens", state.lens) + " → Story</p>";
  }

  function renderOptions() {
    const step = stepById(state.step);
    if (!step || !optionsEl || !promptEl) return;
    promptEl.textContent = step.prompt;
    optionsEl.innerHTML = "";
    optionsEl.hidden = step.id === "story";

    step.options.forEach(function (option) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "chain-option";
      button.setAttribute("data-chain-option", option.id);
      button.setAttribute("aria-pressed", state[step.id] === option.id ? "true" : "false");
      button.innerHTML = "<strong>" + option.label + "</strong><span>" + option.note + "</span>";
      button.addEventListener("click", function () {
        state[step.id] = option.id;
        state.step = nextStep(step.id);
        render();
      });
      optionsEl.appendChild(button);
    });
  }

  function renderSteps() {
    stepButtons.forEach(function (button) {
      const id = button.getAttribute("data-chain-step");
      const filled = id === "story" ? Boolean(state.place && state.signal && state.lens) : Boolean(state[id]);
      button.classList.toggle("is-active", state.step === id);
      button.classList.toggle("is-filled", filled);
      button.setAttribute("aria-pressed", state.step === id ? "true" : "false");
    });
  }

  function render() {
    renderSteps();
    renderOptions();
    renderStory();
  }

  stepButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      state.step = button.getAttribute("data-chain-step");
      render();
    });
  });

  render();
})();
