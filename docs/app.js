"use strict";

const SETTINGS = Object.freeze({
  recentDays: 30,
  forecastDays: 7,
  normalYears: 10,
  dryMm: 1.0,
  heatC: 35.0,
  heavyMm: 20.0,
  maxDailyRecords: 5000,
  forecastUrl: "https://api.open-meteo.com/v1/forecast",
  archiveUrl: "https://archive-api.open-meteo.com/v1/archive",
  geocodingUrl: "https://geocoding-api.open-meteo.com/v1/search",
  timeoutMs: 20000,
});

const PRESETS = Object.freeze({
  parakou_bj: { lat: 9.337, lon: 2.63 },
  niamey_ne: { lat: 13.512, lon: 2.113 },
  nakuru_ke: { lat: -0.303, lon: 36.08 },
  anantapur_in: { lat: 14.682, lon: 77.601 },
  cusco_pe: { lat: -13.532, lon: -71.967 },
});

const I18N = Object.freeze({
  fr: {
    caption: "Carte mondiale des risques climatiques pour les petits agriculteurs · données ouvertes (Open-Meteo)",
    cityLabel: "Rechercher une ville / un village",
    cityPlaceholder: "Ex. Parakou, Dakar, Nairobi...",
    searchBtn: "Chercher",
    noCityResults: "Aucune localité trouvée pour cette recherche.",
    presetLabel: "Zone de démonstration",
    preset_custom: "Personnalisé (carte / coordonnées)",
    preset_parakou_bj: "Parakou, Bénin (Afrique de l'Ouest)",
    preset_niamey_ne: "Niamey, Niger (Sahel)",
    preset_nakuru_ke: "Nakuru, Kenya (Afrique de l'Est)",
    preset_anantapur_in: "Anantapur, Inde (Deccan)",
    preset_cusco_pe: "Cusco, Pérou (Andes)",
    latLabel: "Latitude (-90 à 90)",
    lonLabel: "Longitude (-180 à 180)",
    applyBtn: "Analyser",
    stepMap: "1. Choisir une localisation sur la carte",
    stepRisk: "2. Risque climatique agricole",
    stepCharts: "3. Tendances météo & prévisions à 7 jours",
    emptyPrompt: "Cliquez sur la carte, choisissez une zone ou saisissez des coordonnées pour analyser le risque.",
    loading: "Chargement des données Open-Meteo...",
    invalidCoords: "Coordonnées invalides : latitude entre -90 et 90, longitude entre -180 et 180.",
    fetchError: "Les données météo sont temporairement indisponibles. Veuillez réessayer dans un instant.",
    riskTitle: (lvl) => `Niveau de risque : ${lvl}`,
    riskScore: (s) => `Score de risque : ${s}`,
    risk_Low: "Faible",
    risk_Medium: "Modéré",
    risk_High: "Élevé",
    mRain: "Pluie, 30 derniers jours",
    mNormal: "Normale locale (10 ans)",
    mDry: "Plus longue séquence sèche",
    mHeat: "Jours de chaleur (≥ 35 °C)",
    mHeavy: "Jours de forte pluie (≥ 20 mm)",
    vsNormal: "vs normale",
    daysUnit: "j",
    na: "n/d",
    adviceHeading: "Conseils indicatifs (cultures & semis)",
    disclaimer: "Indications préliminaires uniquement : à valider avec des experts agronomes locaux.",
    exportBtn: "Télécharger le rapport météo & risque (CSV)",
    chartRain: "Précipitations quotidiennes (mm) : 30 derniers jours & 7 prochains jours",
    chartTemp: "Températures quotidiennes (°C) : max & min",
    forecastSummary: (rain, tmax) => `7 prochains jours : environ ${rain} mm de pluie attendus, température maximale ${tmax}.`,
    rainLegend: "Pluie (mm)",
    tmaxLegend: "Tmax (°C)",
    tminLegend: "Tmin (°C)",
    rain_far_below_normal: "Les précipitations sont très inférieures à la normale locale (risque de sécheresse).",
    rain_below_normal: "Les précipitations sont inférieures à la normale locale.",
    rain_far_above_normal: "Les précipitations dépassent nettement la normale locale (risque d'inondation).",
    dry_spell_long: (d) => `Longue période sèche : ${d} jours consécutifs sans pluie significative.`,
    dry_spell_moderate: (d) => `Séquence sèche de ${d} jours consécutifs.`,
    heat_days_high: (d) => `${d} jours de stress thermique (Tmax ≥ 35 °C).`,
    heat_days_moderate: (d) => `${d} jours de stress thermique.`,
    heavy_rain_high: (d) => `${d} jours de fortes pluies (≥ 20 mm).`,
    heavy_rain_moderate: (d) => `${d} jour(s) de forte pluie.`,
    no_anomaly: "Aucune anomalie climatique majeure détectée sur les 30 derniers jours.",
    zone_unknown: "Données de température incomplètes : appuyez-vous sur les repères saisonniers locaux.",
    zone_hot_dry: "Zone chaude à tendance sèche : privilégiez sorgho, mil ou niébé tolérants à la sécheresse.",
    zone_warm: "Zone chaude : maïs, manioc, igname, arachide ou riz selon la disponibilité en eau.",
    zone_mild: "Zone tempérée : maïs, haricots, pomme de terre et cultures maraîchères.",
    zone_cool: "Zone fraîche : blé, orge, pomme de terre et pois.",
    timing_high: "Risque élevé : retardez les semis si possible et privilégiez les variétés à cycle court ou résistantes.",
    timing_medium: "Risque modéré : semez avec prudence, suivez les prévisions et gardez une réserve de semences.",
    timing_low: "Conditions normales : suivez le calendrier cultural habituel de votre région.",
    action_dry_spell: "Paillez les parcelles et priorisez l'irrigation des jeunes plants.",
    action_heavy_rain: "Vérifiez le drainage des parcelles pour limiter l'érosion et l'engorgement.",
  },
  en: {
    caption: "Global climate risk map for smallholder farmers · open data (Open-Meteo)",
    cityLabel: "Search a city / village",
    cityPlaceholder: "e.g. Parakou, Dakar, Nairobi...",
    searchBtn: "Search",
    noCityResults: "No matching location found for that query.",
    presetLabel: "Demo region preset",
    preset_custom: "Custom (map / coordinates)",
    preset_parakou_bj: "Parakou, Benin (West Africa)",
    preset_niamey_ne: "Niamey, Niger (Sahel)",
    preset_nakuru_ke: "Nakuru, Kenya (East Africa)",
    preset_anantapur_in: "Anantapur, India (Deccan)",
    preset_cusco_pe: "Cusco, Peru (Andes)",
    latLabel: "Latitude (-90 to 90)",
    lonLabel: "Longitude (-180 to 180)",
    applyBtn: "Analyze",
    stepMap: "1. Select a location on the map",
    stepRisk: "2. Climate risk for farming",
    stepCharts: "3. Weather trends & 7-day outlook",
    emptyPrompt: "Click anywhere on the map, pick a preset, or enter coordinates to inspect local climate risk.",
    loading: "Loading open weather data...",
    invalidCoords: "Invalid coordinates: latitude must be between -90 and 90, longitude between -180 and 180.",
    fetchError: "Weather data is temporarily unavailable. Please try again in a moment.",
    riskTitle: (lvl) => `Risk level: ${lvl}`,
    riskScore: (s) => `Risk score: ${s}`,
    risk_Low: "Low",
    risk_Medium: "Medium",
    risk_High: "High",
    mRain: "Rain, last 30 days",
    mNormal: "Local 10-year normal",
    mDry: "Longest dry spell",
    mHeat: "Heat days (≥ 35 °C)",
    mHeavy: "Heavy-rain days (≥ 20 mm)",
    vsNormal: "vs normal",
    daysUnit: "d",
    na: "n/a",
    adviceHeading: "Indicative crop & timing advice",
    disclaimer: "Indicative guidance only: validate decisions with local agronomy experts.",
    exportBtn: "Download weather & risk report (CSV)",
    chartRain: "Daily rainfall (mm): last 30 days & next 7 days",
    chartTemp: "Daily temperature (°C): max & min",
    forecastSummary: (rain, tmax) => `Next 7 days: ~${rain} mm of rain expected, peak temperature ${tmax}.`,
    rainLegend: "Rain (mm)",
    tmaxLegend: "Tmax (°C)",
    tminLegend: "Tmin (°C)",
    rain_far_below_normal: "Rainfall is far below the local normal (drought risk).",
    rain_below_normal: "Rainfall is below the local normal.",
    rain_far_above_normal: "Rainfall is far above the local normal (flood risk).",
    dry_spell_long: (d) => `Long dry spell: ${d} days in a row without significant rain.`,
    dry_spell_moderate: (d) => `Dry spell of ${d} consecutive days.`,
    heat_days_high: (d) => `${d} heat-stress days (Tmax ≥ 35 °C).`,
    heat_days_moderate: (d) => `${d} heat-stress days.`,
    heavy_rain_high: (d) => `${d} heavy-rain days (≥ 20 mm).`,
    heavy_rain_moderate: (d) => `${d} heavy-rain day(s).`,
    no_anomaly: "No significant climate anomaly detected over the last 30 days.",
    zone_unknown: "Temperature data is incomplete for this location; rely on local seasonal guidance.",
    zone_hot_dry: "Hot, dry-leaning zone: drought-tolerant crops such as sorghum, millet, cowpea.",
    zone_warm: "Warm zone: maize, cassava, yam, groundnut, or rice where water is available.",
    zone_mild: "Mild zone: maize, beans, potato, and vegetables.",
    zone_cool: "Cool zone: wheat, barley, potato, and peas.",
    timing_high: "High risk: delay sowing if possible and favour short-cycle or stress-tolerant varieties.",
    timing_medium: "Moderate risk: sow with caution, monitor the forecast, and keep seed reserves.",
    timing_low: "Conditions look normal: follow the usual local planting calendar.",
    action_dry_spell: "Mulch soil and prioritise irrigation for young seedlings.",
    action_heavy_rain: "Check field drainage to limit soil erosion and waterlogging.",
  },
});

