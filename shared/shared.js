/* ==========================================================================
   Humsafar — Shared Logic, Centralized Auth Guard, i18n (EN/HI/GU),
   Day/Night Mode, Scoring Engine & Shared Navbar/Footer
   Strictly uses beginner-level JavaScript.
   ========================================================================== */

const STORAGE_KEYS = {
  CURRENT_SEARCH: "humsafar_current_search",
  SELECTED_ROUTE_ID: "humsafar_selected_route_id",
  SAVED_JOURNEYS: "humsafar_saved_journeys",
  SEARCH_HISTORY: "humsafar_search_history",
  USER_SETTINGS: "humsafar_user_settings",
  THEME_MODE: "humsafar_theme_mode",
  LANG_CODE: "humsafar_lang"
};

/* ---------- Safe LocalStorage Helpers ---------- */
function readStorageJson(key, fallbackValue) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return fallbackValue;
    }
    const parsed = JSON.parse(raw);
    if (parsed === null || parsed === undefined) {
      return fallbackValue;
    }
    return parsed;
  } catch (err) {
    return fallbackValue;
  }
}

function writeStorageJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    return false;
  }
}

/* ---------- Path Helper ---------- */
function getBasePath() {
  if (document.body) {
    const attr = document.body.getAttribute("data-base");
    if (attr) {
      return attr;
    }
  }
  return ".";
}

/* ---------- Day & Night Mode Management ---------- */
function getThemeMode() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEYS.THEME_MODE);
    if (saved === "night") {
      return "night";
    }
    return "day";
  } catch (err) {
    return "day";
  }
}

function applyThemeMode() {
  const mode = getThemeMode();
  if (mode === "night") {
    document.documentElement.classList.add("night-mode");
    if (document.body) {
      document.body.classList.add("night-mode");
    }
  } else {
    document.documentElement.classList.remove("night-mode");
    if (document.body) {
      document.body.classList.remove("night-mode");
    }
  }
}

function setThemeMode(mode) {
  try {
    window.localStorage.setItem(STORAGE_KEYS.THEME_MODE, mode === "night" ? "night" : "day");
  } catch (err) {
    /* ignore storage error */
  }
  applyThemeMode();
}

function toggleThemeMode() {
  if (document.documentElement) {
    document.documentElement.classList.add("theme-transitioning");
    if (window._humsafarThemeTimer) {
      window.clearTimeout(window._humsafarThemeTimer);
    }
    window._humsafarThemeTimer = window.setTimeout(function () {
      document.documentElement.classList.remove("theme-transitioning");
    }, 480);
  }
  const current = getThemeMode();
  const next = current === "night" ? "day" : "night";
  setThemeMode(next);
  return next;
}

/* ---------- Language Selector (English, Hindi, Gujarati) ---------- */
const HUMSAFAR_I18N = {
  en: {
    navHome: "Home",
    navRoutes: "Route Planner",
    navCompare: "Compare",
    navTransfers: "Transfers",
    navSaved: "Saved Routes",
    navTimeline: "Timeline",
    navGuide: "Guide & FAQ",
    btnLogin: "Login",
    btnSignUp: "Sign Up",
    btnLogout: "Logout",
    heroKicker: "Humsafar – Har Safar Aasaan · Ahmedabad & India Bus Advisor",
    heroTitle: "Every City Has a Path. We'll Help You Find Yours.",
    heroSub: "Compare BRTS and city bus routes, estimate transfer waiting gaps, and spot risky bus changes before you board.",
    heroCta: "Plan Your Journey",
    findRoutes: "Find Routes",
    howTitle: "How Humsafar works",
    featuredTitle: "Featured Ahmedabad Trips",
    whyTitle: "Why Choose Humsafar",
    compareTitle: "Sample Route Comparison Preview",
    safetyTitle: "Smart Transfer Safety Preview",
    ctaTitle: "Ready to Make Every Journey Easier?",
    ctaButton: "Plan Your Journey"
  },
  hi: {
    navHome: "होम",
    navRoutes: "रूट प्लानर",
    navCompare: "तुलना",
    navTransfers: "ट्रांसफ़र",
    navSaved: "सेव्ड रूट्स",
    navTimeline: "टाइमलाइन",
    navGuide: "गाइड व सवाल",
    btnLogin: "लॉगिन",
    btnSignUp: "साइन अप",
    btnLogout: "लॉगआउट",
    heroKicker: "हमसफ़र – हर सफ़र आसान · अहमदाबाद और भारतीय बस सलाहकार",
    heroTitle: "हर शहर का एक रास्ता है। हम आपको सही राह चुनने में मदद करेंगे।",
    heroSub: "BRTS और सिटी बस रूट्स की तुलना करें, प्रतीक्षा समय देखें और जोखिम भरे बस बदलाव पहले ही पहचानें।",
    heroCta: "यात्रा की योजना बनाएं",
    findRoutes: "रूट खोजें",
    howTitle: "हमसफ़र कैसे काम करता है",
    featuredTitle: "प्रमुख अहमदाबाद यात्राएं",
    whyTitle: "हमसफ़र क्यों चुनें",
    compareTitle: "नमूना रूट तुलना झलक",
    safetyTitle: "स्मार्ट ट्रांसफ़र सुरक्षा झलक",
    ctaTitle: "क्या आप हर सफ़र को आसान बनाने के लिए तैयार हैं?",
    ctaButton: "अपनी यात्रा प्लान करें"
  },
  gu: {
    navHome: "હોમ",
    navRoutes: "રૂટ પ્લાનર",
    navCompare: "તુલના",
    navTransfers: "ટ્રાન્સફર",
    navSaved: "સેવ્ડ રૂટ્સ",
    navTimeline: "ટાઇમલાઇન",
    navGuide: "માર્ગદર્શિકા",
    btnLogin: "લૉગિન",
    btnSignUp: "સાઇન અપ",
    btnLogout: "લૉગઆઉટ",
    heroKicker: "હમસફર – હર સફર આસાન · અમદાવાદ અને ભારતીય બસ સલાહકાર",
    heroTitle: "દરેક શહેરનો એક માર્ગ હોય છે. અમે તમને સાચો રસ્તો શોધવામાં મદદ કરીશું.",
    heroSub: "BRTS અને સિટી બસ રૂટ્સની સરખામણી કરો, રાહ જોવાનો સમય તપાસો અને જોખમી બસ બદલાવ અગાઉથી ઓળખો.",
    heroCta: "મુસાફરી પ્લાન કરો",
    findRoutes: "રૂટ શોધો",
    howTitle: "હમસફર કેવી રીતે કામ કરે છે",
    featuredTitle: "મુખ્ય અમદાવાદ મુસાફરીઓ",
    whyTitle: "હમસફર શા માટે પસંદ કરવું",
    compareTitle: "નમૂના રૂટ તુલના ઝલક",
    safetyTitle: "સ્માર્ટ ટ્રાન્સફર સુરક્ષા ઝલક",
    ctaTitle: "દરેક મુસાફરી સરળ બનાવવા તૈયાર છો?",
    ctaButton: "તમારી મુસાફરી પ્લાન કરો"
  }
};

