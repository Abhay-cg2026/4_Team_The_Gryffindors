/* ==========================================================================
   Humsafar — Route Comparison Logic (comparison/index.html)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {
  const pairLabel = document.getElementById("comp-pair-label");
  const contentWrap = document.getElementById("comp-content");
  const emptyWrap = document.getElementById("comp-empty");
  const winnersGrid = document.getElementById("comp-winners-grid");
  const whyText = document.getElementById("comp-why-text");
  const tableBody = document.getElementById("comp-table-body");
  const barsList = document.getElementById("comp-bars-list");

  const search = getActiveSearch();
  if (pairLabel) {
    pairLabel.textContent = search.origin + " → " + search.destination;
  }

  const routes = findRoutesForJourney(search.origin, search.destination, "all");
  if (routes.length === 0) {
    contentWrap.hidden = true;
    emptyWrap.hidden = false;
    return;
  }

  contentWrap.hidden = false;
  emptyWrap.hidden = true;

  const analysis = analyzeRouteSet(routes);

  function findById(id) {
    for (let i = 0; i < routes.length; i++) {
      if (routes[i].id === id) {
        return routes[i];
      }
    }
    return routes[0];
  }

  const bestObj = findById(analysis.bestRouteId);
  const fastObj = findById(analysis.fastestRouteId);
  const fewObj = findById(analysis.fewestTransferRouteId);
  const safeObj = findById(analysis.safestRouteId);

  /* Render 4 Winner Highlight Cards */
  const winnerCards = [
    { label: "Best Overall Recommendation", route: bestObj, stat: formatDuration(bestObj.totalTimeMins) + " · ₹" + (bestObj.fareInr || 20) },
    { label: "Fastest Route", route: fastObj, stat: formatDuration(fastObj.totalTimeMins) + " (" + evaluateRouteSafety(fastObj).overallStatus + " transfer)" },
    { label: "Fewest Transfers", route: fewObj, stat: (fewObj.transfers.length === 0 ? "Direct (0 changes)" : fewObj.transfers.length + " change") + " · " + formatDuration(fewObj.totalTimeMins) },
    { label: "Safest Transfer Option", route: safeObj, stat: evaluateRouteSafety(safeObj).overallStatus + " · " + formatDuration(safeObj.totalTimeMins) }
  ];

  winnersGrid.innerHTML = "";
  for (let w = 0; w < winnerCards.length; w++) {
    const item = winnerCards[w];
    const card = document.createElement("article");
    card.className = "card lazy-card";

    const lbl = document.createElement("p");
    lbl.className = "winner-label";
    lbl.textContent = item.label;

    const name = document.createElement("h2");
    name.className = "winner-name";
    name.textContent = item.route.routeName;

    const stat = document.createElement("p");
    stat.className = "winner-stat tabular-nums";
    stat.textContent = item.stat;

    card.appendChild(lbl);
    card.appendChild(name);
    card.appendChild(stat);
    winnersGrid.appendChild(card);
  }

  whyText.innerHTML = "";
  whyText.appendChild(
    createDescribeBlock(
      "Describe Why Recommended Wins",
      analysis.explanation + " Notice that a route with 0 transfers can take longer overall, while the fastest route may hide a risky bus connection."
    )
  );

  /* Render Comparison Table */
  tableBody.innerHTML = "";
  let maxDuration = 1;
  for (let m = 0; m < routes.length; m++) {
    if (routes[m].totalTimeMins > maxDuration) {
      maxDuration = routes[m].totalTimeMins;
    }
  }

  for (let i = 0; i < routes.length; i++) {
    const r = routes[i];
    const safety = evaluateRouteSafety(r);
    const isBest = r.id === analysis.bestRouteId;

    const tr = document.createElement("tr");
    if (isBest) {
      tr.className = "is-highlighted";
    }

    const tdRoute = document.createElement("td");
    const strongName = document.createElement("strong");
    strongName.textContent = r.routeName + (isBest ? " (Recommended)" : "");
    const busesDiv = document.createElement("div");
    busesDiv.className = "meta-line";
    busesDiv.textContent = r.buses.join(" → ");
    tdRoute.appendChild(strongName);
    tdRoute.appendChild(busesDiv);

    const tdDur = document.createElement("td");
    tdDur.className = "tabular-nums";
    tdDur.textContent = formatDuration(r.totalTimeMins);

    const tdTransfers = document.createElement("td");
    tdTransfers.className = "tabular-nums";
    tdTransfers.textContent = r.transfers.length === 0 ? "0 (Direct)" : String(r.transfers.length);

    const tdWait = document.createElement("td");
    tdWait.className = "tabular-nums";
    tdWait.textContent = r.waitingTimeMins + " min";

    const tdWalk = document.createElement("td");
    tdWalk.className = "tabular-nums";
    tdWalk.textContent = r.walkingTimeMins + " min";

    const tdArr = document.createElement("td");
    tdArr.className = "tabular-nums";
    tdArr.textContent = "₹" + (r.fareInr || 20);

    const tdRisk = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = "status-label " + safety.statusClass;
    badge.textContent = safety.overallStatus;
    tdRisk.appendChild(badge);

    const tdAction = document.createElement("td");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-secondary btn-sm";
    btn.textContent = "Inspect";
    btn.addEventListener("click", function () {
      setSelectedRouteId(r.id);
      window.location.href = "../timeline/index.html";
    });
    tdAction.appendChild(btn);

    tr.appendChild(tdRoute);
    tr.appendChild(tdDur);
    tr.appendChild(tdTransfers);
    tr.appendChild(tdWait);
    tr.appendChild(tdWalk);
    tr.appendChild(tdArr);
    tr.appendChild(tdRisk);
    tr.appendChild(tdAction);
    tableBody.appendChild(tr);

    /* Visual Bar Row */
    const barWrap = document.createElement("div");
    const barHead = document.createElement("div");
    barHead.className = "bar-row-head";

    const barTitle = document.createElement("span");
    barTitle.textContent = r.routeName + " (" + safety.overallStatus + " transfer)";
    const barTime = document.createElement("span");
    barTime.className = "tabular-nums";
    barTime.textContent = formatDuration(r.totalTimeMins);

    barHead.appendChild(barTitle);
    barHead.appendChild(barTime);

    const track = document.createElement("div");
    track.className = "bar-track";
    const fill = document.createElement("div");
    fill.className = "bar-fill";
    if (isBest) {
      fill.classList.add("is-best");
    } else if (safety.hasRiskyTransfer) {
      fill.classList.add("is-risky");
    }
    const pct = Math.max(15, Math.round((r.totalTimeMins / maxDuration) * 100));
    fill.style.width = pct + "%";

    track.appendChild(fill);
    barWrap.appendChild(barHead);
    barWrap.appendChild(track);
    barsList.appendChild(barWrap);
  }
});
//hyello