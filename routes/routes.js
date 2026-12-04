/* ==========================================================================
   Humsafar — Available Routes & Best Route Recommendation (routes/index.html)
   Displays full route card details openly + visual summary statistics & landmarks.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {
  const headingEl = document.getElementById("routes-heading");
  const pairLabel = document.getElementById("routes-pair-label");
  const modeFilter = document.getElementById("routes-mode-filter");
  const swapBtn = document.getElementById("routes-swap-btn");
  const summaryStatsEl = document.getElementById("routes-summary-stats");
  const spotlightEl = document.getElementById("best-route-spotlight");
  const resultsSection = document.getElementById("routes-results-section");
  const countTitle = document.getElementById("routes-count-title");
  const cardsContainer = document.getElementById("routes-cards-container");
  const emptyState = document.getElementById("routes-empty-state");
  const fallbackBox = document.getElementById("routes-fallback-suggestions");

  const active = getActiveSearch();
  if (modeFilter && active.mode) {
    modeFilter.value = active.mode;
  }

  function renderSummaryStats(routes, bestRouteObj) {
    if (!summaryStatsEl) {
      return;
    }
    let safeCount = 0;
    let lowestFare = routes[0].fareInr || 20;
    for (let i = 0; i < routes.length; i++) {
      if (!evaluateRouteSafety(routes[i]).hasRiskyTransfer) {
        safeCount++;
      }
      if ((routes[i].fareInr || 9999) < lowestFare) {
        lowestFare = routes[i].fareInr;
      }
    }

    summaryStatsEl.innerHTML = "";
    summaryStatsEl.hidden = false;

    const stats = [
      { label: "Routes Discovered", val: String(routes.length), sub: "Sample options compared" },
      { label: "Recommended Time", val: formatDuration(bestRouteObj.totalTimeMins), sub: bestRouteObj.routeName },
      { label: "Safe Options", val: safeCount + " of " + routes.length, sub: "Zero risky connections" },
      { label: "Starting Fare", val: "₹" + lowestFare, sub: "Estimated demo fare" }
    ];

    for (let k = 0; k < stats.length; k++) {
      const card = document.createElement("article");
      card.className = "card";
      const lbl = document.createElement("div");
      lbl.className = "meta-line";
      lbl.textContent = stats[k].label;

      const val = document.createElement("div");
      val.className = "route-mini-stat-val tabular-nums";
      val.textContent = stats[k].val;

      const sub = document.createElement("div");
      sub.className = "meta-line";
      sub.textContent = stats[k].sub;

      card.appendChild(lbl);
      card.appendChild(val);
      card.appendChild(sub);
      summaryStatsEl.appendChild(card);
    }
  }

  function renderRoutesView() {
    const search = getActiveSearch();
    const selectedMode = modeFilter ? modeFilter.value : "all";

    if (headingEl) {
      headingEl.textContent = "Routes: " + search.origin + " to " + search.destination;
    }
    if (pairLabel) {
      pairLabel.textContent = search.origin + " → " + search.destination;
    }

    const routes = findRoutesForJourney(search.origin, search.destination, selectedMode);

    if (routes.length === 0) {
      if (summaryStatsEl) {
        summaryStatsEl.hidden = true;
      }
      spotlightEl.hidden = true;
      resultsSection.hidden = true;
      emptyState.hidden = false;
      renderFallbackCorridors();
      return;
    }

    emptyState.hidden = true;
    resultsSection.hidden = false;

    const analysis = analyzeRouteSet(routes);
    if (countTitle) {
      countTitle.textContent = routes.length + " Alternative Routes Found";
    }

    let bestRouteObj = routes[0];
    let maxMins = 1;
    for (let i = 0; i < routes.length; i++) {
      if (routes[i].id === analysis.bestRouteId) {
        bestRouteObj = routes[i];
      }
      if (routes[i].totalTimeMins > maxMins) {
        maxMins = routes[i].totalTimeMins;
      }
    }
    renderSummaryStats(routes, bestRouteObj);
    renderSpotlight(bestRouteObj, analysis.explanation);

    cardsContainer.innerHTML = "";
    for (let j = 0; j < routes.length; j++) {
      const r = routes[j];
      const safety = evaluateRouteSafety(r);
      const isBest = r.id === analysis.bestRouteId;
      const isFastest = r.id === analysis.fastestRouteId;
      const card = document.createElement("article");
      card.className = "card card-interactive lazy-card";

      const header = document.createElement("div");
      header.className = "route-card-header";

      const titleBlock = document.createElement("div");
      const meta = document.createElement("div");
      meta.className = "meta-line";
      let metaText = r.routeCode + " · " + r.modeCategory + " · Buses: " + r.buses.join(" → ");
      if (isFastest) {
        metaText += " · Fastest Duration";
      }
      meta.textContent = metaText;

      const title = document.createElement("h3");
      title.className = "route-title";
      title.textContent = r.routeName;

      titleBlock.appendChild(meta);
      titleBlock.appendChild(title);

      const rightBlock = document.createElement("div");
      const dur = document.createElement("div");
      dur.className = "route-duration-big tabular-nums";
      dur.textContent = formatDuration(r.totalTimeMins);

      const arrival = document.createElement("div");
      arrival.className = "meta-line tabular-nums";
      arrival.textContent = r.departureTime + " → Est. " + r.arrivalTime;

      rightBlock.appendChild(dur);
      rightBlock.appendChild(arrival);

      header.appendChild(titleBlock);
      header.appendChild(rightBlock);

      const metrics = document.createElement("div");
      metrics.className = "route-metrics-row";

      const transferCount = r.transfers ? r.transfers.length : 0;
      const metricItems = [
        { label: "Bus Changes", val: transferCount === 0 ? "Direct (0 changes)" : transferCount + (transferCount === 1 ? " change" : " changes") },
        { label: "Waiting Time", val: r.waitingTimeMins + " min" },
        { label: "Walking Time", val: r.walkingTimeMins + " min" },
        { label: "Est. Fare", val: "₹" + (r.fareInr || 20) },
        { label: "Sample Score", val: calculateRouteScore(r) + " pts" }
      ];

      for (let m = 0; m < metricItems.length; m++) {
        const mBox = document.createElement("div");
        const mLbl = document.createElement("div");
        mLbl.className = "metric-item-label";
        mLbl.textContent = metricItems[m].label;
        const mVal = document.createElement("div");
        mVal.className = "metric-item-val tabular-nums";
        mVal.textContent = metricItems[m].val;
        mBox.appendChild(mLbl);
        mBox.appendChild(mVal);
        metrics.appendChild(mBox);
      }

      /* Visual Time Bar */
      const barWrap = document.createElement("div");
      barWrap.className = "route-bar-wrap";
      const barTrack = document.createElement("div");
      barTrack.className = "route-bar-track";
      const barFill = document.createElement("div");
      barFill.className = "route-bar-fill";
      if (isBest) {
        barFill.classList.add("is-best");
      } else if (safety.hasRiskyTransfer) {
        barFill.classList.add("is-risky");
      }
      const pct = Math.max(18, Math.round((r.totalTimeMins / maxMins) * 100));
      barFill.style.width = pct + "%";
      barTrack.appendChild(barFill);
      barWrap.appendChild(barTrack);

      /* Full Stops & Landmark Guidance Shown Openly */
      const stopsBlock = document.createElement("div");
      stopsBlock.className = "route-stops-block";

      const startEndP = document.createElement("p");
      startEndP.className = "stops-summary";
      startEndP.textContent = "Boarding: " + r.startStop + "  |  Drop-off: " + r.endStop;

      const interP = document.createElement("p");
      interP.className = "stops-summary";
      interP.textContent = "Intermediate stops: " + r.intermediateStops.join(" → ");

      stopsBlock.appendChild(startEndP);
      stopsBlock.appendChild(interP);

      if (r.landmarkTip) {
        const landmarkDiv = document.createElement("div");
        landmarkDiv.className = "landmark-note";
        landmarkDiv.textContent = "Landmark Guide: " + r.landmarkTip;
        stopsBlock.appendChild(landmarkDiv);
      }

      if (safety.hasRiskyTransfer) {
        const warnBanner = document.createElement("div");
        warnBanner.className = "alert-banner alert-error";
        warnBanner.textContent = "Warning: This transfer is too tight. You may miss the connecting bus at " + safety.evaluatedTransfers[0].stopName + " (" + safety.evaluatedTransfers[0].availableMins + " min available vs " + safety.evaluatedTransfers[0].requiredMins + " min required).";
        stopsBlock.appendChild(warnBanner);
      } else if (safety.hasTightTransfer) {
        const tightBanner = document.createElement("div");
        tightBanner.className = "alert-banner alert-warning";
        tightBanner.textContent = "Tight transfer: " + safety.evaluatedTransfers[0].availableMins + " minutes available at " + safety.evaluatedTransfers[0].stopName + ".";
        stopsBlock.appendChild(tightBanner);
      }

      const footer = document.createElement("div");
      footer.className = "route-card-actions";

      const statusWrap = document.createElement("div");
      statusWrap.style.display = "flex";
      statusWrap.style.gap = "0.5rem";
      statusWrap.style.flexWrap = "wrap";

      if (isBest) {
        const bestBadge = document.createElement("span");
        bestBadge.className = "status-label status-recommended";
        bestBadge.textContent = "Best Overall";
        statusWrap.appendChild(bestBadge);
      }

      const safetyBadge = document.createElement("span");
      safetyBadge.className = "status-label " + safety.statusClass;
      safetyBadge.textContent = safety.overallStatus + " Transfer";
      statusWrap.appendChild(safetyBadge);

      const btnRow = document.createElement("div");
      btnRow.className = "action-btn-row";

      const timelineBtn = document.createElement("button");
      timelineBtn.type = "button";
      timelineBtn.className = "btn btn-primary btn-sm";
      timelineBtn.textContent = "Timeline & I'm Lost";
      timelineBtn.addEventListener("click", function () {
        setSelectedRouteId(r.id);
        window.location.href = "../timeline/index.html";
      });

      const transferBtn = document.createElement("button");
      transferBtn.type = "button";
      transferBtn.className = "btn btn-secondary btn-sm";
      transferBtn.textContent = "Transfer Check";
      transferBtn.addEventListener("click", function () {
        setSelectedRouteId(r.id);
        window.location.href = "../transfer/index.html";
      });

      const saveBtn = document.createElement("button");
      saveBtn.type = "button";
      saveBtn.className = "btn btn-ghost btn-sm";
      saveBtn.textContent = "Save";
      saveBtn.addEventListener("click", function () {
        const res = saveRouteToBookmarks(r);
        showToast(res.message);
      });

      btnRow.appendChild(timelineBtn);
      btnRow.appendChild(transferBtn);
      btnRow.appendChild(saveBtn);

      footer.appendChild(statusWrap);
      footer.appendChild(btnRow);

      card.appendChild(header);
      card.appendChild(metrics);
      card.appendChild(barWrap);
      card.appendChild(stopsBlock);
      card.appendChild(footer);
      cardsContainer.appendChild(card);
    }
  }

  function renderSpotlight(bestRoute, explanation) {
    spotlightEl.innerHTML = "";
    spotlightEl.hidden = false;

    const safety = evaluateRouteSafety(bestRoute);
    const transferCount = bestRoute.transfers ? bestRoute.transfers.length : 0;

    const top = document.createElement("div");
    top.className = "spotlight-top";

    const left = document.createElement("div");
    const badge = document.createElement("span");
    badge.className = "status-label status-recommended";
    badge.textContent = "Best Route Recommendation";

    const title = document.createElement("h2");
    title.className = "spotlight-title";
    title.textContent = bestRoute.routeName + " (" + bestRoute.buses.join(" → ") + ")";

    left.appendChild(badge);
    left.appendChild(title);

    const actions = document.createElement("div");
    actions.className = "action-btn-row";

    const openTimeline = document.createElement("button");
    openTimeline.type = "button";
    openTimeline.className = "btn btn-primary btn-sm";
    openTimeline.textContent = "Follow Timeline";
    openTimeline.addEventListener("click", function () {
      setSelectedRouteId(bestRoute.id);
      window.location.href = "../timeline/index.html";
    });

    const saveBest = document.createElement("button");
    saveBest.type = "button";
    saveBest.className = "btn btn-secondary btn-sm";
    saveBest.textContent = "Save Route";
    saveBest.addEventListener("click", function () {
      const res = saveRouteToBookmarks(bestRoute);
      showToast(res.message);
    });

    actions.appendChild(openTimeline);
    actions.appendChild(saveBest);
    top.appendChild(left);
    top.appendChild(actions);

    const reasonBox = document.createElement("p");
    reasonBox.className = "spotlight-reason";
    reasonBox.textContent = explanation;

    const factors = document.createElement("div");
    factors.className = "score-factors-grid";

    const factorList = [
      { l: "Total Time", v: formatDuration(bestRoute.totalTimeMins) },
      { l: "Bus Changes", v: transferCount === 0 ? "0 (Direct)" : String(transferCount) },
      { l: "Waiting", v: bestRoute.waitingTimeMins + " min" },
      { l: "Est. Fare", v: "₹" + (bestRoute.fareInr || 20) },
      { l: "Transfer Safety", v: safety.overallStatus }
    ];

    for (let f = 0; f < factorList.length; f++) {
      const fBox = document.createElement("div");
      fBox.className = "factor-box";
      const fl = document.createElement("div");
      fl.className = "factor-label";
      fl.textContent = factorList[f].l;
      const fv = document.createElement("div");
      fv.className = "factor-value tabular-nums";
      fv.textContent = factorList[f].v;
      fBox.appendChild(fl);
      fBox.appendChild(fv);
      factors.appendChild(fBox);
    }

    spotlightEl.appendChild(top);
    spotlightEl.appendChild(reasonBox);
    spotlightEl.appendChild(factors);
  }

  function renderFallbackCorridors() {
    if (!fallbackBox) {
      return;
    }
    fallbackBox.innerHTML = "";
    const resetFilterBtn = document.createElement("button");
    resetFilterBtn.type = "button";
    resetFilterBtn.className = "btn btn-secondary btn-sm";
    resetFilterBtn.textContent = "Show All Bus Options";
    resetFilterBtn.addEventListener("click", function () {
      modeFilter.value = "all";
      const s = getActiveSearch();
      setActiveSearch(s.origin, s.destination, "all");
      renderRoutesView();
    });
    fallbackBox.appendChild(resetFilterBtn);

    const limit = Math.min(4, FEATURED_CORRIDORS.length);
    for (let i = 0; i < limit; i++) {
      const c = FEATURED_CORRIDORS[i];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-primary btn-sm";
      btn.textContent = c.title;
      btn.addEventListener("click", function () {
        modeFilter.value = "all";
        setActiveSearch(c.origin, c.destination, "all");
        renderRoutesView();
      });
      fallbackBox.appendChild(btn);
    }
  }

  if (modeFilter) {
    modeFilter.addEventListener("change", function () {
      const s = getActiveSearch();
      setActiveSearch(s.origin, s.destination, modeFilter.value);
      renderRoutesView();
    });
  }

  if (swapBtn) {
    swapBtn.addEventListener("click", function () {
      const s = getActiveSearch();
      setActiveSearch(s.destination, s.origin, modeFilter ? modeFilter.value : "all");
      renderRoutesView();
      showToast("Reversed journey direction.");
    });
  }

  renderRoutesView();
});