function getLanguage() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEYS.LANG_CODE);
    if (saved === "hi" || saved === "gu") {
      return saved;
    }
    return "en";
  } catch (err) {
    return "en";
  }
}

function setLanguage(langCode) {
  let clean = "en";
  if (langCode === "hi" || langCode === "gu") {
    clean = langCode;
  }
  try {
    window.localStorage.setItem(STORAGE_KEYS.LANG_CODE, clean);
  } catch (err) {
    /* ignore */
  }
  applyLanguageToDom();
}

function t(key) {
  const lang = getLanguage();
  const dict = HUMSAFAR_I18N[lang] || HUMSAFAR_I18N.en;
  if (dict[key]) {
    return dict[key];
  }
  return HUMSAFAR_I18N.en[key] || key;
}

function applyLanguageToDom() {
  const els = document.querySelectorAll("[data-i18n]");
  for (let i = 0; i < els.length; i++) {
    const key = els[i].getAttribute("data-i18n");
    if (key) {
      els[i].textContent = t(key);
    }
  }
}

/* ---------- User Settings & Buffer Helpers ---------- */
function getUserSettings() {
  const defaults = {
    travellerName: "Traveller",
    homeCity: "Ahmedabad",
    preferredMode: "all",
    transferPace: "standard",
    highContrast: false
  };
  const saved = readStorageJson(STORAGE_KEYS.USER_SETTINGS, defaults);
  return {
    travellerName: saved.travellerName || defaults.travellerName,
    homeCity: saved.homeCity || defaults.homeCity,
    preferredMode: saved.preferredMode || defaults.preferredMode,
    transferPace: saved.transferPace || defaults.transferPace,
    highContrast: Boolean(saved.highContrast)
  };
}

function saveUserSettings(settingsObj) {
  writeStorageJson(STORAGE_KEYS.USER_SETTINGS, settingsObj);
  applyUserPreferences();
}

function applyUserPreferences() {
  applyThemeMode();
  const settings = getUserSettings();
  if (document.body) {
    if (settings.highContrast) {
      document.body.classList.add("high-contrast");
    } else {
      document.body.classList.remove("high-contrast");
    }
  }
}

function getTransferBufferOffset() {
  const settings = getUserSettings();
  if (settings.transferPace === "relaxed") {
    return 4;
  }
  if (settings.transferPace === "brisk") {
    return -2;
  }
  return 0;
}

/* ---------- Click-to-Describe Reusable Component ---------- */
function createDescribeBlock(buttonText, detailText) {
  const wrapper = document.createElement("div");

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn btn-ghost btn-sm describe-btn";
  btn.setAttribute("aria-expanded", "false");
  btn.textContent = buttonText || "Describe";

  const panel = document.createElement("div");
  panel.className = "describe-panel";
  panel.hidden = true;
  panel.textContent = detailText;

  btn.addEventListener("click", function () {
    const isExpanded = btn.getAttribute("aria-expanded") === "true";
    if (isExpanded) {
      btn.setAttribute("aria-expanded", "false");
      btn.textContent = buttonText || "Describe";
      panel.hidden = true;
    } else {
      btn.setAttribute("aria-expanded", "true");
      btn.textContent = "Hide Details";
      panel.hidden = false;
    }
  });

  wrapper.appendChild(btn);
  wrapper.appendChild(panel);
  return wrapper;
}