const state = {
  lang: "fr",
  point: null,
  lastData: null,
  marker: null,
  rainChart: null,
  tempChart: null,
};

function validateCoordinates(lat, lon) {
  const numLat = Number(lat);
  const numLon = Number(lon);
  if (!Number.isFinite(numLat) || !Number.isFinite(numLon)) return null;
  if (numLat < -90 || numLat > 90 || numLon < -180 || numLon > 180) return null;
  return {
    lat: Math.round(numLat * 1000) / 1000,
    lon: Math.round(numLon * 1000) / 1000,
  };
}

function wrapLongitude(lon) {
  return ((((lon + 180) % 360) + 360) % 360) - 180;
}

function validateDailyPayload(payload, requiredKeys) {
  if (!payload || typeof payload !== "object" || !payload.daily || typeof payload.daily !== "object") {
    throw new Error("Invalid payload structure");
  }
  const daily = payload.daily;
  const allKeys = ["time", ...requiredKeys];
  let expectedLen = null;

  for (const key of allKeys) {
    const arr = daily[key];
    if (!Array.isArray(arr) || arr.length === 0 || arr.length > SETTINGS.maxDailyRecords) {
      throw new Error(`Invalid daily.${key}`);
    }
    if (expectedLen === null) expectedLen = arr.length;
    else if (arr.length !== expectedLen) throw new Error("Mismatched array lengths");
  }

  for (const tStr of daily.time) {
    if (typeof tStr !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(tStr)) {
      throw new Error("Invalid date entry");
    }
  }

  for (const key of requiredKeys) {
    for (const val of daily[key]) {
      if (val !== null && (typeof val !== "number" || !Number.isFinite(val))) {
        throw new Error(`Non-numeric value in ${key}`);
      }
    }
  }
  return daily;
}

