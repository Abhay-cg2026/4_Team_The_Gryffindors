/* ==========================================================================
   Humsafar — Smart Bus Transfer Analysis Logic (transfer/index.html)
   Strictly beginner-level vanilla JavaScript.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {
  const pairLabel = document.getElementById("transfer-pair-label");
  const routeSelect = document.getElementById("transfer-route-select");
  const summaryMount = document.getElementById("transfer-summary-mount");
  const detailsMount = document.getElementById("transfer-details-mount");
  const saferBox = document.getElementById("safer-alternative-box");
  const delayBtns = document.querySelectorAll(".delay-btn");

  const search = getActiveSearch();
  if (pairLabel) {
    pairLabel.textContent = search.origin + " → " + search.destination;
  }

  const routes = findRoutesForJourney(search.origin, search.destination, "all");
  let simulatedDelay = 0;

  if (routes.length === 0) {
    if (summaryMount) {
      summaryMount.innerHTML = "";
    }
    detailsMount.innerHTML =
      '<div class="empty-state">' +
        '<h3>No routes loaded</h3>' +
        '<p>Please choose a corridor in Route Planner or Home first.</p>' +
        '<a class="btn btn-primary" href="../routes/index.html">Open Route Planner</a>' +
      '</div>';
    return;
  }

  const activeRoute = resolveActiveRoute();
  routeSelect.innerHTML = "";
  for (let i = 0; i < routes.length; i++) {
    const r = routes[i];
    const opt = document.createElement("option");
    opt.value = r.id;
    const safety = evaluateRouteSafety(r);
    const changesLen = r.transfers ? r.transfers.length : 0;
    opt.textContent = r.routeName + " — " + safety.overallStatus + " (" + changesLen + " changes)";
    if (activeRoute && r.id === activeRoute.id) {
      opt.selected = true;
    }
    routeSelect.appendChild(opt);
  }

  function findRouteById(id) {
    for (let i = 0; i < routes.length; i++) {
      if (routes[i].id === id) {
        return routes[i];
      }
    }
    return routes[0];
  }

  function findSaferAlternative(currentId) {
    const analysis = analyzeRouteSet(routes);
    if (analysis && analysis.bestRouteId !== currentId) {
      const best = findRouteById(analysis.bestRouteId);
      if (!evaluateRouteSafety(best).hasRiskyTransfer) {
        return best;
      }
    }
    for (let i = 0; i < routes.length; i++) {
      if (routes[i].id !== currentId && !evaluateRouteSafety(routes[i]).hasRiskyTransfer) {
        return routes[i];
      }
    }
    return null;
  }

  function renderSummaryStrip(selectedRoute) {
    if (!summaryMount) {
      return;
    }
    summaryMount.innerHTML = "";

    let safeCount = 0;
    let totalChanges = selectedRoute.transfers ? selectedRoute.transfers.length : 0;
    let minMargin = 0;
    let statusTitle = "Safe Direct";
    let ringColor = "var(--success-green)";
    let ringPct = 100;

    if (totalChanges > 0) {
      minMargin = 999;
      let anyRisky = false;
      let anyTight = false;

      for (let t = 0; t < selectedRoute.transfers.length; t++) {
        const ev = evaluateSingleTransfer(selectedRoute.transfers[t], simulatedDelay);
        const gap = ev.availableMins - ev.requiredMins;
        if (gap < minMargin) {
          minMargin = gap;
        }
        if (ev.status === "Safe") {
          safeCount++;
        } else if (ev.status === "Risky") {
          anyRisky = true;
        } else {
          anyTight = true;
        }
      }

      ringPct = Math.round((safeCount / totalChanges) * 100);
      if (anyRisky) {
        statusTitle = "Risky Connection";
        ringColor = "var(--risk-red)";
        if (ringPct === 0) {
          ringPct = 15;
        }
      } else if (anyTight) {
        statusTitle = "Tight Buffer";
        ringColor = "var(--warning-accent)";
        if (ringPct === 0) {
          ringPct = 55;
        }
      } else {
        statusTitle = "Safe Buffer";
        ringColor = "var(--success-green)";
      }
    }

    /* Card 1: Circular Ring Safety Health */
    const card1 = document.createElement("article");
    card1.className = "card transfer-summary-card";

    const ring = document.createElement("div");
    ring.className = "progress-ring";
    ring.style.setProperty("--ring-pct", ringPct + "%");
    ring.style.setProperty("--ring-color", ringColor);
    const ringInner = document.createElement("div");
    ringInner.className = "progress-ring-inner tabular-nums";
    ringInner.textContent = totalChanges === 0 ? "100%" : ringPct + "%";
    ring.appendChild(ringInner);

    const c1Info = document.createElement("div");
    const c1Lbl = document.createElement("div");
    c1Lbl.className = "transfer-stat-label";
    c1Lbl.textContent = "Transfer Safety Status";
    const c1Val = document.createElement("div");
    c1Val.className = "transfer-summary-val";
    c1Val.textContent = statusTitle;
    c1Info.appendChild(c1Lbl);
    c1Info.appendChild(c1Val);
    card1.appendChild(ring);
    card1.appendChild(c1Info);

    /* Card 2: Total Bus Changes & Margin */
    const card2 = document.createElement("article");
    card2.className = "card transfer-summary-card";
    const c2Info = document.createElement("div");
    const c2Lbl = document.createElement("div");
    c2Lbl.className = "transfer-stat-label";
    c2Lbl.textContent = "Tightest Buffer Margin";
    const c2Val = document.createElement("div");
    c2Val.className = "transfer-summary-val tabular-nums";
    if (totalChanges === 0) {
      c2Val.textContent = "0 Changes (Direct)";
    } else if (minMargin >= 0) {
      c2Val.textContent = "+" + minMargin + " min spare";
    } else {
      c2Val.textContent = minMargin + " min deficit";
    }
    c2Info.appendChild(c2Lbl);
    c2Info.appendChild(c2Val);
    card2.appendChild(c2Info);

    /* Card 3: Estimated Fare & Duration */
    const card3 = document.createElement("article");
    card3.className = "card transfer-summary-card";
    const c3Info = document.createElement("div");
    const c3Lbl = document.createElement("div");
    c3Lbl.className = "transfer-stat-label";
    c3Lbl.textContent = "Duration & Est. Fare";
    const c3Val = document.createElement("div");
    c3Val.className = "transfer-summary-val tabular-nums";
    c3Val.textContent = formatDuration(selectedRoute.totalTimeMins) + " · ₹" + (selectedRoute.fareInr || 20);
    c3Info.appendChild(c3Lbl);
    c3Info.appendChild(c3Val);
    card3.appendChild(c3Info);

    summaryMount.appendChild(card1);
    summaryMount.appendChild(card2);
    summaryMount.appendChild(card3);
  }

  function renderTransfers() {
    const selectedRoute = findRouteById(routeSelect.value);
    setSelectedRouteId(selectedRoute.id);
    renderSummaryStrip(selectedRoute);
    detailsMount.innerHTML = "";

    if (!selectedRoute.transfers || selectedRoute.transfers.length === 0) {
      const directCard = document.createElement("article");
      directCard.className = "card";

      const head = document.createElement("div");
      head.className = "transfer-card-head";
      const h2 = document.createElement("h2");
      h2.className = "section-heading";
      h2.style.margin = "0";
      h2.textContent = "Direct Service — Zero Transfers Required";
      const badge = document.createElement("span");
      badge.className = "status-label status-safe";
      badge.textContent = "Safe Transfer (No Change)";
      head.appendChild(h2);
      head.appendChild(badge);

      const okBanner = document.createElement("div");
      okBanner.className = "alert-banner alert-success";
      okBanner.textContent = "Because Bus " + selectedRoute.buses[0] + " runs end-to-end without changing buses, you carry zero missed-connection risk.";

      directCard.appendChild(head);
      directCard.appendChild(okBanner);

      if (selectedRoute.landmarkTip) {
        const lmBox = document.createElement("div");
        lmBox.className = "transfer-landmark-note";
        lmBox.textContent = "Landmark Tip: " + selectedRoute.landmarkTip;
        directCard.appendChild(lmBox);
      }

      const footerRow = document.createElement("div");
      footerRow.className = "transfer-card-footer";
      const tlBtn = document.createElement("a");
      tlBtn.className = "btn btn-secondary btn-sm";
      tlBtn.href = "../timeline/index.html";
      tlBtn.textContent = "Open Landmark & Recovery Guide";
      footerRow.appendChild(tlBtn);
      directCard.appendChild(footerRow);

      detailsMount.appendChild(directCard);
      saferBox.hidden = true;
      return;
    }

    let anyRiskyOrTight = false;

    for (let t = 0; t < selectedRoute.transfers.length; t++) {
      const rawT = selectedRoute.transfers[t];
      const evalT = evaluateSingleTransfer(rawT, simulatedDelay);
      if (evalT.status === "Risky" || evalT.status === "Tight") {
        anyRiskyOrTight = true;
      }

      const card = document.createElement("article");
      card.className = "card lazy-card";

      const head = document.createElement("div");
      head.className = "transfer-card-head";

      const headLeft = document.createElement("div");
      const h2 = document.createElement("h2");
      h2.className = "section-heading";
      h2.style.margin = "0";
      h2.textContent = "Transfer " + (t + 1) + ": " + evalT.stopName;
      headLeft.appendChild(h2);

      const statusBadge = document.createElement("span");
      statusBadge.className = "status-label " + evalT.statusClass;
      statusBadge.textContent = evalT.status + " Transfer";

      head.appendChild(headLeft);
      head.appendChild(statusBadge);

      const grid = document.createElement("div");
      grid.className = "transfer-grid";

      const cells = [
        { l: "Arrival Bus", v: evalT.fromBus },
        { l: "Arrival Time", v: evalT.arrivalTime + (simulatedDelay > 0 ? " (+" + simulatedDelay + "m test)" : "") },
        { l: "Departure Bus", v: evalT.toBus },
        { l: "Departure Time", v: evalT.departureTime },
        { l: "Available Transfer Time", v: evalT.availableMins + " minutes" },
        { l: "Required Minimum Time", v: evalT.requiredMins + " minutes" }
      ];

      for (let c = 0; c < cells.length; c++) {
        const cell = document.createElement("div");
        const cl = document.createElement("div");
        cl.className = "transfer-stat-label";
        cl.textContent = cells[c].l;
        const cv = document.createElement("div");
        cv.className = "transfer-stat-value tabular-nums";
        cv.textContent = cells[c].v;
        cell.appendChild(cl);
        cell.appendChild(cv);
        grid.appendChild(cell);
      }

      /* CSS Buffer Margin Bar */
      const meterBox = document.createElement("div");
      meterBox.className = "buffer-meter-box";
      const meterHead = document.createElement("div");
      meterHead.className = "buffer-meter-head";
      const meterLeft = document.createElement("span");
      meterLeft.textContent = "Transfer Buffer Ratio (" + evalT.availableMins + "m available vs " + evalT.requiredMins + "m needed)";
      const diffMins = evalT.availableMins - evalT.requiredMins;
      const meterRight = document.createElement("span");
      meterRight.className = "tabular-nums";
      meterRight.textContent = diffMins >= 0 ? "+" + diffMins + "m margin" : diffMins + "m short";
      meterHead.appendChild(meterLeft);
      meterHead.appendChild(meterRight);

      const track = document.createElement("div");
      track.className = "buffer-track";
      const fill = document.createElement("div");
      let fillCls = "is-safe";
      if (evalT.status === "Risky") {
        fillCls = "is-risky";
      } else if (evalT.status === "Tight") {
        fillCls = "is-tight";
      }
      fill.className = "buffer-fill " + fillCls;
      const pct = Math.min(100, Math.max(12, Math.round((evalT.availableMins / Math.max(1, evalT.requiredMins)) * 65)));
      fill.style.width = pct + "%";
      track.appendChild(fill);
      meterBox.appendChild(meterHead);
      meterBox.appendChild(track);

      const alertBox = document.createElement("div");
      if (evalT.status === "Risky") {
        alertBox.className = "alert-banner alert-error";
      } else if (evalT.status === "Tight") {
        alertBox.className = "alert-banner alert-warning";
      } else {
        alertBox.className = "alert-banner alert-success";
      }
      alertBox.textContent = evalT.message;

      const platformBox = document.createElement("div");
      platformBox.className = "transfer-landmark-note";
      platformBox.textContent = "Walking & Landmark Guidance: " + evalT.platformNote;

      const cardFooter = document.createElement("div");
      cardFooter.className = "transfer-card-footer";
      const tlBtn2 = document.createElement("a");
      tlBtn2.className = "btn btn-secondary btn-sm";
      tlBtn2.href = "../timeline/index.html";
      tlBtn2.textContent = "View Step Timeline & I'm Lost Guide";
      cardFooter.appendChild(tlBtn2);

      card.appendChild(head);
      card.appendChild(grid);
      card.appendChild(meterBox);
      card.appendChild(alertBox);
      card.appendChild(platformBox);
      card.appendChild(cardFooter);
      detailsMount.appendChild(card);
    }

    if (anyRiskyOrTight) {
      const saferAlt = findSaferAlternative(selectedRoute.id);
      if (saferAlt) {
        saferBox.hidden = false;
        saferBox.innerHTML = "";
        const h3 = document.createElement("h2");
        h3.className = "section-heading";
        h3.textContent = "Safer Alternative Route Available: " + saferAlt.routeName;

        const desc = document.createElement("p");
        desc.style.margin = "0";
        desc.textContent = "Switch to " + saferAlt.routeName + " (" + saferAlt.buses.join(" → ") + ") for a total journey time of " + formatDuration(saferAlt.totalTimeMins) + " (Est. ₹" + (saferAlt.fareInr || 20) + ") and a comfortable transfer window.";

        const actions = document.createElement("div");
        actions.className = "safer-actions";

        const switchBtn = document.createElement("button");
        switchBtn.type = "button";
        switchBtn.className = "btn btn-primary btn-sm";
        switchBtn.textContent = "Switch to Safer Route";
        switchBtn.addEventListener("click", function () {
          routeSelect.value = saferAlt.id;
          simulatedDelay = 0;
          for (let d = 0; d < delayBtns.length; d++) {
            delayBtns[d].classList.remove("is-active");
          }
          delayBtns[0].classList.add("is-active");
          renderTransfers();
          showToast("Switched to " + saferAlt.routeName);
        });

        const timelineLink = document.createElement("a");
        timelineLink.className = "btn btn-secondary btn-sm";
        timelineLink.href = "../timeline/index.html";
        timelineLink.textContent = "View Safer Timeline";
        timelineLink.addEventListener("click", function () {
          setSelectedRouteId(saferAlt.id);
        });

        actions.appendChild(switchBtn);
        actions.appendChild(timelineLink);

        saferBox.appendChild(h3);
        saferBox.appendChild(desc);
        saferBox.appendChild(actions);
      } else {
        saferBox.hidden = true;
      }
    } else {
      saferBox.hidden = true;
    }
  }

  routeSelect.addEventListener("change", renderTransfers);

  for (let i = 0; i < delayBtns.length; i++) {
    delayBtns[i].addEventListener("click", function () {
      for (let k = 0; k < delayBtns.length; k++) {
        delayBtns[k].classList.remove("is-active");
      }
      this.classList.add("is-active");
      simulatedDelay = Number(this.getAttribute("data-delay")) || 0;
      renderTransfers();
    });
  }

  renderTransfers();
});
