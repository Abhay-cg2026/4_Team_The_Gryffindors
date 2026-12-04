/* ==========================================================================
   Humsafar — Saved Journeys, Search History & Transit Reports (history/index.html)
   Strictly beginner-level vanilla JavaScript.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {
  const statsStripEl = document.getElementById("saved-stats-strip");
  const savedListEl = document.getElementById("saved-journeys-list");
  const historyListEl = document.getElementById("search-history-list");
  const clearHistoryBtn = document.getElementById("clear-history-btn");

  const tabBtns = document.querySelectorAll(".hist-tab");
  const savedPanel = document.getElementById("tab-saved-panel");
  const reportsPanel = document.getElementById("tab-reports-panel");

  const cityFilter = document.getElementById("report-city-filter");
  const printBtn = document.getElementById("print-report-btn");
  const kpiMount = document.getElementById("report-kpis");
  const distMount = document.getElementById("report-dist-bars");
  const tableBody = document.getElementById("report-table-body");

  /* Tab Switching */
  for (let t = 0; t < tabBtns.length; t++) {
    tabBtns[t].addEventListener("click", function () {
      for (let k = 0; k < tabBtns.length; k++) {
        tabBtns[k].classList.remove("is-active");
      }
      this.classList.add("is-active");
      const target = this.getAttribute("data-tab");
      if (target === "reports") {
        savedPanel.hidden = true;
        reportsPanel.hidden = false;
        renderReport();
      } else {
        savedPanel.hidden = false;
        reportsPanel.hidden = true;
      }
    });
  }

  function resolveStopCity(originName) {
    if (!originName) {
      return "";
    }
    for (let i = 0; i < HUMSAFAR_STOPS.length; i++) {
      if (HUMSAFAR_STOPS[i].name === originName) {
        return HUMSAFAR_STOPS[i].city;
      }
    }
    return originName;
  }

  function renderSavedStatsStrip(items) {
    if (!statsStripEl) {
      return;
    }
    statsStripEl.innerHTML = "";

    const totalSaved = items.length;
    let safeSaved = 0;
    let durationSum = 0;

    for (let i = 0; i < items.length; i++) {
      if (items[i].safetyStatus === "Safe") {
        safeSaved++;
      }
      durationSum += Number(items[i].totalTimeMins) || 0;
    }

    const avgMins = totalSaved > 0 ? Math.round(durationSum / totalSaved) : 0;
    const safePct = totalSaved > 0 ? Math.round((safeSaved / totalSaved) * 100) : 0;

    /* Card 1: Total Saved */
    const c1 = document.createElement("article");
    c1.className = "card saved-stat-card";
    c1.innerHTML =
      '<div>' +
        '<div class="saved-stat-label">Saved Routes</div>' +
        '<div class="saved-stat-val tabular-nums">' + totalSaved + '</div>' +
      '</div>';

    /* Card 2: Safe Transfer Saved */
    const c2 = document.createElement("article");
    c2.className = "card saved-stat-card";
    c2.innerHTML =
      '<div>' +
        '<div class="saved-stat-label">Safe Transfer Saved</div>' +
        '<div class="saved-stat-val tabular-nums">' + safeSaved + '</div>' +
      '</div>';

    /* Card 3: Average Duration */
    const c3 = document.createElement("article");
    c3.className = "card saved-stat-card";
    c3.innerHTML =
      '<div>' +
        '<div class="saved-stat-label">Avg Saved Duration</div>' +
        '<div class="saved-stat-val tabular-nums">' + (totalSaved > 0 ? formatDuration(avgMins) : "0 min") + '</div>' +
      '</div>';

    /* Card 4: CSS Circular Safety Ring */
    const c4 = document.createElement("article");
    c4.className = "card saved-stat-card";

    const ring = document.createElement("div");
    ring.className = "progress-ring";
    ring.style.setProperty("--ring-pct", safePct + "%");
    ring.style.setProperty("--ring-color", safePct >= 60 ? "var(--success-green)" : "var(--brand-blue)");
    const ringInner = document.createElement("div");
    ringInner.className = "progress-ring-inner tabular-nums";
    ringInner.textContent = safePct + "%";
    ring.appendChild(ringInner);

    const c4Text = document.createElement("div");
    c4Text.innerHTML =
      '<div class="saved-stat-label">Safe Share</div>' +
      '<div class="saved-stat-val" style="font-size:1rem;">' + (totalSaved > 0 ? safePct + "% Safe" : "No Trips") + '</div>';

    c4.appendChild(ring);
    c4.appendChild(c4Text);

    statsStripEl.appendChild(c1);
    statsStripEl.appendChild(c2);
    statsStripEl.appendChild(c3);
    statsStripEl.appendChild(c4);
  }

  function renderSavedJourneys() {
    const items = getSavedJourneys();
    renderSavedStatsStrip(items);
    savedListEl.innerHTML = "";

    if (items.length === 0) {
      savedListEl.innerHTML =
        '<div class="empty-state">' +
          '<h3>No saved journeys yet</h3>' +
          '<p>Click "Save Route" on any route in Route Planner or Timeline to keep it here.</p>' +
          '<a class="btn btn-primary btn-sm" href="../routes/index.html">Browse Routes</a>' +
        '</div>';
      return;
    }

    for (let i = 0; i < items.length; i++) {
      const entry = items[i];
      const box = document.createElement("article");
      box.className = "saved-item lazy-card";

      const top = document.createElement("div");
      top.className = "saved-item-top";

      const title = document.createElement("h3");
      title.className = "saved-item-title";
      title.textContent = entry.routeName + " (" + entry.origin + " → " + entry.destination + ")";

      const status = document.createElement("span");
      let stCls = "status-safe";
      if (entry.safetyStatus === "Risky") {
        stCls = "status-risky";
      } else if (entry.safetyStatus === "Tight") {
        stCls = "status-tight";
      }
      status.className = "status-label " + stCls;
      status.textContent = entry.safetyStatus + " Transfer";

      top.appendChild(title);
      top.appendChild(status);

      const meta = document.createElement("div");
      meta.className = "meta-line tabular-nums";
      meta.textContent =
        "Buses: " + entry.buses.join(" → ") +
        " · Duration: " + formatDuration(entry.totalTimeMins) +
        " · Est. ₹" + (entry.fareInr || 20) +
        " · Saved " + entry.savedAt;

      const actions = document.createElement("div");
      actions.className = "saved-item-actions";

      const openRoutesBtn = document.createElement("button");
      openRoutesBtn.type = "button";
      openRoutesBtn.className = "btn btn-primary btn-sm";
      openRoutesBtn.textContent = "Reopen Timeline";
      openRoutesBtn.addEventListener("click", function () {
        setActiveSearch(entry.origin, entry.destination, "all");
        setSelectedRouteId(entry.id);
        window.location.href = "../timeline/index.html";
      });

      const compareBtn = document.createElement("button");
      compareBtn.type = "button";
      compareBtn.className = "btn btn-secondary btn-sm";
      compareBtn.textContent = "Compare Corridor";
      compareBtn.addEventListener("click", function () {
        setActiveSearch(entry.origin, entry.destination, "all");
        setSelectedRouteId(entry.id);
        window.location.href = "../routes/index.html";
      });

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "btn btn-danger btn-sm";
      removeBtn.textContent = "Remove";
      removeBtn.addEventListener("click", function () {
        removeSavedJourney(i);
        renderSavedJourneys();
        showToast("Removed saved journey.");
      });

      actions.appendChild(openRoutesBtn);
      actions.appendChild(compareBtn);
      actions.appendChild(removeBtn);

      box.appendChild(top);
      box.appendChild(meta);
      box.appendChild(actions);
      savedListEl.appendChild(box);
    }
  }

  function renderSearchHistory() {
    const history = getSearchHistory();
    historyListEl.innerHTML = "";

    if (history.length === 0) {
      historyListEl.innerHTML =
        '<div class="empty-state">' +
          '<h3>Search history is empty</h3>' +
          '<p>Corridors you search from Home or Route Planner appear here automatically.</p>' +
        '</div>';
      return;
    }

    for (let i = 0; i < history.length; i++) {
      const h = history[i];
      const box = document.createElement("article");
      box.className = "saved-item";

      const title = document.createElement("h3");
      title.className = "saved-item-title";
      title.textContent = h.origin + " → " + h.destination;

      const meta = document.createElement("div");
      meta.className = "meta-line";
      meta.style.marginTop = "0.25rem";
      meta.textContent = "Mode: " + (h.mode === "all" ? "All Buses" : h.mode) + " · Checked at " + h.searchedAt;

      const actions = document.createElement("div");
      actions.className = "saved-item-actions";

      const rerunBtn = document.createElement("button");
      rerunBtn.type = "button";
      rerunBtn.className = "btn btn-secondary btn-sm";
      rerunBtn.textContent = "Search Again";
      rerunBtn.addEventListener("click", function () {
        setActiveSearch(h.origin, h.destination, h.mode);
        window.location.href = "../routes/index.html";
      });

      actions.appendChild(rerunBtn);
      box.appendChild(title);
      box.appendChild(meta);
      box.appendChild(actions);
      historyListEl.appendChild(box);
    }
  }

  function renderReport() {
    if (!kpiMount || !distMount || !tableBody) {
      return;
    }
    const filterVal = cityFilter ? cityFilter.value : "all";
    const filtered = [];

    for (let i = 0; i < SAMPLE_ROUTES.length; i++) {
      const r = SAMPLE_ROUTES[i];
      const city = resolveStopCity(r.origin);
      if (filterVal === "all" || city === filterVal || r.origin.indexOf(filterVal) !== -1) {
        filtered.push(r);
      }
    }

    let safeCount = 0;
    let tightCount = 0;
    let riskyCount = 0;
    let totalDuration = 0;

    for (let j = 0; j < filtered.length; j++) {
      const safety = evaluateRouteSafety(filtered[j]);
      totalDuration += filtered[j].totalTimeMins;
      if (safety.overallStatus === "Risky") {
        riskyCount++;
      } else if (safety.overallStatus === "Tight") {
        tightCount++;
      } else {
        safeCount++;
      }
    }

    const avgMins = filtered.length > 0 ? Math.round(totalDuration / filtered.length) : 0;

    kpiMount.innerHTML = "";
    const kpiData = [
      { label: "Routes Evaluated", val: String(filtered.length), note: "Sample schedules" },
      { label: "Safe Transfer Routes", val: String(safeCount), note: "Comfortable buffer" },
      { label: "Risky Connections", val: String(riskyCount), note: "Below minimum gap" },
      { label: "Avg Journey Time", val: formatDuration(avgMins), note: "Filtered corridors" }
    ];

    for (let k = 0; k < kpiData.length; k++) {
      const card = document.createElement("article");
      card.className = "card";
      card.innerHTML =
        '<div class="meta-line">' + kpiData[k].label + '</div>' +
        '<div style="font-size:1.625rem;font-weight:700;margin:0.25rem 0;" class="tabular-nums">' + kpiData[k].val + '</div>' +
        '<div class="meta-line">' + kpiData[k].note + '</div>';
      kpiMount.appendChild(card);
    }

    distMount.innerHTML = "";
    const total = Math.max(1, filtered.length);
    const distItems = [
      { label: "Safe Transfers", count: safeCount, cls: "dist-fill-safe" },
      { label: "Tight Transfers", count: tightCount, cls: "dist-fill-tight" },
      { label: "Risky Transfers", count: riskyCount, cls: "dist-fill-risky" }
    ];

    for (let d = 0; d < distItems.length; d++) {
      const item = distItems[d];
      const pct = Math.round((item.count / total) * 100);
      const wrap = document.createElement("div");

      const head = document.createElement("div");
      head.className = "dist-row-head";
      const lblSpan = document.createElement("span");
      lblSpan.textContent = item.label;
      const valSpan = document.createElement("span");
      valSpan.className = "tabular-nums";
      valSpan.textContent = item.count + " routes (" + pct + "%)";
      head.appendChild(lblSpan);
      head.appendChild(valSpan);

      const track = document.createElement("div");
      track.className = "dist-track";
      const fill = document.createElement("div");
      fill.className = item.cls;
      fill.style.width = pct + "%";
      track.appendChild(fill);

      wrap.appendChild(head);
      wrap.appendChild(track);
      distMount.appendChild(wrap);
    }

    tableBody.innerHTML = "";
    for (let m = 0; m < filtered.length; m++) {
      const r = filtered[m];
      const safety = evaluateRouteSafety(r);
      const tr = document.createElement("tr");

      const tdCorr = document.createElement("td");
      tdCorr.textContent = r.origin + " → " + r.destination;

      const tdName = document.createElement("td");
      tdName.textContent = r.routeName;

      const tdBus = document.createElement("td");
      tdBus.textContent = r.buses.join(" → ");

      const tdDur = document.createElement("td");
      tdDur.className = "tabular-nums";
      tdDur.textContent = formatDuration(r.totalTimeMins);

      const tdWait = document.createElement("td");
      tdWait.className = "tabular-nums";
      tdWait.textContent = r.waitingTimeMins + "m / " + r.walkingTimeMins + "m";

      const tdSafe = document.createElement("td");
      const badge = document.createElement("span");
      badge.className = "status-label " + safety.statusClass;
      badge.textContent = safety.overallStatus;
      tdSafe.appendChild(badge);

      const tdScore = document.createElement("td");
      tdScore.className = "tabular-nums";
      tdScore.textContent = String(calculateRouteScore(r));

      const tdAction = document.createElement("td");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-secondary btn-sm";
      btn.textContent = "Open";
      btn.addEventListener("click", function () {
        setActiveSearch(r.origin, r.destination, "all");
        setSelectedRouteId(r.id);
        window.location.href = "../routes/index.html";
      });
      tdAction.appendChild(btn);

      tr.appendChild(tdCorr);
      tr.appendChild(tdName);
      tr.appendChild(tdBus);
      tr.appendChild(tdDur);
      tr.appendChild(tdWait);
      tr.appendChild(tdSafe);
      tr.appendChild(tdScore);
      tr.appendChild(tdAction);
      tableBody.appendChild(tr);
    }
  }

  if (clearHistoryBtn) {
    clearHistoryBtn.addEventListener("click", function () {
      clearSearchHistory();
      renderSearchHistory();
      showToast("Search history cleared from this browser.");
    });
  }

  if (cityFilter) {
    cityFilter.addEventListener("change", renderReport);
  }

  if (printBtn) {
    printBtn.addEventListener("click", function () {
      window.print();
    });
  }

  renderSavedJourneys();
  renderSearchHistory();
});