async function fetchJsonWithTimeout(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SETTINGS.timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

function formatIsoDate(d) {
  return d.toISOString().slice(0, 10);
}

async function fetchWeatherAndNormal(lat, lon) {
  const forecastParams = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    daily: "precipitation_sum,temperature_2m_max,temperature_2m_min",
    past_days: String(SETTINGS.recentDays),
    forecast_days: String(SETTINGS.forecastDays),
    timezone: "auto",
  });

  const today = new Date();
  const todayUtc = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  const startUtc = new Date(todayUtc);
  startUtc.setUTCDate(startUtc.getUTCDate() - SETTINGS.recentDays);

  const thisYear = todayUtc.getUTCFullYear();
  const firstYear = thisYear - SETTINGS.normalYears;
  const crossesYear =
    startUtc.getUTCMonth() > todayUtc.getUTCMonth() ||
    (startUtc.getUTCMonth() === todayUtc.getUTCMonth() && startUtc.getUTCDate() > todayUtc.getUTCDate()) ||
    startUtc.getUTCFullYear() < todayUtc.getUTCFullYear();
  const archiveStartYear = crossesYear ? firstYear - 1 : firstYear;

  const archiveParams = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    start_date: `${archiveStartYear}-01-01`,
    end_date: `${thisYear - 1}-12-31`,
    daily: "precipitation_sum",
    timezone: "auto",
  });

  const [forecastRaw, archiveRaw] = await Promise.all([
    fetchJsonWithTimeout(`${SETTINGS.forecastUrl}?${forecastParams}`),
    fetchJsonWithTimeout(`${SETTINGS.archiveUrl}?${archiveParams}`),
  ]);

  const forecastDaily = validateDailyPayload(forecastRaw, [
    "precipitation_sum",
    "temperature_2m_max",
    "temperature_2m_min",
  ]);
  const archiveDaily = validateDailyPayload(archiveRaw, ["precipitation_sum"]);

  const todayStr = formatIsoDate(todayUtc);
  const rows = forecastDaily.time.map((dateStr, i) => ({
    date: dateStr,
    rain: forecastDaily.precipitation_sum[i],
    tmax: forecastDaily.temperature_2m_max[i],
    tmin: forecastDaily.temperature_2m_min[i],
  }));

  const histTotals = computeNormalRain(archiveDaily, startUtc, todayUtc, firstYear, thisYear);
  return { rows, todayStr, normalMm: histTotals };
}