/* ---------- Formatting Utilities ---------- */
function formatDuration(totalMinutes) {
  if (totalMinutes < 60) {
    return totalMinutes + " min";
  }
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (mins === 0) {
    return hours + "h";
  }
  return hours + "h " + mins + "m";
}

function showToast(message) {
  let toast = document.getElementById("humsafar-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "humsafar-toast";
    toast.className = "toast-notice";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.setTimeout(function () {
    toast.classList.remove("is-visible");
  }, 2600);
}

/* ---------- Transfer Safety Evaluation (Rule-Based) ---------- */
function evaluateSingleTransfer(transferObj, delayMinutes) {
  const delay = typeof delayMinutes === "number" ? delayMinutes : 0;
  const offset = getTransferBufferOffset();
  const effectiveRequired = Math.max(4, transferObj.requiredMins + offset);
  const effectiveAvailable = Math.max(0, transferObj.availableMins - delay);

  let status = "Safe";
  let statusClass = "status-safe";
  let message = "Safe transfer: sufficient time (" + effectiveAvailable + " min available vs " + effectiveRequired + " min required).";

  if (effectiveAvailable < effectiveRequired) {
    status = "Risky";
    statusClass = "status-risky";
    message = "Warning: This transfer is too tight. You may miss the connecting bus.";
  } else if (effectiveAvailable <= effectiveRequired + 4) {
    status = "Tight";
    statusClass = "status-tight";
    message = "Tight transfer: Limited time available (" + effectiveAvailable + " min). Walk directly to the connecting bay.";
  }

  return {
    stopName: transferObj.stopName,
    fromBus: transferObj.fromBus,
    toBus: transferObj.toBus,
    arrivalTime: transferObj.arrivalTime,
    departureTime: transferObj.departureTime,
    availableMins: effectiveAvailable,
    requiredMins: effectiveRequired,
    platformNote: transferObj.platformNote,
    status: status,
    statusClass: statusClass,
    message: message
  };
}

function evaluateRouteSafety(routeObj) {
  if (!routeObj.transfers || routeObj.transfers.length === 0) {
    return {
      overallStatus: "Safe",
      statusClass: "status-safe",
      hasRiskyTransfer: false,
      hasTightTransfer: false,
      evaluatedTransfers: []
    };
  }

  const evaluated = [];
  let hasRisky = false;
  let hasTight = false;

  for (let i = 0; i < routeObj.transfers.length; i++) {
    const res = evaluateSingleTransfer(routeObj.transfers[i], 0);
    evaluated.push(res);
    if (res.status === "Risky") {
      hasRisky = true;
    } else if (res.status === "Tight") {
      hasTight = true;
    }
  }

  let overall = "Safe";
  let overallClass = "status-safe";
  if (hasRisky) {
    overall = "Risky";
    overallClass = "status-risky";
  } else if (hasTight) {
    overall = "Tight";
    overallClass = "status-tight";
  }

  return {
    overallStatus: overall,
    statusClass: overallClass,
    hasRiskyTransfer: hasRisky,
    hasTightTransfer: hasTight,
    evaluatedTransfers: evaluated
  };
}

/* ---------- Best Route Scoring & Explanation ---------- */
function calculateRouteScore(routeObj) {
  const safety = evaluateRouteSafety(routeObj);
  const transferCount = routeObj.transfers ? routeObj.transfers.length : 0;

  let riskPenalty = 0;
  if (safety.hasRiskyTransfer) {
    riskPenalty = 120;
  } else if (safety.hasTightTransfer) {
    riskPenalty = 20;
  }

  const score =
    routeObj.totalTimeMins +
    transferCount * 12 +
    routeObj.waitingTimeMins * 0.5 +
    routeObj.walkingTimeMins * 1.2 +
    riskPenalty;

  return Math.round(score);
}

/* ---------- Route Discovery (Including Bidirectional Reverse Lookup) ---------- */
function cloneReversedRoute(routeObj, newOrigin, newDestination) {
  const reversedStops = [];
  for (let i = routeObj.intermediateStops.length - 1; i >= 0; i--) {
    reversedStops.push(routeObj.intermediateStops[i]);
  }

  const reversedBuses = [];
  for (let j = routeObj.buses.length - 1; j >= 0; j--) {
    reversedBuses.push(routeObj.buses[j]);
  }

  const reversedTransfers = [];
  if (routeObj.transfers && routeObj.transfers.length > 0) {
    for (let k = routeObj.transfers.length - 1; k >= 0; k--) {
      const t = routeObj.transfers[k];
      reversedTransfers.push({
        stopName: t.stopName,
        fromBus: t.toBus,
        toBus: t.fromBus,
        arrivalTime: t.arrivalTime,
        departureTime: t.departureTime,
        availableMins: t.availableMins,
        requiredMins: t.requiredMins,
        platformNote: t.platformNote + " (Return Bay)"
      });
    }
  }

  return {
    id: routeObj.id + "_REV",
    origin: newOrigin,
    destination: newDestination,
    routeName: routeObj.routeName + " (Return)",
    routeCode: routeObj.routeCode + "R",
    modeCategory: routeObj.modeCategory,
    buses: reversedBuses,
    startStop: newOrigin + " — Main Departure Bay",
    endStop: newDestination + " — Arrival Plaza",
    intermediateStops: reversedStops,
    departureTime: routeObj.departureTime,
    arrivalTime: routeObj.arrivalTime,
    totalTimeMins: routeObj.totalTimeMins,
    waitingTimeMins: routeObj.waitingTimeMins,
    walkingTimeMins: routeObj.walkingTimeMins,
    fareInr: routeObj.fareInr,
    landmarkTip: routeObj.landmarkTip || "",
    transfers: reversedTransfers
  };
}

function findRoutesForJourney(originText, destinationText, modeFilter) {
  const cleanOrigin = originText ? originText.trim().toLowerCase() : "";
  const cleanDest = destinationText ? destinationText.trim().toLowerCase() : "";
  const filterVal = modeFilter ? modeFilter : "all";

  if (!cleanOrigin || !cleanDest || cleanOrigin === cleanDest) {
    return [];
  }

  const matched = [];
  for (let i = 0; i < SAMPLE_ROUTES.length; i++) {
    const r = SAMPLE_ROUTES[i];
    if (r.origin.toLowerCase() === cleanOrigin && r.destination.toLowerCase() === cleanDest) {
      if (filterVal === "all" || r.modeCategory === filterVal) {
        matched.push(r);
      }
    }
  }

  if (matched.length === 0) {
    for (let j = 0; j < SAMPLE_ROUTES.length; j++) {
      const rev = SAMPLE_ROUTES[j];
      if (rev.origin.toLowerCase() === cleanDest && rev.destination.toLowerCase() === cleanOrigin) {
        if (filterVal === "all" || rev.modeCategory === filterVal) {
          matched.push(cloneReversedRoute(rev, originText.trim(), destinationText.trim()));
        }
      }
    }
  }

  return matched;
}

function analyzeRouteSet(routesList) {
  if (!routesList || routesList.length === 0) {
    return null;
  }

  let bestRoute = routesList[0];
  let bestScore = calculateRouteScore(routesList[0]);

  let fastestRoute = routesList[0];
  let fewestTransferRoute = routesList[0];
  let safestRoute = routesList[0];
  let bestSafeBuffer = -1;

  for (let i = 0; i < routesList.length; i++) {
    const r = routesList[i];
    const score = calculateRouteScore(r);
    const safety = evaluateRouteSafety(r);
    const transferCount = r.transfers ? r.transfers.length : 0;

    if (score < bestScore) {
      bestScore = score;
      bestRoute = r;
    }

    if (r.totalTimeMins < fastestRoute.totalTimeMins) {
      fastestRoute = r;
    }

    const fewestCount = fewestTransferRoute.transfers ? fewestTransferRoute.transfers.length : 0;
    if (transferCount < fewestCount) {
      fewestTransferRoute = r;
    } else if (transferCount === fewestCount && r.totalTimeMins < fewestTransferRoute.totalTimeMins) {
      fewestTransferRoute = r;
    }

    if (!safety.hasRiskyTransfer) {
      let minBuffer = 999;
      if (safety.evaluatedTransfers.length > 0) {
        for (let k = 0; k < safety.evaluatedTransfers.length; k++) {
          const gap = safety.evaluatedTransfers[k].availableMins - safety.evaluatedTransfers[k].requiredMins;
          if (gap < minBuffer) {
            minBuffer = gap;
          }
        }
      }
      if (minBuffer > bestSafeBuffer) {
        bestSafeBuffer = minBuffer;
        safestRoute = r;
      }
    }
  }

  const bestTransfers = bestRoute.transfers ? bestRoute.transfers.length : 0;
  const bestSafety = evaluateRouteSafety(bestRoute);
  const reasonParts = [];

  if (bestRoute.id === fastestRoute.id) {
    reasonParts.push("completes the journey in the shortest safe time (" + formatDuration(bestRoute.totalTimeMins) + ")");
  } else {
    const diffFast = bestRoute.totalTimeMins - fastestRoute.totalTimeMins;
    reasonParts.push("finishes in " + formatDuration(bestRoute.totalTimeMins) + " (avoiding the " + diffFast + "-minute-faster route's risky connection)");
  }

  if (bestTransfers === 0) {
    reasonParts.push("requires zero bus changes");
  } else if (bestTransfers === 1) {
    const firstTransfer = bestSafety.evaluatedTransfers[0];
    reasonParts.push("requires only 1 bus change with a " + firstTransfer.status.toLowerCase() + " " + firstTransfer.availableMins + "-minute transfer window at " + firstTransfer.stopName);
  } else {
    reasonParts.push("balances " + bestTransfers + " bus changes with comfortable transfer buffers");
  }

  const explanation = "Recommended because it " + reasonParts.join(" and ") + ".";

  return {
    bestRouteId: bestRoute.id,
    fastestRouteId: fastestRoute.id,
    fewestTransferRouteId: fewestTransferRoute.id,
    safestRouteId: safestRoute.id,
    explanation: explanation
  };
}

/* ---------- Active Journey State (Ahmedabad Default) ---------- */
function getActiveSearch() {
  const defaultSearch = {
    origin: "Ahmedabad Railway Station (Kalupur)",
    destination: "Vastrapur Lake",
    mode: "all"
  };
  const saved = readStorageJson(STORAGE_KEYS.CURRENT_SEARCH, defaultSearch);
  if (!saved.origin || !saved.destination) {
    return defaultSearch;
  }
  return saved;
}

function setActiveSearch(origin, destination, mode) {
  const obj = {
    origin: origin,
    destination: destination,
    mode: mode || "all"
  };
  writeStorageJson(STORAGE_KEYS.CURRENT_SEARCH, obj);
  addToSearchHistory(obj);
}

function getSelectedRouteId() {
  try {
    return window.localStorage.getItem(STORAGE_KEYS.SELECTED_ROUTE_ID) || "";
  } catch (err) {
    return "";
  }
}

function setSelectedRouteId(routeId) {
  try {
    window.localStorage.setItem(STORAGE_KEYS.SELECTED_ROUTE_ID, routeId);
  } catch (err) {
    /* ignore */
  }
}

function resolveActiveRoute() {
  const search = getActiveSearch();
  const routes = findRoutesForJourney(search.origin, search.destination, "all");
  if (routes.length === 0) {
    return null;
  }
  const selectedId = getSelectedRouteId();
  for (let i = 0; i < routes.length; i++) {
    if (routes[i].id === selectedId) {
      return routes[i];
    }
  }
  const analysis = analyzeRouteSet(routes);
  if (analysis) {
    for (let j = 0; j < routes.length; j++) {
      if (routes[j].id === analysis.bestRouteId) {
        return routes[j];
      }
    }
  }
  return routes[0];
}

/* ---------- Saved Journeys & Search History ---------- */
function getSavedJourneys() {
  return readStorageJson(STORAGE_KEYS.SAVED_JOURNEYS, []);
}

function saveRouteToBookmarks(routeObj) {
  const list = getSavedJourneys();
  for (let i = 0; i < list.length; i++) {
    if (list[i].id === routeObj.id && list[i].origin === routeObj.origin && list[i].destination === routeObj.destination) {
      return { saved: false, message: "This route is already saved in your Saved Routes." };
    }
  }
  const safety = evaluateRouteSafety(routeObj);
  const entry = {
    id: routeObj.id,
    routeName: routeObj.routeName,
    origin: routeObj.origin,
    destination: routeObj.destination,
    buses: routeObj.buses,
    totalTimeMins: routeObj.totalTimeMins,
    fareInr: routeObj.fareInr || 20,
    transferCount: routeObj.transfers ? routeObj.transfers.length : 0,
    safetyStatus: safety.overallStatus,
    savedAt: new Date().toLocaleDateString()
  };
  list.unshift(entry);
  writeStorageJson(STORAGE_KEYS.SAVED_JOURNEYS, list);
  return { saved: true, message: "Route saved to your browser's Saved Routes." };
}

function removeSavedJourney(index) {
  const list = getSavedJourneys();
  const updated = [];
  for (let i = 0; i < list.length; i++) {
    if (i !== index) {
      updated.push(list[i]);
    }
  }
  writeStorageJson(STORAGE_KEYS.SAVED_JOURNEYS, updated);
  return updated;
}

function getSearchHistory() {
  return readStorageJson(STORAGE_KEYS.SEARCH_HISTORY, []);
}

function addToSearchHistory(searchObj) {
  const list = getSearchHistory();
  const updated = [{
    origin: searchObj.origin,
    destination: searchObj.destination,
    mode: searchObj.mode || "all",
    searchedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }];

  for (let i = 0; i < list.length; i++) {
    const item = list[i];
    if (item.origin !== searchObj.origin || item.destination !== searchObj.destination) {
      if (updated.length < 10) {
        updated.push(item);
      }
    }
  }
  writeStorageJson(STORAGE_KEYS.SEARCH_HISTORY, updated);
}

function clearSearchHistory() {
  writeStorageJson(STORAGE_KEYS.SEARCH_HISTORY, []);
}

/* ---------- Autocomplete Suggestions Helper ---------- */
function attachStopSuggestions(inputEl, listEl) {
  if (!inputEl || !listEl) {
    return;
  }

  function renderSuggestions(queryText) {
    const q = queryText.trim().toLowerCase();
    listEl.innerHTML = "";
    let count = 0;

    for (let i = 0; i < HUMSAFAR_STOPS.length; i++) {
      const stop = HUMSAFAR_STOPS[i];
      const matches = !q ||
        stop.name.toLowerCase().indexOf(q) !== -1 ||
        stop.city.toLowerCase().indexOf(q) !== -1;

      if (matches) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "suggestion-item";

        const nameSpan = document.createElement("span");
        nameSpan.textContent = stop.name;

        const citySpan = document.createElement("span");
        citySpan.className = "suggestion-city";
        citySpan.textContent = stop.city + " · " + stop.type;

        btn.appendChild(nameSpan);
        btn.appendChild(citySpan);

        btn.addEventListener("mousedown", function (e) {
          e.preventDefault();
          inputEl.value = stop.name;
          inputEl.classList.remove("is-invalid");
          listEl.classList.remove("is-visible");
        });

        listEl.appendChild(btn);
        count++;
      }
    }

    if (count > 0) {
      listEl.classList.add("is-visible");
    } else {
      listEl.classList.remove("is-visible");
    }
  }

  inputEl.addEventListener("focus", function () {
    renderSuggestions(inputEl.value);
  });

  inputEl.addEventListener("input", function () {
    inputEl.classList.remove("is-invalid");
    renderSuggestions(inputEl.value);
  });

  inputEl.addEventListener("blur", function () {
    window.setTimeout(function () {
      listEl.classList.remove("is-visible");
    }, 150);
  });
}

