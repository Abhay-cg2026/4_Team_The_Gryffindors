/* ==========================================================================
   Humsafar — Public Homepage Logic (index.html)
   Allows direct exploration of all Humsafar features and route corridors.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {
  const formEl = document.getElementById("landing-search-form");
  const originInput = document.getElementById("landing-origin");
  const destInput = document.getElementById("landing-dest");
  const modeSelect = document.getElementById("landing-mode");
  const swapBtn = document.getElementById("landing-swap-btn");
  const clearBtn = document.getElementById("landing-clear-btn");
  const validationBox = document.getElementById("landing-validation");
  const gridEl = document.getElementById("featured-corridors-grid");
  const filterTabs = document.querySelectorAll(".filter-tab");

  const toggleStopsBtn = document.getElementById("toggle-stops-btn");
  const stopsDrawer = document.getElementById("stops-drawer");
  const homeCityFilter = document.getElementById("home-city-filter");
  const homeStopsGrid = document.getElementById("home-stops-grid");

  const current = getActiveSearch();
  if (originInput && destInput) {
    originInput.value = current.origin;
    destInput.value = current.destination;
  }
  if (modeSelect && current.mode) {
    modeSelect.value = current.mode;
  }

  /* Populate Dynamic Sample Dataset Counts (How Humsafar Works + Hero Snapshot) */
  const hubsEl = document.getElementById("how-count-hubs");
  const routesEl = document.getElementById("how-count-routes");
  const transfersEl = document.getElementById("how-count-transfers");
  const corridorsEl = document.getElementById("how-count-corridors");
  const heroAmdRoutesEl = document.getElementById("hero-amd-routes");
  const heroAmdStopsEl = document.getElementById("hero-amd-stops");

  let transferCount = 0;
  for (let t = 0; t < SAMPLE_ROUTES.length; t++) {
    if (SAMPLE_ROUTES[t].transfers) {
      transferCount += SAMPLE_ROUTES[t].transfers.length;
    }
  }

  let amdRouteCount = 0;
  for (let r = 0; r < SAMPLE_ROUTES.length; r++) {
    if (SAMPLE_ROUTES[r].id.indexOf("R_AMD_") === 0) {
      amdRouteCount++;
    }
  }

  let amdStopCount = 0;
  for (let s = 0; s < HUMSAFAR_STOPS.length; s++) {
    if (HUMSAFAR_STOPS[s].city === "Ahmedabad") {
      amdStopCount++;
    }
  }

  if (hubsEl) {
    hubsEl.textContent = String(HUMSAFAR_STOPS.length);
  }
  if (routesEl) {
    routesEl.textContent = String(SAMPLE_ROUTES.length);
  }
  if (transfersEl) {
    transfersEl.textContent = String(transferCount);
  }
  if (corridorsEl) {
    corridorsEl.textContent = String(FEATURED_CORRIDORS.length);
  }
  if (heroAmdRoutesEl) {
    heroAmdRoutesEl.textContent = String(amdRouteCount);
  }
  if (heroAmdStopsEl) {
    heroAmdStopsEl.textContent = String(amdStopCount);
  }

  /* No auth barriers on homepage navigation */

  /* Collapsible Stops Picker */
  function renderStopsPicker(cityVal) {
    if (!homeStopsGrid) {
      return;
    }
    homeStopsGrid.innerHTML = "";
    for (let i = 0; i < HUMSAFAR_STOPS.length; i++) {
      const s = HUMSAFAR_STOPS[i];
      if (cityVal !== "all" && s.city !== cityVal) {
        continue;
      }
      const box = document.createElement("div");
      box.className = "stop-pick-card";

      const title = document.createElement("strong");
      title.style.fontSize = "0.875rem";
      title.textContent = s.name;

      const btns = document.createElement("div");
      btns.className = "stop-pick-actions";

      const startBtn = document.createElement("button");
      startBtn.type = "button";
      startBtn.className = "btn btn-secondary btn-sm";
      startBtn.textContent = "Origin";
      startBtn.addEventListener("click", function () {
        originInput.value = s.name;
        originInput.classList.remove("is-invalid");
        showToast("Starting location set to " + s.name);
      });

      const endBtn = document.createElement("button");
      endBtn.type = "button";
      endBtn.className = "btn btn-primary btn-sm";
      endBtn.textContent = "Destination";
      endBtn.addEventListener("click", function () {
        destInput.value = s.name;
        destInput.classList.remove("is-invalid");
        showToast("Destination set to " + s.name);
      });

      btns.appendChild(startBtn);
      btns.appendChild(endBtn);
      box.appendChild(title);
      box.appendChild(btns);
      homeStopsGrid.appendChild(box);
    }
  }

  if (toggleStopsBtn && stopsDrawer) {
    toggleStopsBtn.addEventListener("click", function () {
      const open = toggleStopsBtn.getAttribute("aria-expanded") === "true";
      toggleStopsBtn.setAttribute("aria-expanded", open ? "false" : "true");
      toggleStopsBtn.textContent = open ? "Browse Stops" : "Hide Stops";
      stopsDrawer.hidden = open;
      if (!open) {
        renderStopsPicker(homeCityFilter ? homeCityFilter.value : "all");
      }
    });
  }

  if (homeCityFilter) {
    homeCityFilter.addEventListener("change", function () {
      renderStopsPicker(homeCityFilter.value);
    });
  }

  attachStopSuggestions(originInput, document.getElementById("landing-origin-suggestions"));
  attachStopSuggestions(destInput, document.getElementById("landing-dest-suggestions"));

  function showValidationError(message) {
    if (!validationBox) {
      return;
    }
    validationBox.textContent = message;
    validationBox.hidden = false;
  }

  function hideValidationError() {
    if (!validationBox) {
      return;
    }
    validationBox.hidden = true;
    validationBox.textContent = "";
  }

  if (swapBtn) {
    swapBtn.addEventListener("click", function () {
      const temp = originInput.value;
      originInput.value = destInput.value;
      destInput.value = temp;
      hideValidationError();
      showToast("Swapped starting location and destination.");
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", function () {
      originInput.value = "";
      destInput.value = "";
      modeSelect.value = "all";
      originInput.classList.remove("is-invalid");
      destInput.classList.remove("is-invalid");
      hideValidationError();
      originInput.focus();
    });
  }

  /* Quick Sample Trips */
  const presetButtons = document.querySelectorAll(".preset-btn");
  for (let p = 0; p < presetButtons.length; p++) {
    presetButtons[p].addEventListener("click", function () {
      const o = this.getAttribute("data-origin");
      const d = this.getAttribute("data-dest");
      originInput.value = o;
      destInput.value = d;
      hideValidationError();
      setActiveSearch(o, d, modeSelect.value);
      window.location.href = "routes/index.html";
    });
  }

  /* Search Form Submit (Validates then checks Auth before opening Route Planner) */
  if (formEl) {
    formEl.addEventListener("submit", function (e) {
      e.preventDefault();
      const originVal = originInput.value.trim();
      const destVal = destInput.value.trim();

      originInput.classList.remove("is-invalid");
      destInput.classList.remove("is-invalid");

      if (!originVal && !destVal) {
        originInput.classList.add("is-invalid");
        destInput.classList.add("is-invalid");
        showValidationError("Please enter both a starting location and a destination before searching.");
        return;
      }
      if (!originVal) {
        originInput.classList.add("is-invalid");
        showValidationError("Starting location cannot be empty. Pick a stop from the suggestions.");
        originInput.focus();
        return;
      }
      if (!destVal) {
        destInput.classList.add("is-invalid");
        showValidationError("Destination cannot be empty. Pick a destination stop from the suggestions.");
        destInput.focus();
        return;
      }
      if (originVal.toLowerCase() === destVal.toLowerCase()) {
        destInput.classList.add("is-invalid");
        showValidationError("Starting location and destination must be different stops.");
        return;
      }

      hideValidationError();
      setActiveSearch(originVal, destVal, modeSelect.value);
      window.location.href = "routes/index.html";
    });
  }

  /* Featured Trips Mosaic Gallery (Protected Clicks) */
  function renderFeaturedCorridors(filterType) {
    if (!gridEl) {
      return;
    }
    gridEl.innerHTML = "";
    let renderedCount = 0;

    for (let i = 0; i < FEATURED_CORRIDORS.length; i++) {
      const item = FEATURED_CORRIDORS[i];

      if (filterType === "ahmedabad" && item.category !== "ahmedabad") {
        continue;
      }
      if (filterType === "intercity" && item.category !== "intercity") {
        continue;
      }

      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "featured-tile lazy-card" + (renderedCount === 0 ? " is-hero-tile" : "");
      tile.setAttribute("aria-label", "Explore routes for " + item.title);

      const img = document.createElement("img");
      img.src = "src/assets/images/" + item.imageFile;
      img.alt = item.title;
      img.loading = "lazy";

      const scrim = document.createElement("span");
      scrim.className = "featured-tile-scrim";
      scrim.setAttribute("aria-hidden", "true");

      const caption = document.createElement("span");
      caption.className = "featured-tile-caption";

      const label = document.createElement("span");
      label.className = "featured-tile-label";
      label.textContent = item.title;

      const meta = document.createElement("span");
      meta.className = "featured-tile-meta";
      meta.textContent = item.typicalDuration + " · " + item.highlight;

      caption.appendChild(label);
      caption.appendChild(meta);

      tile.appendChild(img);
      tile.appendChild(scrim);
      tile.appendChild(caption);

      tile.addEventListener("click", function () {
        setActiveSearch(item.origin, item.destination, "all");
        window.location.href = "routes/index.html";
      });

      gridEl.appendChild(tile);
      renderedCount++;
    }
  }

  for (let t = 0; t < filterTabs.length; t++) {
    filterTabs[t].addEventListener("click", function () {
      for (let k = 0; k < filterTabs.length; k++) {
        filterTabs[k].classList.remove("is-active");
      }
      this.classList.add("is-active");
      const selectedFilter = this.getAttribute("data-filter");
      renderFeaturedCorridors(selectedFilter);
    });
  }

  renderFeaturedCorridors("ahmedabad");
});