function computeNormalRain(archiveDaily, startUtc, endUtc, firstYear, thisYear) {
  const rainByDate = new Map();
  archiveDaily.time.forEach((dStr, idx) => {
    rainByDate.set(dStr, archiveDaily.precipitation_sum[idx] ?? 0);
  });

  const totals = [];
  for (let yr = firstYear; yr < thisYear; yr += 1) {
    const startMonth = startUtc.getUTCMonth();
    const startDay = startUtc.getUTCDate();
    const endMonth = endUtc.getUTCMonth();
    const endDay = endUtc.getUTCDate();

    const sYear = startMonth > endMonth || (startMonth === endMonth && startDay > endDay) ? yr - 1 : yr;
    const sDate = new Date(Date.UTC(sYear, startMonth, startDay));
    const eDate = new Date(Date.UTC(yr, endMonth, endDay));
    if (sDate.getUTCMonth() !== startMonth || eDate.getUTCMonth() !== endMonth) continue;

    let sum = 0;
    let count = 0;
    for (let cursor = new Date(sDate); cursor <= eDate; cursor.setUTCDate(cursor.getUTCDate() + 1)) {
      const key = formatIsoDate(cursor);
      if (rainByDate.has(key)) {
        sum += rainByDate.get(key);
        count += 1;
      }
    }
    if (count > 0) totals.push(sum);
  }
  return totals.length ? totals.reduce((a, b) => a + b, 0) / totals.length : Number.NaN;
}

function longestDrySpell(rainArr) {
  let best = 0;
  let cur = 0;
  for (const v of rainArr) {
    if (v === null || v < SETTINGS.dryMm) {
      cur += 1;
      if (cur > best) best = cur;
    } else {
      cur = 0;
    }
  }
  return best;
}

function computeIndicators(rows, todayStr, normalMm) {
  const past = rows.filter((r) => r.date <= todayStr);
  const future = rows.filter((r) => r.date > todayStr);

  const pastRain = past.map((r) => r.rain ?? 0);
  const rainTotal = pastRain.reduce((a, b) => a + b, 0);
  const anomalyPct = Number.isFinite(normalMm) && normalMm > 0 ? ((rainTotal - normalMm) / normalMm) * 100 : Number.NaN;

  const validTmax = past.map((r) => r.tmax).filter((v) => v !== null && Number.isFinite(v));
  const tmaxMean = validTmax.length ? validTmax.reduce((a, b) => a + b, 0) / validTmax.length : Number.NaN;

  const forecastRain = future.reduce((a, r) => a + (r.rain ?? 0), 0);
  const futureTmax = future.map((r) => r.tmax).filter((v) => v !== null && Number.isFinite(v));
  const forecastTmax = futureTmax.length ? Math.max(...futureTmax) : Number.NaN;

  return {
    rainTotal,
    normalMm,
    anomalyPct,
    drySpell: longestDrySpell(past.map((r) => r.rain)),
    heatDays: past.filter((r) => r.tmax !== null && r.tmax >= SETTINGS.heatC).length,
    heavyDays: pastRain.filter((v) => v >= SETTINGS.heavyMm).length,
    tmaxMean,
    forecastRain,
    forecastTmax,
    past,
    future,
  };
}