/* ---------- Shared Single-Row Header, Theme Toggle, Language Selector & Account Menu ---------- */
function getInitials(nameStr) {
  if (!nameStr) {
    return "U";
  }
  const parts = nameStr.trim().split(" ");
  if (parts.length >= 2) {
    return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
  }
  return parts[0].charAt(0).toUpperCase();
}

function updateThemeButtonVisual(btnEl) {
  if (!btnEl) {
    return;
  }
  const isNight = getThemeMode() === "night";
  if (isNight) {
    btnEl.innerHTML =
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<circle cx="12" cy="12" r="5"></circle>' +
        '<line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line>' +
        '<line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>' +
        '<line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line>' +
        '<line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>' +
      '</svg>' +
      '<span class="theme-label-text">Day</span>';
    btnEl.setAttribute("aria-label", "Switch to Day Mode");
  } else {
    btnEl.innerHTML =
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>' +
      '</svg>' +
      '<span class="theme-label-text">Night</span>';
    btnEl.setAttribute("aria-label", "Switch to Night Mode");
  }
}

function renderSharedChrome() {
  applyUserPreferences();
  const base = getBasePath();
  const activePage = document.body ? (document.body.getAttribute("data-page") || "landing") : "landing";
  const headerMode = document.body ? (document.body.getAttribute("data-header-mode") || "app") : "app";
  const isProfileMode = headerMode === "profile";
  const isGuestMode = headerMode === "guest";
  const isNoHeaderMode = headerMode === "none";
  const homeHref = isProfileMode ? "home.html" : "index.html";
  const homeNavKey = isProfileMode ? "home" : "landing";

  const headerMount = document.getElementById("shared-header");
  if (headerMount && !isNoHeaderMode) {
    const primaryLinks = [
      { key: homeNavKey, label: t("navHome"), i18nKey: "navHome", rel: homeHref },
      { key: "routes", label: t("navRoutes"), i18nKey: "navRoutes", rel: "routes/index.html" },
      { key: "comparison", label: t("navCompare"), i18nKey: "navCompare", rel: "comparison/index.html" },
      { key: "transfer", label: t("navTransfers"), i18nKey: "navTransfers", rel: "transfer/index.html" },
      { key: "history", label: t("navSaved"), i18nKey: "navSaved", rel: "history/index.html" }
    ];

    let navHtml = "";
    for (let i = 0; i < primaryLinks.length; i++) {
      const item = primaryLinks[i];
      const activeCls = item.key === activePage ? " is-active" : "";
      navHtml += '<a class="nav-link' + activeCls + '" href="' + base + "/" + item.rel + '" data-i18n="' + item.i18nKey + '">' + item.label + '</a>';
    }

    const extraMobileLinks = [
      { key: "timeline", label: t("navTimeline"), rel: "timeline/index.html" },
      { key: "info", label: t("navGuide"), rel: "info/index.html" }
    ];
    if (isProfileMode) {
      extraMobileLinks.push({ key: "logout", label: t("btnLogout"), rel: "auth.html" });
    } else if (isGuestMode) {
      extraMobileLinks.push({ key: "auth", label: t("btnLogin"), rel: "auth.html" });
      extraMobileLinks.push({ key: "signup", label: t("btnSignUp"), rel: "auth/signup.html" });
    }

    let mobileHtml = "";
    const allMobile = primaryLinks.concat(extraMobileLinks);
    for (let j = 0; j < allMobile.length; j++) {
      const mItem = allMobile[j];
      const mActive = mItem.key === activePage ? " is-active" : "";
      mobileHtml += '<a class="mobile-nav-link' + mActive + '" href="' + base + "/" + mItem.rel + '">' + mItem.label + '</a>';
    }

    let accountHtml = "";
    if (isProfileMode) {
      accountHtml =
        '<div class="profile-menu-wrap">' +
          '<button type="button" id="profile-menu-btn" class="profile-logo-btn" aria-expanded="false" aria-controls="profile-dropdown-tab" aria-label="Open Profile Menu">' +
            '<span class="profile-avatar-circle" aria-hidden="true">' +
              '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
                '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>' +
                '<circle cx="12" cy="7" r="4"></circle>' +
              '</svg>' +
            '</span>' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              '<polyline points="6 9 12 15 18 9"></polyline>' +
            '</svg>' +
          '</button>' +
          '<div id="profile-dropdown-tab" class="profile-tab-popover" role="region" aria-label="Traveller Profile Tab" hidden>' +
            '<div class="profile-tab-head">' +
              '<span class="profile-avatar-circle" aria-hidden="true">' +
                '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
                  '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>' +
                  '<circle cx="12" cy="7" r="4"></circle>' +
                '</svg>' +
              '</span>' +
              '<div>' +
                '<p class="profile-tab-title">Humsafar Traveller</p>' +
                '<p class="profile-tab-sub">Ahmedabad &amp; India Bus Guide</p>' +
              '</div>' +
            '</div>' +
            '<div class="profile-tab-links">' +
              '<a class="profile-tab-link" href="' + base + '/history/index.html">Saved Routes &amp; History</a>' +
              '<a class="profile-tab-link" href="' + base + '/timeline/index.html">Journey Timeline</a>' +
              '<a class="profile-tab-link" href="' + base + '/info/index.html">Guide &amp; FAQ</a>' +
            '</div>' +
            '<div class="profile-tab-footer">' +
              '<a class="btn btn-danger btn-sm profile-logout-link" href="' + base + '/auth.html" data-i18n="btnLogout">' + t("btnLogout") + '</a>' +
            '</div>' +
          '</div>' +
        '</div>';
    } else if (isGuestMode) {
      accountHtml =
        '<a class="btn btn-secondary btn-sm" href="' + base + '/auth.html" data-i18n="btnLogin">' + t("btnLogin") + '</a>' +
        '<a class="btn btn-primary btn-sm" href="' + base + '/auth/signup.html" data-i18n="btnSignUp">' + t("btnSignUp") + '</a>';
    }

    const currentLang = getLanguage();
    headerMount.innerHTML =
      '<header class="site-header">' +
        '<div class="container header-inner">' +
          '<a class="brand-link" href="' + base + '/' + homeHref + '">' +
            '<svg class="brand-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              '<circle cx="6" cy="18" r="2.5"></circle>' +
              '<circle cx="18" cy="6" r="2.5"></circle>' +
              '<path d="M8.5 18H13a4 4 0 0 0 4-4v-1"></path>' +
              '<path d="M6 15.5V10a4 4 0 0 1 4-4h5.5"></path>' +
            '</svg>' +
            '<span>Humsafar</span>' +
          '</a>' +
          '<nav class="primary-nav" aria-label="Primary Navigation">' + navHtml + '</nav>' +
          '<div class="header-actions">' +
            '<select id="lang-selector" class="lang-select" aria-label="Select Language">' +
              '<option value="en"' + (currentLang === "en" ? " selected" : "") + '>EN</option>' +
              '<option value="hi"' + (currentLang === "hi" ? " selected" : "") + '>हिन्दी</option>' +
              '<option value="gu"' + (currentLang === "gu" ? " selected" : "") + '>ગુજરાતી</option>' +
            '</select>' +
            '<button type="button" id="theme-toggle-btn" class="theme-toggle-btn"></button>' +
            accountHtml +
            '<button type="button" class="mobile-menu-btn" id="mobile-menu-toggle" aria-label="Toggle Menu" aria-expanded="false">' +
              '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">' +
                '<line x1="3" y1="6" x2="21" y2="6"></line>' +
                '<line x1="3" y1="12" x2="21" y2="12"></line>' +
                '<line x1="3" y1="18" x2="21" y2="18"></line>' +
              '</svg>' +
            '</button>' +
          '</div>' +
        '</div>' +
        '<div class="mobile-drawer" id="mobile-drawer">' +
          '<div class="mobile-nav-grid">' + mobileHtml + '</div>' +
        '</div>' +
      '</header>';

    /* Wire Profile Logo Tab Toggle (Post-Login Home) */
    const profileBtn = document.getElementById("profile-menu-btn");
    const profileTab = document.getElementById("profile-dropdown-tab");
    if (profileBtn && profileTab) {
      profileBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        const isCurrentlyHidden = profileTab.hidden;
        profileTab.hidden = !isCurrentlyHidden;
        profileBtn.setAttribute("aria-expanded", isCurrentlyHidden ? "true" : "false");
      });

      if (!window._humsafarProfileListenersBound) {
        window._humsafarProfileListenersBound = true;
        document.addEventListener("click", function (e) {
          const tabEl = document.getElementById("profile-dropdown-tab");
          const btnEl = document.getElementById("profile-menu-btn");
          if (tabEl && btnEl && !tabEl.hidden && !tabEl.contains(e.target) && !btnEl.contains(e.target)) {
            tabEl.hidden = true;
            btnEl.setAttribute("aria-expanded", "false");
          }
        });

        document.addEventListener("keydown", function (e) {
          const tabEl = document.getElementById("profile-dropdown-tab");
          const btnEl = document.getElementById("profile-menu-btn");
          if (e.key === "Escape" && tabEl && btnEl && !tabEl.hidden) {
            tabEl.hidden = true;
            btnEl.setAttribute("aria-expanded", "false");
          }
        });
      }
    }

    /* Wire Language Selector */
    const langSel = document.getElementById("lang-selector");
    if (langSel) {
      langSel.addEventListener("change", function () {
        setLanguage(langSel.value);
        renderSharedChrome();
        applyLanguageToDom();
        showToast("Language updated.");
      });
    }

    /* Wire Theme Toggle */
    const themeBtn = document.getElementById("theme-toggle-btn");
    updateThemeButtonVisual(themeBtn);
    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        const nextMode = toggleThemeMode();
        updateThemeButtonVisual(themeBtn);
        showToast(nextMode === "night" ? "Dark mode enabled." : "Light mode enabled.");
      });
    }

    /* Wire Mobile Drawer */
    const toggleBtn = document.getElementById("mobile-menu-toggle");
    const drawer = document.getElementById("mobile-drawer");
    if (toggleBtn && drawer) {
      toggleBtn.addEventListener("click", function () {
        const isOpen = drawer.classList.toggle("is-open");
        toggleBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
      });
    }
  } else {
    if (headerMount && isNoHeaderMode) {
      headerMount.innerHTML = "";
    }
    const standaloneThemeBtn = document.getElementById("theme-toggle-btn");
    updateThemeButtonVisual(standaloneThemeBtn);
    if (standaloneThemeBtn && !standaloneThemeBtn.dataset.themeBound) {
      standaloneThemeBtn.dataset.themeBound = "true";
      standaloneThemeBtn.addEventListener("click", function () {
        const nextMode = toggleThemeMode();
        updateThemeButtonVisual(standaloneThemeBtn);
        showToast(nextMode === "night" ? "Dark mode enabled." : "Light mode enabled.");
      });
    }
  }

  let footerAccountLinks =
    '<li><a href="' + base + '/history/index.html">Saved Routes</a></li>' +
    '<li><a href="' + base + '/timeline/index.html">Journey Timeline</a></li>' +
    '<li><a href="' + base + '/info/index.html">Guide &amp; FAQ</a></li>';
  let footerAccountTitle = "Explore";

  if (isProfileMode) {
    footerAccountTitle = "Profile";
    footerAccountLinks =
      '<li><a href="' + base + '/history/index.html">Saved Routes</a></li>' +
      '<li><a href="' + base + '/timeline/index.html">Journey Timeline</a></li>' +
      '<li><a href="' + base + '/auth.html">Logout</a></li>';
  } else if (isGuestMode) {
    footerAccountTitle = "Get Started";
    footerAccountLinks =
      '<li><a href="' + base + '/auth.html">Login</a></li>' +
      '<li><a href="' + base + '/auth/signup.html">Sign Up</a></li>' +
      '<li><a href="' + base + '/info/index.html">Guide &amp; FAQ</a></li>';
  }

  const footerMount = document.getElementById("shared-footer");
  if (footerMount) {
    footerMount.innerHTML =
      '<footer class="site-footer">' +
        '<div class="container">' +
          '<div class="footer-grid">' +
            '<div>' +
              '<h2 class="footer-brand">Humsafar – Har Safar Aasaan</h2>' +
              '<p class="footer-desc">Helping first-time city visitors compare bus routes, understand transfer gaps, and avoid risky connections across Ahmedabad and major Indian corridors.</p>' +
              '<p class="footer-team">About: Built by Team Humsafar for the Coding Gita Intelligent Transit UX Showcase.</p>' +
            '</div>' +
            '<div>' +
              '<h3 class="footer-heading">Quick Links</h3>' +
              '<ul class="footer-links">' +
                '<li><a href="' + base + '/' + homeHref + '">Homepage</a></li>' +
                '<li><a href="' + base + '/routes/index.html">Route Planner</a></li>' +
                '<li><a href="' + base + '/comparison/index.html">Route Comparison</a></li>' +
                '<li><a href="' + base + '/info/index.html">Guide, Formula &amp; FAQ</a></li>' +
              '</ul>' +
            '</div>' +
            '<div>' +
              '<h3 class="footer-heading">Features</h3>' +
              '<ul class="footer-links">' +
                '<li><a href="' + base + '/transfer/index.html">Transfer Safety Warnings</a></li>' +
                '<li><a href="' + base + '/timeline/index.html">Timeline, Landmarks &amp; Recovery</a></li>' +
                '<li><a href="' + base + '/history/index.html">Saved Routes &amp; Reports</a></li>' +
              '</ul>' +
            '</div>' +
            '<div>' +
              '<h3 class="footer-heading">' + footerAccountTitle + '</h3>' +
              '<ul class="footer-links">' +
                footerAccountLinks +
              '</ul>' +
            '</div>' +
          '</div>' +
          '<div class="footer-bottom">' +
            '<span>&copy; 2026 Humsafar – Har Safar Aasaan. Educational demonstration dataset (not live schedules).</span>' +
            '<span>Saved routes, language, and dark mode preferences remain in your browser.</span>' +
          '</div>' +
        '</div>' +
      '</footer>';
  }

  applyLanguageToDom();
}

applyThemeMode();
const redirectTarget = document.body ? document.body.getAttribute("data-redirect-to") : "";
if (redirectTarget) {
  window.location.href = redirectTarget;
} else {
  document.addEventListener("DOMContentLoaded", function () {
    renderSharedChrome();
  });
}
