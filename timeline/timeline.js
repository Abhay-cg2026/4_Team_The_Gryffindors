/* ==========================================================================
   Humsafar — Visual Journey Timeline, Landmarks & "I'm Lost" Recovery Mode
   Strictly beginner-level vanilla JavaScript.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {
  const headingEl = document.getElementById("timeline-route-heading");
  const routeSelect = document.getElementById("timeline-route-select");
  const saveBtn = document.getElementById("timeline-save-btn");
  const overviewCard = document.getElementById("timeline-overview-card");
  const mapCanvas = document.getElementById("schematic-map-canvas");
  const timelineList = document.getElementById("vertical-timeline");

  const lostToggleBtn = document.getElementById("lost-mode-toggle");
  const lostCard = document.getElementById("lost-recovery-card");
  const lostCloseBtn = document.getElementById("lost-mode-close");
  const lostStopSelect = document.getElementById("lost-stop-select");
  const lostFindBtn = document.getElementById("lost-find-btn");
  const lostOutput = document.getElementById("lost-recovery-output");

  const search = getActiveSearch();
  const routes = findRoutesForJourney(search.origin, search.destination, "all");

  if (routes.length === 0) {
    headingEl.textContent = "No route selected";
    if (overviewCard) {
      overviewCard.hidden = true;
    }
    timelineList.innerHTML =
      '<li class="empty-state">' +
        '<h3>No route to display</h3>' +
        '<p>Please select a corridor in Route Planner or Home first.</p>' +
        '<a class="btn btn-primary" href="../routes/index.html">Open Route Planner</a>' +
      '</li>';
    return;
  }

  const active = resolveActiveRoute();
  routeSelect.innerHTML = "";
  for (let i = 0; i < routes.length; i++) {
    const opt = document.createElement("option");
    opt.value = routes[i].id;
    opt.textContent = routes[i].routeName + " (" + formatDuration(routes[i].totalTimeMins) + ")";
    if (active && routes[i].id === active.id) {
      opt.selected = true;
    }
    routeSelect.appendChild(opt);
  }

  function findRoute(id) {
    for (let i = 0; i < routes.length; i++) {
      if (routes[i].id === id) {
        return routes[i];
      }
    }
    return routes[0];
  }

  function findStopLandmark(stopText) {
    if (!stopText) {
      return "";
    }
    const clean = stopText.toLowerCase();
    for (let i = 0; i < HUMSAFAR_STOPS.length; i++) {
      const s = HUMSAFAR_STOPS[i];
      if (s.name.toLowerCase() === clean || clean.indexOf(s.name.toLowerCase()) !== -1) {
        return s.landmark || "";
      }
    }
    return "";
  }

  function findSaferRecoveryRoute(currentRoute) {
    const analysis = analyzeRouteSet(routes);
    if (analysis) {
      const best = findRoute(analysis.bestRouteId);
      if (best) {
        return best;
      }
    }
    return currentRoute;
  }

  function renderOverviewCard(route) {
    if (!overviewCard) {
      return;
    }
    overviewCard.innerHTML = "";
    const safety = evaluateRouteSafety(route);

    let ringPct = 95;
    let ringColor = "var(--success-green)";
    let safetyText = "Safe & Verified";
    if (safety.overallStatus === "Risky") {
      ringPct = 35;
      ringColor = "var(--risk-red)";
      safetyText = "Risky Transfer Warning";
    } else if (safety.overallStatus === "Tight") {
      ringPct = 65;
      ringColor = "var(--warning-accent)";
      safetyText = "Tight Connection";
    }

    const left = document.createElement("div");
    left.className = "timeline-overview-left";

    const ring = document.createElement("div");
    ring.className = "progress-ring";
    ring.style.setProperty("--ring-pct", ringPct + "%");
    ring.style.setProperty("--ring-color", ringColor);
    const ringInner = document.createElement("div");
    ringInner.className = "progress-ring-inner tabular-nums";
    ringInner.textContent = ringPct + "%";
    ring.appendChild(ringInner);

    const metaWrap = document.createElement("div");
    const h2 = document.createElement("h2");
    h2.className = "timeline-overview-title";
    h2.textContent = route.routeName + " · " + safetyText;

    const sub = document.createElement("div");
    sub.className = "meta-line tabular-nums";
    sub.textContent =
      "Buses: " + route.buses.join(" → ") +
      " · Duration: " + formatDuration(route.totalTimeMins) +
      " · Est. Fare: ₹" + (route.fareInr || 20);

    metaWrap.appendChild(h2);
    metaWrap.appendChild(sub);
    left.appendChild(ring);
    left.appendChild(metaWrap);

    const landmarkBox = document.createElement("div");
    landmarkBox.className = "timeline-landmark-callout";
    const origLandmark = findStopLandmark(route.origin);
    const tipText = route.landmarkTip || origLandmark || "Confirm the illuminated route board on the bus front windshield before boarding.";
    landmarkBox.textContent = "Landmark Instructions: " + tipText;

    overviewCard.appendChild(left);
    overviewCard.appendChild(landmarkBox);
  }

  function renderSchematicSvg(route) {
    const nodes = [];
    nodes.push({ label: route.origin, kind: "start" });
    for (let i = 0; i < route.intermediateStops.length; i++) {
      const stopTxt = route.intermediateStops[i];
      const isTransferNode = stopTxt.toLowerCase().indexOf("transfer") !== -1;
      nodes.push({ label: stopTxt, kind: isTransferNode ? "transfer" : "mid" });
    }
    nodes.push({ label: route.destination, kind: "end" });

    const spacing = 190;
    const width = Math.max(720, nodes.length * spacing + 60);
    const height = 160;
    const yLine = 68;

    let svgParts = '<svg width="' + width + '" height="' + height + '" viewBox="0 0 ' + width + ' ' + height + '" xmlns="http://www.w3.org/2000/svg">';

    let passedTransfer = false;
    for (let k = 0; k < nodes.length - 1; k++) {
      const x1 = 70 + k * spacing;
      const x2 = 70 + (k + 1) * spacing;
      if (nodes[k].kind === "transfer") {
        passedTransfer = true;
      }
      const lineColor = passedTransfer ? "#4D965D" : "#F4A261";
      svgParts += '<line x1="' + x1 + '" y1="' + yLine + '" x2="' + x2 + '" y2="' + yLine + '" stroke="' + lineColor + '" stroke-width="6" stroke-linecap="round" />';
    }

    for (let n = 0; n < nodes.length; n++) {
      const cx = 70 + n * spacing;
      const node = nodes[n];
      let fill = "#F4A261";
      let r = 10;
      if (node.kind === "transfer") {
        fill = "#8B5CF6";
        r = 13;
      } else if (node.kind === "end") {
        fill = "#4D965D";
        r = 12;
      } else if (node.kind === "start") {
        fill = "#292536";
        r = 12;
      }
      svgParts += '<circle cx="' + cx + '" cy="' + yLine + '" r="' + r + '" fill="' + fill + '" stroke="#FFFFFF" stroke-width="3" />';
      const shortLabel = node.label.length > 22 ? node.label.substring(0, 21) + "…" : node.label;
      svgParts += '<text class="node-label" x="' + cx + '" y="' + (yLine + 34) + '" text-anchor="middle" font-size="12" font-weight="600">' + shortLabel + '</text>';
      if (node.kind === "start") {
        svgParts += '<text x="' + cx + '" y="32" text-anchor="middle" font-size="11" font-weight="700" fill="#D97736">START</text>';
      } else if (node.kind === "transfer") {
        svgParts += '<text x="' + cx + '" y="32" text-anchor="middle" font-size="11" font-weight="700" fill="#6336B5">TRANSFER</text>';
      } else if (node.kind === "end") {
        svgParts += '<text x="' + cx + '" y="32" text-anchor="middle" font-size="11" font-weight="700" fill="#4D965D">ARRIVE</text>';
      }
    }

    svgParts += "</svg>";
    mapCanvas.innerHTML = svgParts;
  }

  function populateLostStopDropdown(route) {
    if (!lostStopSelect) {
      return;
    }
    lostStopSelect.innerHTML = "";

    const routeStops = [];
    routeStops.push({ val: "start::" + route.origin, text: "Start Hub: " + route.origin });
    for (let i = 0; i < route.intermediateStops.length; i++) {
      const stopName = route.intermediateStops[i];
      const isTr = stopName.toLowerCase().indexOf("transfer") !== -1;
      routeStops.push({
        val: (isTr ? "transfer::" : "mid::") + stopName,
        text: (isTr ? "Transfer Point: " : "Along Corridor: ") + stopName
      });
    }
    routeStops.push({ val: "end::" + route.destination, text: "Final Stop: " + route.destination });

    /* Also offer major city hubs in case the traveller boarded the wrong direction */
    for (let j = 0; j < HUMSAFAR_STOPS.length; j++) {
      const st = HUMSAFAR_STOPS[j];
      if (st.name !== route.origin && st.name !== route.destination && st.city === "Ahmedabad") {
        routeStops.push({
          val: "offroute::" + st.name,
          text: "Other Hub: " + st.name + " (" + st.landmark + ")"
        });
      }
    }

    for (let k = 0; k < routeStops.length; k++) {
      const opt = document.createElement("option");
      opt.value = routeStops[k].val;
      opt.textContent = routeStops[k].text;
      lostStopSelect.appendChild(opt);
    }
  }

  function renderLostRecoveryPlan(route) {
    if (!lostOutput || !lostStopSelect) {
      return;
    }
    lostOutput.innerHTML = "";
    const chosen = lostStopSelect.value || "";
    const parts = chosen.split("::");
    const kind = parts[0] || "mid";
    const stopLabel = parts[1] || route.origin;

    const statusBadge = document.createElement("span");
    const heading = document.createElement("h3");
    heading.style.margin = "0.5rem 0 0.25rem";
    heading.style.fontSize = "1.0625rem";

    const stepsList = document.createElement("ol");
    stepsList.className = "lost-step-list";

    const saferAlt = findSaferRecoveryRoute(route);
    const secondBus = route.buses.length > 1 ? route.buses[1] : route.buses[0];

    if (kind === "end") {
      statusBadge.className = "status-label status-safe";
      statusBadge.textContent = "You Have Arrived";
      heading.textContent = "You are already at your destination: " + route.destination;
      const li1 = document.createElement("li");
      li1.textContent = "Confirm nearby landmark: " + (findStopLandmark(route.destination) || route.endStop) + ".";
      const li2 = document.createElement("li");
      li2.textContent = "Exit safely toward the main station plaza or pedestrian crossing.";
      stepsList.appendChild(li1);
      stepsList.appendChild(li2);
    } else if (kind === "transfer") {
      statusBadge.className = "status-label status-tight";
      statusBadge.textContent = "Transfer Interchange Recovery";
      heading.textContent = "At " + stopLabel + " — Next Connecting Step";
      const note = route.transfers && route.transfers.length > 0 ? route.transfers[0].platformNote : "Follow station signage for connecting bay.";
      const li1 = document.createElement("li");
      li1.textContent = "Stay inside the interchange area and check platform signs for Bus " + secondBus + " toward " + route.destination + ".";
      const li2 = document.createElement("li");
      li2.textContent = "Walking guidance: " + note;
      const li3 = document.createElement("li");
      li3.textContent = "If " + secondBus + " already departed, wait 8–12 minutes for the next frequent service on the same bay or board direct alternative " + saferAlt.buses.join(" → ") + ".";
      stepsList.appendChild(li1);
      stepsList.appendChild(li2);
      stepsList.appendChild(li3);
    } else if (kind === "offroute") {
      statusBadge.className = "status-label status-risky";
      statusBadge.textContent = "Off-Corridor Recovery";
      heading.textContent = "Rerouting from " + stopLabel + " to " + route.destination;
      const lm = findStopLandmark(stopLabel);
      const li1 = document.createElement("li");
      li1.textContent = "Orient yourself at landmark: " + (lm || "Ask the BRTS ticket counter for the westbound/city-center bay") + ".";
      const li2 = document.createElement("li");
      li2.textContent = "Look for a connector bus back toward " + route.origin + " or use the Route Planner below to start a fresh trip from " + stopLabel + " directly to " + route.destination + ".";
      stepsList.appendChild(li1);
      stepsList.appendChild(li2);
    } else {
      statusBadge.className = "status-label status-recommended";
      statusBadge.textContent = "On Planned Corridor";
      heading.textContent = "You are on track near " + stopLabel;
      const li1 = document.createElement("li");
      li1.textContent = "Continue on Bus " + route.buses[0] + " (or board the next " + route.buses[0] + " heading toward " + route.destination + ").";
      const li2 = document.createElement("li");
      li2.textContent = "Watch for landmark cue: " + (route.landmarkTip || findStopLandmark(route.origin) || "Keep following the main corridor signs") + ".";
      stepsList.appendChild(li1);
      stepsList.appendChild(li2);
    }

    const actions = document.createElement("div");
    actions.className = "lost-actions-row";

    if (kind === "offroute") {
      const replanBtn = document.createElement("button");
      replanBtn.type = "button";
      replanBtn.className = "btn btn-primary btn-sm";
      replanBtn.textContent = "Replan from " + stopLabel;
      replanBtn.addEventListener("click", function () {
        setActiveSearch(stopLabel, route.destination, "all");
        window.location.href = "../routes/index.html";
      });
      actions.appendChild(replanBtn);
    }

    if (saferAlt && saferAlt.id !== route.id) {
      const switchBtn = document.createElement("button");
      switchBtn.type = "button";
      switchBtn.className = "btn btn-secondary btn-sm";
      switchBtn.textContent = "Switch to Safer Route (" + saferAlt.routeName + ")";
      switchBtn.addEventListener("click", function () {
        routeSelect.value = saferAlt.id;
        renderTimeline(saferAlt);
        showToast("Switched to safer route: " + saferAlt.routeName);
      });
      actions.appendChild(switchBtn);
    }

    const transferLink = document.createElement("a");
    transferLink.className = "btn btn-ghost btn-sm";
    transferLink.href = "../transfer/index.html";
    transferLink.textContent = "Check Transfer Buffer";
    actions.appendChild(transferLink);

    lostOutput.appendChild(statusBadge);
    lostOutput.appendChild(heading);
    lostOutput.appendChild(stepsList);
    lostOutput.appendChild(actions);
  }

  function renderTimeline(route) {
    setSelectedRouteId(route.id);
    headingEl.textContent = route.routeName + " — " + route.origin + " → " + route.destination;
    renderOverviewCard(route);
    renderSchematicSvg(route);
    populateLostStopDropdown(route);
    renderLostRecoveryPlan(route);

    const safety = evaluateRouteSafety(route);
    const stages = [];
    const originLm = findStopLandmark(route.origin);
    const destLm = findStopLandmark(route.destination);

    stages.push({
      kicker: "Stage 1 · Starting Location & Landmark",
      title: route.origin,
      desc: "Arrive at " + route.startStop + " at least 10 minutes before " + route.departureTime + "." + (originLm ? " Landmark: " + originLm + "." : ""),
      dotClass: ""
    });

    stages.push({
      kicker: "Stage 2 · First Bus Boarding",
      title: "Board Bus " + route.buses[0],
      desc: "Depart at " + route.departureTime + " (" + route.modeCategory + " · Est. Fare ₹" + (route.fareInr || 20) + "). Verify the front route board.",
      dotClass: ""
    });

    stages.push({
      kicker: "Stage 3 · Intermediate Corridor Stops",
      title: route.intermediateStops.join(" → "),
      desc: "Stay seated through intermediate halts until reaching your interchange or destination.",
      dotClass: ""
    });

    if (safety.evaluatedTransfers.length > 0) {
      for (let t = 0; t < safety.evaluatedTransfers.length; t++) {
        const tr = safety.evaluatedTransfers[t];

        stages.push({
          kicker: "Stage 4 · First Bus Arrival",
          title: "Alight at " + tr.stopName + " (" + tr.arrivalTime + ")",
          desc: "Exit bus " + tr.fromBus + ". " + tr.platformNote,
          dotClass: ""
        });

        stages.push({
          kicker: "Stage 5 · Transfer & Waiting Gap (" + tr.status + ")",
          title: tr.availableMins + " minutes available (Minimum required: " + tr.requiredMins + " min)",
          desc: tr.message,
          dotClass: tr.status === "Risky" ? "is-risky" : "is-transfer"
        });

        stages.push({
          kicker: "Stage 6 · Next Bus Boarding",
          title: "Board Connecting Bus " + tr.toBus + " at " + tr.departureTime,
          desc: "Confirm destination sign for " + route.destination + " before stepping aboard.",
          dotClass: ""
        });
      }
    } else {
      stages.push({
        kicker: "Stage 4 · Direct Non-Stop Continuation",
        title: "No Bus Change Required",
        desc: "Continue directly on " + route.buses[0] + " with 0 minutes transfer waiting time.",
        dotClass: ""
      });
    }

    stages.push({
      kicker: "Stage 7 · Final Destination",
      title: "Arrive at " + route.endStop + " (" + route.arrivalTime + ")",
      desc: "Total journey time: " + formatDuration(route.totalTimeMins) + " (" + route.walkingTimeMins + " min walking, " + route.waitingTimeMins + " min waiting)." + (destLm ? " Nearby Landmark: " + destLm + "." : ""),
      dotClass: "is-end"
    });

    timelineList.innerHTML = "";
    for (let s = 0; s < stages.length; s++) {
      const st = stages[s];
      const li = document.createElement("li");
      li.className = "timeline-step";

      const markerCol = document.createElement("div");
      markerCol.className = "timeline-marker-col";
      const dot = document.createElement("div");
      dot.className = "timeline-dot " + st.dotClass;
      dot.textContent = String(s + 1);
      const line = document.createElement("div");
      line.className = "timeline-line";
      markerCol.appendChild(dot);
      markerCol.appendChild(line);

      const body = document.createElement("div");
      body.className = "timeline-body";

      const kicker = document.createElement("p");
      kicker.className = "timeline-stage-kicker";
      kicker.textContent = st.kicker;

      const title = document.createElement("h3");
      title.className = "timeline-stage-title";
      title.textContent = st.title;

      const desc = document.createElement("p");
      desc.className = "timeline-stage-desc";
      desc.textContent = st.desc;

      body.appendChild(kicker);
      body.appendChild(title);
      body.appendChild(desc);

      li.appendChild(markerCol);
      li.appendChild(body);
      timelineList.appendChild(li);
    }
  }

  if (lostToggleBtn && lostCard) {
    lostToggleBtn.addEventListener("click", function () {
      const isHidden = lostCard.hidden;
      lostCard.hidden = !isHidden;
      lostToggleBtn.setAttribute("aria-expanded", isHidden ? "true" : "false");
      if (isHidden) {
        renderLostRecoveryPlan(findRoute(routeSelect.value));
      }
    });
  }

  if (lostCloseBtn && lostCard && lostToggleBtn) {
    lostCloseBtn.addEventListener("click", function () {
      lostCard.hidden = true;
      lostToggleBtn.setAttribute("aria-expanded", "false");
    });
  }

  if (lostFindBtn) {
    lostFindBtn.addEventListener("click", function () {
      renderLostRecoveryPlan(findRoute(routeSelect.value));
    });
  }

  if (lostStopSelect) {
    lostStopSelect.addEventListener("change", function () {
      renderLostRecoveryPlan(findRoute(routeSelect.value));
    });
  }

  routeSelect.addEventListener("change", function () {
    renderTimeline(findRoute(routeSelect.value));
  });

  saveBtn.addEventListener("click", function () {
    const r = findRoute(routeSelect.value);
    const res = saveRouteToBookmarks(r);
    showToast(res.message);
  });

  renderTimeline(findRoute(routeSelect.value));
});