function assessRisk(ind) {
  let score = 0;
  const reasons = [];

  if (Number.isFinite(ind.anomalyPct)) {
    if (ind.anomalyPct <= -40) {
      score += 2;
      reasons.push({ code: "rain_far_below_normal" });
    } else if (ind.anomalyPct <= -20) {
      score += 1;
      reasons.push({ code: "rain_below_normal" });
    } else if (ind.anomalyPct >= 60) {
      score += 1;
      reasons.push({ code: "rain_far_above_normal" });
    }
  }

  if (ind.drySpell >= 14) {
    score += 2;
    reasons.push({ code: "dry_spell_long", arg: ind.drySpell });
  } else if (ind.drySpell >= 7) {
    score += 1;
    reasons.push({ code: "dry_spell_moderate", arg: ind.drySpell });
  }

  if (ind.heatDays >= 10) {
    score += 2;
    reasons.push({ code: "heat_days_high", arg: ind.heatDays });
  } else if (ind.heatDays >= 3) {
    score += 1;
    reasons.push({ code: "heat_days_moderate", arg: ind.heatDays });
  }

  if (ind.heavyDays >= 3) {
    score += 2;
    reasons.push({ code: "heavy_rain_high", arg: ind.heavyDays });
  } else if (ind.heavyDays >= 1) {
    score += 1;
    reasons.push({ code: "heavy_rain_moderate", arg: ind.heavyDays });
  }

  const level = score >= 5 ? "High" : score >= 2 ? "Medium" : "Low";
  if (reasons.length === 0) reasons.push({ code: "no_anomaly" });
  return { level, score, reasons };
}

function generateCropAdvice(ind, level) {
  const tips = [];
  if (!Number.isFinite(ind.tmaxMean)) tips.push("zone_unknown");
  else if (ind.tmaxMean >= 30 && Number.isFinite(ind.normalMm) && ind.normalMm < 100) tips.push("zone_hot_dry");
  else if (ind.tmaxMean >= 27) tips.push("zone_warm");
  else if (ind.tmaxMean >= 18) tips.push("zone_mild");
  else tips.push("zone_cool");

  tips.push(`timing_${level.toLowerCase()}`);
  if (ind.drySpell >= 7) tips.push("action_dry_spell");
  if (ind.heavyDays >= 1) tips.push("action_heavy_rain");
  return tips;
}

function renderList(el, items) {
  el.textContent = "";
  for (const text of items) {
    const li = document.createElement("li");
    li.textContent = text;
    el.appendChild(li);
  }
}

function showBanner(text, type = "info") {
  const el = document.getElementById("status-banner");
  el.textContent = text;
  el.className = `banner ${type}`;
}

function hideBanner() {
  document.getElementById("status-banner").className = "banner hidden";
}

function applyStaticLabels() {
  const dict = I18N[state.lang];
  document.documentElement.lang = state.lang;
  document.getElementById("app-caption").textContent = dict.caption;
  document.getElementById("city-label").textContent = dict.cityLabel;
  document.getElementById("city-input").placeholder = dict.cityPlaceholder;
  document.getElementById("search-btn").textContent = dict.searchBtn;
  document.getElementById("preset-label").textContent = dict.presetLabel;
  document.getElementById("lat-label").textContent = dict.latLabel;
  document.getElementById("lon-label").textContent = dict.lonLabel;
  document.getElementById("apply-btn").textContent = dict.applyBtn;
  document.getElementById("step-map-title").textContent = dict.stepMap;
  document.getElementById("step-risk-title").textContent = dict.stepRisk;
  document.getElementById("step-charts-title").textContent = dict.stepCharts;
  document.getElementById("empty-state").textContent = dict.emptyPrompt;
  document.getElementById("m-rain-label").textContent = dict.mRain;
  document.getElementById("m-normal-label").textContent = dict.mNormal;
  document.getElementById("m-dry-label").textContent = dict.mDry;
  document.getElementById("m-heat-label").textContent = dict.mHeat;
  document.getElementById("m-heavy-label").textContent = dict.mHeavy;
  document.getElementById("advice-heading").textContent = dict.adviceHeading;
  document.getElementById("advice-disclaimer").textContent = dict.disclaimer;
  document.getElementById("export-btn").textContent = dict.exportBtn;
  document.getElementById("chart-rain-title").textContent = dict.chartRain;
  document.getElementById("chart-temp-title").textContent = dict.chartTemp;

  const presetSelect = document.getElementById("preset-select");
  for (const option of presetSelect.options) {
    option.textContent = dict[`preset_${option.value}`];
  }
}

function renderResults() {
  if (!state.lastData || !state.point) return;
  const dict = I18N[state.lang];
  const { ind, risk } = state.lastData;

  document.getElementById("empty-state").classList.add("hidden");
  document.getElementById("risk-panel").classList.remove("hidden");
  document.getElementById("charts-section").classList.remove("hidden");

  const badge = document.getElementById("coords-badge");
  badge.textContent = `${state.point.lat.toFixed(3)}, ${state.point.lon.toFixed(3)}`;
  badge.classList.remove("hidden");

  const riskBanner = document.getElementById("risk-banner");
  riskBanner.className = `risk-banner ${risk.level}`;
  document.getElementById("risk-badge").textContent = { Low: "🟢", Medium: "🟠", High: "🔴" }[risk.level];
  document.getElementById("risk-title").textContent = dict.riskTitle(dict[`risk_${risk.level}`]);
  document.getElementById("risk-score").textContent = dict.riskScore(risk.score);

  renderList(
    document.getElementById("reasons-list"),
    risk.reasons.map((r) => {
      const entry = dict[r.code];
      return typeof entry === "function" ? entry(r.arg) : entry;
    })
  );

  document.getElementById("m-rain-val").textContent = `${Math.round(ind.rainTotal)} mm`;
  document.getElementById("m-rain-delta").textContent = Number.isFinite(ind.anomalyPct)
    ? `${ind.anomalyPct >= 0 ? "+" : ""}${Math.round(ind.anomalyPct)}% ${dict.vsNormal}`
    : "";
  document.getElementById("m-normal-val").textContent = Number.isFinite(ind.normalMm)
    ? `${Math.round(ind.normalMm)} mm`
    : dict.na;
  document.getElementById("m-dry-val").textContent = `${ind.drySpell} ${dict.daysUnit}`;
  document.getElementById("m-heat-val").textContent = String(ind.heatDays);
  document.getElementById("m-heavy-val").textContent = String(ind.heavyDays);

  renderList(
    document.getElementById("advice-list"),
    generateCropAdvice(ind, risk.level).map((code) => dict[code])
  );

  const tmaxStr = Number.isFinite(ind.forecastTmax) ? `${Math.round(ind.forecastTmax)} °C` : dict.na;
  document.getElementById("forecast-summary").textContent = dict.forecastSummary(
    Math.round(ind.forecastRain),
    tmaxStr
  );

  renderCharts(ind);
}

function renderCharts(ind) {
  const dict = I18N[state.lang];
  const allRows = [...ind.past, ...ind.future];
  const labels = allRows.map((r) => r.date.slice(5));
  const rainData = allRows.map((r) => r.rain ?? 0);
  const tmaxData = allRows.map((r) => r.tmax);
  const tminData = allRows.map((r) => r.tmin);

  if (state.rainChart) state.rainChart.destroy();
  if (state.tempChart) state.tempChart.destroy();

  state.rainChart = new Chart(document.getElementById("rain-chart"), {
    type: "bar",
    data: {
      labels,
      datasets: [{ label: dict.rainLegend, data: rainData, backgroundColor: "#1b7f5c" }],
    },
    options: { responsive: true, maintainAspectRatio: true },
  });

  state.tempChart = new Chart(document.getElementById("temp-chart"), {
    type: "line",
    data: {
      labels,
      datasets: [
        { label: dict.tmaxLegend, data: tmaxData, borderColor: "#d9534f", tension: 0.2 },
        { label: dict.tminLegend, data: tminData, borderColor: "#2b7bba", tension: 0.2 },
      ],
    },
    options: { responsive: true, maintainAspectRatio: true },
  });
}

function exportCsv() {
  if (!state.lastData || !state.point) return;
  const { ind, risk } = state.lastData;
  const header = "latitude,longitude,risk_level,risk_score,period,date,rain_mm,tmax_c,tmin_c";
  const toLines = (rows, period) =>
    rows.map((r) =>
      [
        state.point.lat,
        state.point.lon,
        risk.level,
        risk.score,
        period,
        r.date,
        r.rain ?? "",
        r.tmax ?? "",
        r.tmin ?? "",
      ].join(",")
    );

  const csv = [header, ...toLines(ind.past, "past_30d"), ...toLines(ind.future, "forecast_7d")].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `climascope_${state.point.lat.toFixed(3)}_${state.point.lon.toFixed(3)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

async function analyzeLocation(lat, lon, mapInstance) {
  const dict = I18N[state.lang];
  const coords = validateCoordinates(lat, lon);
  if (!coords) {
    showBanner(dict.invalidCoords, "error");
    return;
  }

  state.point = coords;
  document.getElementById("lat-input").value = String(coords.lat);
  document.getElementById("lon-input").value = String(coords.lon);

  if (state.marker) state.marker.setLatLng([coords.lat, coords.lon]);
  else state.marker = L.marker([coords.lat, coords.lon]).addTo(mapInstance);
  mapInstance.setView([coords.lat, coords.lon], Math.max(mapInstance.getZoom(), 5));

  showBanner(dict.loading, "info");
  try {
    const { rows, todayStr, normalMm } = await fetchWeatherAndNormal(coords.lat, coords.lon);
    const ind = computeIndicators(rows, todayStr, normalMm);
    const risk = assessRisk(ind);
    state.lastData = { ind, risk };
    hideBanner();
    renderResults();
  } catch (_err) {
    showBanner(I18N[state.lang].fetchError, "error");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  applyStaticLabels();

  const map = L.map("map").setView([8.0, 2.3], 3);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18,
    attribution: "&copy; OpenStreetMap contributors",
  }).addTo(map);

  map.on("click", (evt) => {
    const wrappedLon = wrapLongitude(evt.latlng.lng);
    document.getElementById("preset-select").value = "custom";
    analyzeLocation(evt.latlng.lat, wrappedLon, map);
  });

  document.getElementById("lang-select").addEventListener("change", (evt) => {
    state.lang = evt.target.value === "en" ? "en" : "fr";
    applyStaticLabels();
    renderResults();
  });

  document.getElementById("preset-select").addEventListener("change", (evt) => {
    const key = evt.target.value;
    if (key !== "custom" && PRESETS[key]) {
      analyzeLocation(PRESETS[key].lat, PRESETS[key].lon, map);
    }
  });

  document.getElementById("coords-form").addEventListener("submit", (evt) => {
    evt.preventDefault();
    document.getElementById("preset-select").value = "custom";
    analyzeLocation(
      document.getElementById("lat-input").value,
      document.getElementById("lon-input").value,
      map
    );
  });

  document.getElementById("export-btn").addEventListener("click", exportCsv);

  const resultsBox = document.getElementById("search-results");
  document.getElementById("search-form").addEventListener("submit", async (evt) => {
    evt.preventDefault();
    const query = document.getElementById("city-input").value.trim();
    if (query.length < 2) return;
    resultsBox.textContent = "";
    resultsBox.classList.add("hidden");
    try {
      const params = new URLSearchParams({
        name: query,
        count: "5",
        language: state.lang,
        format: "json",
      });
      const data = await fetchJsonWithTimeout(`${SETTINGS.geocodingUrl}?${params}`);
      const places = Array.isArray(data?.results) ? data.results : [];
      if (!places.length) {
        showBanner(I18N[state.lang].noCityResults, "info");
        return;
      }
      hideBanner();
      for (const place of places) {
        const coords = validateCoordinates(place.latitude, place.longitude);
        if (!coords) continue;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "search-result-item";
        const parts = [place.name, place.admin1, place.country].filter(Boolean);
        btn.textContent = `${parts.join(", ")} (${coords.lat.toFixed(2)}, ${coords.lon.toFixed(2)})`;
        btn.addEventListener("click", () => {
          resultsBox.classList.add("hidden");
          document.getElementById("preset-select").value = "custom";
          analyzeLocation(coords.lat, coords.lon, map);
        });
        resultsBox.appendChild(btn);
      }
      if (resultsBox.childElementCount > 0) resultsBox.classList.remove("hidden");
    } catch (_err) {
      showBanner(I18N[state.lang].fetchError, "error");
    }
  });

  // Auto-load initial agricultural demo location so the dashboard opens live
  document.getElementById("preset-select").value = "parakou_bj";
  analyzeLocation(PRESETS.parakou_bj.lat, PRESETS.parakou_bj.lon, map);
});
