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

const LANGUAGE_CATALOG = Object.freeze([
  {
    code: "en",
    name: "English",
    rtl: false,
    countries: [
      { locale: "en-US", label: "United States (en-US)" },
      { locale: "en-GB", label: "United Kingdom (en-GB)" },
      { locale: "en-NG", label: "Nigeria (en-NG)" },
      { locale: "en-KE", label: "Kenya (en-KE)" },
      { locale: "en-GH", label: "Ghana (en-GH)" },
      { locale: "en-IN", label: "India (en-IN)" },
      { locale: "en-CA", label: "Canada (en-CA)" },
      { locale: "en-AU", label: "Australia (en-AU)" },
    ],
  },
  {
    code: "fr",
    name: "Français",
    rtl: false,
    countries: [
      { locale: "fr-BJ", label: "Bénin (fr-BJ)" },
      { locale: "fr-CI", label: "Côte d'Ivoire (fr-CI)" },
      { locale: "fr-SN", label: "Sénégal (fr-SN)" },
      { locale: "fr-NE", label: "Niger (fr-NE)" },
      { locale: "fr-TG", label: "Togo (fr-TG)" },
      { locale: "fr-BF", label: "Burkina Faso (fr-BF)" },
      { locale: "fr-CM", label: "Cameroun (fr-CM)" },
      { locale: "fr-FR", label: "France (fr-FR)" },
      { locale: "fr-CA", label: "Canada (fr-CA)" },
    ],
  },
  {
    code: "es",
    name: "Español",
    rtl: false,
    countries: [
      { locale: "es-PE", label: "Perú (es-PE)" },
      { locale: "es-MX", label: "México (es-MX)" },
      { locale: "es-CO", label: "Colombia (es-CO)" },
      { locale: "es-AR", label: "Argentina (es-AR)" },
      { locale: "es-ES", label: "España (es-ES)" },
    ],
  },
  {
    code: "pt",
    name: "Português",
    rtl: false,
    countries: [
      { locale: "pt-BR", label: "Brasil (pt-BR)" },
      { locale: "pt-MZ", label: "Moçambique (pt-MZ)" },
      { locale: "pt-AO", label: "Angola (pt-AO)" },
      { locale: "pt-PT", label: "Portugal (pt-PT)" },
    ],
  },
  {
    code: "ar",
    name: "العربية (Arabic)",
    rtl: true,
    countries: [
      { locale: "ar-MA", label: "المغرب · Morocco (ar-MA)" },
      { locale: "ar-EG", label: "مصر · Egypt (ar-EG)" },
      { locale: "ar-TN", label: "تونس · Tunisia (ar-TN)" },
      { locale: "ar-SA", label: "السعودية · Saudi Arabia (ar-SA)" },
    ],
  },
  {
    code: "sw",
    name: "Kiswahili",
    rtl: false,
    countries: [
      { locale: "sw-KE", label: "Kenya (sw-KE)" },
      { locale: "sw-TZ", label: "Tanzania (sw-TZ)" },
    ],
  },
  {
    code: "hi",
    name: "हिन्दी (Hindi)",
    rtl: false,
    countries: [{ locale: "hi-IN", label: "India (hi-IN)" }],
  },
  {
    code: "bn",
    name: "বাংলা (Bengali)",
    rtl: false,
    countries: [
      { locale: "bn-BD", label: "Bangladesh (bn-BD)" },
      { locale: "bn-IN", label: "India (bn-IN)" },
    ],
  },
  {
    code: "ha",
    name: "Hausa",
    rtl: false,
    countries: [
      { locale: "ha-NG", label: "Nigeria (ha-NG)" },
      { locale: "ha-NE", label: "Niger (ha-NE)" },
    ],
  },
  {
    code: "yo",
    name: "Yorùbá",
    rtl: false,
    countries: [
      { locale: "yo-NG", label: "Nigeria (yo-NG)" },
      { locale: "yo-BJ", label: "Bénin (yo-BJ)" },
    ],
  },
  {
    code: "id",
    name: "Bahasa Indonesia",
    rtl: false,
    countries: [{ locale: "id-ID", label: "Indonesia (id-ID)" }],
  },
  {
    code: "vi",
    name: "Tiếng Việt",
    rtl: false,
    countries: [{ locale: "vi-VN", label: "Việt Nam (vi-VN)" }],
  },
  {
    code: "zh",
    name: "中文 (Chinese)",
    rtl: false,
    countries: [
      { locale: "zh-CN", label: "中国大陆 (zh-CN)" },
      { locale: "zh-TW", label: "台灣 (zh-TW)" },
    ],
  },
  {
    code: "de",
    name: "Deutsch",
    rtl: false,
    countries: [
      { locale: "de-DE", label: "Deutschland (de-DE)" },
      { locale: "de-AT", label: "Österreich (de-AT)" },
      { locale: "de-CH", label: "Schweiz (de-CH)" },
    ],
  },
  {
    code: "it",
    name: "Italiano",
    rtl: false,
    countries: [{ locale: "it-IT", label: "Italia (it-IT)" }],
  },
  {
    code: "tr",
    name: "Türkçe",
    rtl: false,
    countries: [{ locale: "tr-TR", label: "Türkiye (tr-TR)" }],
  },
  {
    code: "ru",
    name: "Русский",
    rtl: false,
    countries: [{ locale: "ru-RU", label: "Россия (ru-RU)" }],
  },
  {
    code: "ja",
    name: "日本語",
    rtl: false,
    countries: [{ locale: "ja-JP", label: "日本 (ja-JP)" }],
  },
  {
    code: "ko",
    name: "한국어",
    rtl: false,
    countries: [{ locale: "ko-KR", label: "대한민국 (ko-KR)" }],
  },
]);

const I18N = Object.freeze({
  en: {
    caption: "Global climate risk map for smallholder farmers · open data (Open-Meteo)",
    langLabel: "Language",
    countryLabel: "Country / Accent",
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
    speechUnsupported: "Audio listen mode is not supported by this browser.",
    listenBtn: "🔊 Listen",
    stopBtn: "⏹ Stop",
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
  fr: {
    caption: "Carte mondiale des risques climatiques pour les petits agriculteurs · données ouvertes (Open-Meteo)",
    langLabel: "Langue",
    countryLabel: "Pays / Accent",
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
    speechUnsupported: "Le mode écoute audio n'est pas pris en charge par ce navigateur.",
    listenBtn: "🔊 Écouter",
    stopBtn: "⏹ Arrêter",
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
  es: {
    caption: "Mapa mundial de riesgo climático agrícola · datos abiertos (Open-Meteo)",
    langLabel: "Idioma",
    countryLabel: "País / Acento",
    cityLabel: "Buscar ciudad o pueblo",
    cityPlaceholder: "Ej. Cusco, Lima, México...",
    searchBtn: "Buscar",
    noCityResults: "No se encontraron localidades para esta búsqueda.",
    presetLabel: "Zona de demostración",
    preset_custom: "Personalizado (mapa / coordenadas)",
    preset_parakou_bj: "Parakou, Benín (África Occidental)",
    preset_niamey_ne: "Niamey, Níger (Sahel)",
    preset_nakuru_ke: "Nakuru, Kenia (África Oriental)",
    preset_anantapur_in: "Anantapur, India (Decán)",
    preset_cusco_pe: "Cusco, Perú (Andes)",
    latLabel: "Latitud (-90 a 90)",
    lonLabel: "Longitud (-180 a 180)",
    applyBtn: "Analizar",
    stepMap: "1. Seleccionar ubicación en el mapa",
    stepRisk: "2. Riesgo climático agrícola",
    stepCharts: "3. Tendencias y pronóstico a 7 días",
    emptyPrompt: "Haga clic en el mapa o ingrese coordenadas para analizar el riesgo climático.",
    loading: "Cargando datos meteorológicos...",
    invalidCoords: "Coordenadas inválidas: latitud entre -90 y 90, longitud entre -180 y 180.",
    fetchError: "Datos meteorológicos temporalmente no disponibles.",
    speechUnsupported: "El modo de audio no es compatible con este navegador.",
    listenBtn: "🔊 Escuchar",
    stopBtn: "⏹ Detener",
    riskTitle: (lvl) => `Nivel de riesgo: ${lvl}`,
    riskScore: (s) => `Puntuación: ${s}`,
    risk_Low: "Bajo",
    risk_Medium: "Medio",
    risk_High: "Alto",
    mRain: "Lluvia, últimos 30 días",
    mNormal: "Normal local (10 años)",
    mDry: "Racha seca más larga",
    mHeat: "Días de calor (≥ 35 °C)",
    mHeavy: "Lluvia intensa (≥ 20 mm)",
    vsNormal: "vs normal",
    daysUnit: "d",
    na: "n/d",
    adviceHeading: "Consejos indicativos de cultivo",
    disclaimer: "Orientación preliminar: valide las decisiones con expertos agrónomos locales.",
    exportBtn: "Descargar informe (CSV)",
    chartRain: "Lluvia diaria (mm): 30 días y pronóstico 7 días",
    chartTemp: "Temperatura diaria (°C): máx y mín",
    forecastSummary: (rain, tmax) => `Próximos 7 días: ~${rain} mm de lluvia esperados, temperatura máxima ${tmax}.`,
    rainLegend: "Lluvia (mm)",
    tmaxLegend: "Tmax (°C)",
    tminLegend: "Tmin (°C)",
    rain_far_below_normal: "La lluvia está muy por debajo de lo normal (riesgo de sequía).",
    rain_below_normal: "La lluvia está por debajo de lo normal.",
    rain_far_above_normal: "La lluvia supera ampliamente lo normal (riesgo de inundación).",
    dry_spell_long: (d) => `Sequía prolongada: ${d} días seguidos sin lluvia significativa.`,
    dry_spell_moderate: (d) => `Período seco de ${d} días consecutivos.`,
    heat_days_high: (d) => `${d} días de estrés térmico (Tmax ≥ 35 °C).`,
    heat_days_moderate: (d) => `${d} días de estrés térmico.`,
    heavy_rain_high: (d) => `${d} días de lluvia intensa (≥ 20 mm).`,
    heavy_rain_moderate: (d) => `${d} día(s) de lluvia intensa.`,
    no_anomaly: "Sin anomalías climáticas significativas en los últimos 30 días.",
    zone_unknown: "Datos de temperatura incompletos; siga la guía estacional local.",
    zone_hot_dry: "Zona cálida y seca: sorgo, mijo o caupí tolerantes a la sequía.",
    zone_warm: "Zona cálida: maíz, yuca, ñame, maní o arroz con agua disponible.",
    zone_mild: "Zona templada: maíz, frijol, papa y hortalizas.",
    zone_cool: "Zona fresca: trigo, cebada, papa y guisantes.",
    timing_high: "Riesgo alto: retrase la siembra si es posible y use variedades de ciclo corto.",
    timing_medium: "Riesgo medio: siembre con precaución y mantenga reserva de semillas.",
    timing_low: "Condiciones normales: siga el calendario agrícola habitual.",
    action_dry_spell: "Acolche el suelo y priorice el riego para las plántulas.",
    action_heavy_rain: "Revise el drenaje para evitar erosión y encharcamiento.",
  },
  pt: {
    caption: "Mapa global de risco climático para agricultores · dados abertos (Open-Meteo)",
    langLabel: "Idioma",
    countryLabel: "País / Sotaque",
    cityLabel: "Pesquisar cidade / vila",
    cityPlaceholder: "Ex. Maputo, Brasília, Luanda...",
    searchBtn: "Buscar",
    noCityResults: "Nenhuma localidade encontrada.",
    presetLabel: "Região de demonstração",
    preset_custom: "Personalizado",
    preset_parakou_bj: "Parakou, Benim",
    preset_niamey_ne: "Niamey, Níger",
    preset_nakuru_ke: "Nakuru, Quênia",
    preset_anantapur_in: "Anantapur, Índia",
    preset_cusco_pe: "Cusco, Peru",
    latLabel: "Latitude (-90 a 90)",
    lonLabel: "Longitude (-180 a 180)",
    applyBtn: "Analisar",
    stepMap: "1. Selecione um local no mapa",
    stepRisk: "2. Risco climático agrícola",
    stepCharts: "3. Tendências e previsão para 7 dias",
    emptyPrompt: "Clique no mapa ou escolha uma região para analisar o risco climático.",
    loading: "Carregando dados meteorológicos...",
    invalidCoords: "Coordenadas inválidas.",
    fetchError: "Dados meteorológicos temporariamente indisponíveis.",
    speechUnsupported: "O modo de áudio não é suportado neste navegador.",
    listenBtn: "🔊 Ouvir",
    stopBtn: "⏹ Parar",
    riskTitle: (lvl) => `Nível de risco: ${lvl}`,
    riskScore: (s) => `Pontuação: ${s}`,
    risk_Low: "Baixo",
    risk_Medium: "Médio",
    risk_High: "Alto",
    mRain: "Chuva, últimos 30 dias",
    mNormal: "Média local (10 anos)",
    mDry: "Maior período seco",
    mHeat: "Dias de calor (≥ 35 °C)",
    mHeavy: "Chuva forte (≥ 20 mm)",
    vsNormal: "vs média",
    daysUnit: "d",
    na: "n/d",
    adviceHeading: "Recomendações indicativas",
    disclaimer: "Apenas orientação indicativa: valide com agrônomos locais.",
    exportBtn: "Baixar relatório (CSV)",
    chartRain: "Chuva diária (mm): últimos 30 dias e próximos 7 dias",
    chartTemp: "Temperatura diária (°C): máx e mín",
    forecastSummary: (rain, tmax) => `Próximos 7 dias: ~${rain} mm de chuva previstos, máxima ${tmax}.`,
    rainLegend: "Chuva (mm)",
    tmaxLegend: "Tmax (°C)",
    tminLegend: "Tmin (°C)",
    rain_far_below_normal: "Chuva muito abaixo da média local (risco de seca).",
    rain_below_normal: "Chuva abaixo da média local.",
    rain_far_above_normal: "Chuva muito acima da média local (risco de cheia).",
    dry_spell_long: (d) => `Seca prolongada: ${d} dias seguidos sem chuva significativa.`,
    dry_spell_moderate: (d) => `Período seco de ${d} dias consecutivos.`,
    heat_days_high: (d) => `${d} dias de estresse térmico (Tmax ≥ 35 °C).`,
    heat_days_moderate: (d) => `${d} dias de estresse térmico.`,
    heavy_rain_high: (d) => `${d} dias de chuva forte (≥ 20 mm).`,
    heavy_rain_moderate: (d) => `${d} dia(s) de chuva forte.`,
    no_anomaly: "Nenhuma anomalia climática significativa nos últimos 30 dias.",
    zone_unknown: "Dados de temperatura incompletos.",
    zone_hot_dry: "Zona quente e seca: sorgo, milheto e feijão-caupi.",
    zone_warm: "Zona quente: milho, mandioca, inhame, amendoim ou arroz.",
    zone_mild: "Zona amena: milho, feijão, batata e hortaliças.",
    zone_cool: "Zona fria: trigo, cevada, batata e ervilha.",
    timing_high: "Risco alto: adie o plantio se possível e use variedades de ciclo curto.",
    timing_medium: "Risco médio: plante com cautela e reserve sementes.",
    timing_low: "Condições normais: siga o calendário agrícola local.",
    action_dry_spell: "Cubra o solo com palhada e priorize a irrigação das mudas.",
    action_heavy_rain: "Verifique a drenagem para evitar erosão e alagamento.",
  },
  ar: {
    caption: "خريطة المخاطر المناخية العالمية لصغار المزارعين · بيانات مفتوحة (Open-Meteo)",
    langLabel: "اللغة",
    countryLabel: "البلد / اللهجة",
    cityLabel: "ابحث عن مدينة أو قرية",
    cityPlaceholder: "مثال: مراكش، القاهرة، تونس...",
    searchBtn: "بحث",
    noCityResults: "لم يتم العثور على أي موقع.",
    presetLabel: "منطقة تجريبية",
    preset_custom: "مخصص",
    preset_parakou_bj: "باراكو، بنين",
    preset_niamey_ne: "نيامي، النيجر",
    preset_nakuru_ke: "ناكورو، كينيا",
    preset_anantapur_in: "أنانتابور، الهند",
    preset_cusco_pe: "كوسكو، بيرو",
    latLabel: "خط العرض (-90 إلى 90)",
    lonLabel: "خط الطول (-180 إلى 180)",
    applyBtn: "تحليل",
    stepMap: "1. اختر موقعا على الخريطة",
    stepRisk: "2. المخاطر المناخية الزراعية",
    stepCharts: "3. الاتجاهات وتوقعات 7 أيام",
    emptyPrompt: "انقر على الخريطة أو ابحث عن مدينة لتحليل المخاطر المناخية.",
    loading: "جاري تحميل بيانات الطقس...",
    invalidCoords: "إحداثيات غير صالحة.",
    fetchError: "بيانات الطقس غير متوفرة مؤقتا.",
    speechUnsupported: "الاستماع الصوتي غير مدعوم في هذا المتصفح.",
    listenBtn: "🔊 استماع",
    stopBtn: "⏹ إيقاف",
    riskTitle: (lvl) => `مستوى المخاطر: ${lvl}`,
    riskScore: (s) => `درجة المخاطر: ${s}`,
    risk_Low: "منخفض",
    risk_Medium: "متوسط",
    risk_High: "مرتفع",
    mRain: "الأمطار، آخر 30 يوما",
    mNormal: "المعدل المحلي (10 سنوات)",
    mDry: "أطول فترة جفاف",
    mHeat: "أيام الحر (≥ 35 °C)",
    mHeavy: "أمطار غزيرة (≥ 20 mm)",
    vsNormal: "مقارنة بالمعدل",
    daysUnit: "ي",
    na: "غ/م",
    adviceHeading: "إرشادات زراعية استرشادية",
    disclaimer: "إرشادات أولية فقط: يرجى التحقق مع خبراء الزراعة المحليين.",
    exportBtn: "تنزيل التقرير (CSV)",
    chartRain: "الأمطار اليومية (مم): آخر 30 يوما وتوقعات 7 أيام",
    chartTemp: "درجات الحرارة اليومية (°C): العظمى والصغرى",
    forecastSummary: (rain, tmax) => `الأيام السبعة القادمة: أمطار متوقعة ~${rain} مم، درجة حرارة قصوى ${tmax}.`,
    rainLegend: "المطر (مم)",
    tmaxLegend: "العظمى (°C)",
    tminLegend: "الصغرى (°C)",
    rain_far_below_normal: "الأمطار أقل بكثير من المعدل المحلي (خطر الجفاف).",
    rain_below_normal: "الأمطار أقل من المعدل المحلي.",
    rain_far_above_normal: "الأمطار أعلى بكثير من المعدل المحلي (خطر الفيضان).",
    dry_spell_long: (d) => `فترة جفاف طويلة: ${d} يوما متتاليا دون أمطار كافية.`,
    dry_spell_moderate: (d) => `فترة جفاف لمدة ${d} أيام متتالية.`,
    heat_days_high: (d) => `${d} يوما من الإجهاد الحراري (≥ 35 °C).`,
    heat_days_moderate: (d) => `${d} أيام من الإجهاد الحراري.`,
    heavy_rain_high: (d) => `${d} أيام من الأمطار الغزيرة (≥ 20 mm).`,
    heavy_rain_moderate: (d) => `${d} يوم من الأمطار الغزيرة.`,
    no_anomaly: "لم يتم رصد شذوذ مناخي كبير خلال آخر 30 يوما.",
    zone_unknown: "بيانات الحرارة غير مكتملة.",
    zone_hot_dry: "منطقة حارة جافة: الذرة الرفيعة والدخن واللوبيا.",
    zone_warm: "منطقة دافئة: الذرة والكسافا والفول السوداني أو الأرز.",
    zone_mild: "منطقة معتدلة: الذرة والفاصوليا والبطاطس والخضروات.",
    zone_cool: "منطقة باردة: القمح والشعير والبطاطس والبازلاء.",
    timing_high: "مخاطر مرتفعة: أخر الزراعة إن أمكن واختر أصنافا قصيرة الدورة.",
    timing_medium: "مخاطر متوسطة: ازرع بحذر واحتفظ باحتياطي بذور.",
    timing_low: "الظروف طبيعية: اتبع التقويم الزراعي المعتاد.",
    action_dry_spell: "غط التربة وأعط الأولوية لري الشتلات.",
    action_heavy_rain: "تحقق من تصريف المياه لتقليل التعرية.",
  },
  sw: {
    caption: "Ramani ya hatari za hali ya hewa kwa wakulima wadogo · Open-Meteo",
    langLabel: "Lugha",
    countryLabel: "Nchi / Lahaja",
    cityLabel: "Tafuta mji au kijiji",
    cityPlaceholder: "Mf. Nakuru, Arusha, Nairobi...",
    searchBtn: "Tafuta",
    noCityResults: "Hakuna eneo lililopatikana.",
    presetLabel: "Eneo la mfano",
    preset_custom: "Maalum",
    preset_parakou_bj: "Parakou, Benin",
    preset_niamey_ne: "Niamey, Niger",
    preset_nakuru_ke: "Nakuru, Kenya",
    preset_anantapur_in: "Anantapur, India",
    preset_cusco_pe: "Cusco, Peru",
    latLabel: "Latitudo (-90 hadi 90)",
    lonLabel: "Longitudo (-180 hadi 180)",
    applyBtn: "Changanua",
    stepMap: "1. Chagua eneo kwenye ramani",
    stepRisk: "2. Hatari ya hali ya hewa",
    stepCharts: "3. Mwelekeo wa siku 30 & siku 7 zijazo",
    emptyPrompt: "Bofya ramani au tafuta mji ili kuona hatari ya hali ya hewa.",
    loading: "Inapakia data ya hali ya hewa...",
    invalidCoords: "Kuratibu si sahihi.",
    fetchError: "Data ya hali ya hewa haipatikani kwa sasa.",
    speechUnsupported: "Kivinjari hiki hakiauni usomaji wa sauti.",
    listenBtn: "🔊 Sikiliza",
    stopBtn: "⏹ Simamisha",
    riskTitle: (lvl) => `Kiwango cha hatari: ${lvl}`,
    riskScore: (s) => `Alama: ${s}`,
    risk_Low: "Chini",
    risk_Medium: "Wastani",
    risk_High: "Juu",
    mRain: "Mvua, siku 30",
    mNormal: "Wastani (miaka 10)",
    mDry: "Ukame mrefu zaidi",
    mHeat: "Siku za joto (≥ 35 °C)",
    mHeavy: "Mvua kubwa (≥ 20 mm)",
    vsNormal: "vs wastani",
    daysUnit: "s",
    na: "h/p",
    adviceHeading: "Ushauri wa mazao na upandaji",
    disclaimer: "Mwongozo wa awali pekee: thibitisha na wataalamu wa kilimo.",
    exportBtn: "Pakua ripoti (CSV)",
    chartRain: "Mvua ya kila siku (mm)",
    chartTemp: "Joto la kila siku (°C)",
    forecastSummary: (rain, tmax) => `Siku 7 zijazo: ~${rain} mm za mvua, joto la juu ${tmax}.`,
    rainLegend: "Mvua (mm)",
    tmaxLegend: "Juu (°C)",
    tminLegend: "Chini (°C)",
    rain_far_below_normal: "Mvua iko chini sana ya wastani (hatari ya ukame).",
    rain_below_normal: "Mvua iko chini ya wastani.",
    rain_far_above_normal: "Mvua iko juu sana ya wastani (hatari ya mafuriko).",
    dry_spell_long: (d) => `Ukame mrefu: siku ${d} mfululizo bila mvua ya kutosha.`,
    dry_spell_moderate: (d) => `Kipindi kikavu cha siku ${d} mfululizo.`,
    heat_days_high: (d) => `Siku ${d} za joto kali (≥ 35 °C).`,
    heat_days_moderate: (d) => `Siku ${d} za joto kali.`,
    heavy_rain_high: (d) => `Siku ${d} za mvua kubwa (≥ 20 mm).`,
    heavy_rain_moderate: (d) => `Siku ${d} za mvua kubwa.`,
    no_anomaly: "Hakuna mabadiliko makubwa katika siku 30 zilizopita.",
    zone_unknown: "Data ya joto haijakamilika.",
    zone_hot_dry: "Eneo la joto na ukame: mtama, uwele na kunde.",
    zone_warm: "Eneo la joto: mahindi, muhogo, karanga au mpunga.",
    zone_mild: "Eneo la wastani: mahindi, maharagwe, viazi na mboga.",
    zone_cool: "Eneo la baridi: ngano, shayiri, viazi na njegere.",
    timing_high: "Hatari kubwa: chelewesha upandaji na chagua mbegu za muda mfupi.",
    timing_medium: "Hatari ya wastani: panda kwa tahadhari na weka akiba ya mbegu.",
    timing_low: "Hali ya kawaida: fuata kalenda ya upandaji.",
    action_dry_spell: "Weka matandazo na mwagilia miche michanga.",
    action_heavy_rain: "Kagua mifereji ya maji shambani.",
  },
  hi: {
    caption: "छोटे किसानों के लिए वैश्विक जलवायु जोखिम मानचित्र · Open-Meteo",
    langLabel: "भाषा",
    countryLabel: "देश / उच्चारण",
    cityLabel: "शहर या गाँव खोजें",
    cityPlaceholder: "जैसे: Anantapur, Delhi, Pune...",
    searchBtn: "खोजें",
    noCityResults: "कोई स्थान नहीं मिला।",
    presetLabel: "डेमो क्षेत्र",
    preset_custom: "कस्टम",
    preset_parakou_bj: "पाराकौ, बेनिन",
    preset_niamey_ne: "नियामी, नाइजर",
    preset_nakuru_ke: "नाकुरी, केन्या",
    preset_anantapur_in: "अनंतपुर, भारत",
    preset_cusco_pe: "कुस्को, पेरू",
    latLabel: "अक्षांश (-90 से 90)",
    lonLabel: "देशांतर (-180 से 180)",
    applyBtn: "विश्लेषण",
    stepMap: "1. मानचित्र पर स्थान चुनें",
    stepRisk: "2. कृषि जलवायु जोखिम",
    stepCharts: "3. मौसम रुझान व 7-दिन का पूर्वानुमान",
    emptyPrompt: "मानचित्र पर क्लिक करें या शहर खोजें।",
    loading: "मौसम डेटा लोड हो रहा है...",
    invalidCoords: "अमान्य निर्देशांक।",
    fetchError: "मौसम डेटा अस्थायी रूप से अनुपलब्ध है।",
    speechUnsupported: "इस ब्राउज़र में ऑडियो मोड समर्थित नहीं है।",
    listenBtn: "🔊 सुनें",
    stopBtn: "⏹ रोकें",
    riskTitle: (lvl) => `जोखिम स्तर: ${lvl}`,
    riskScore: (s) => `स्कोर: ${s}`,
    risk_Low: "कम",
    risk_Medium: "मध्यम",
    risk_High: "उच्च",
    mRain: "वर्षा (30 दिन)",
    mNormal: "सामान्य (10 वर्ष)",
    mDry: "सबसे लंबा सूखा दौर",
    mHeat: "गर्म दिन (≥ 35 °C)",
    mHeavy: "भारी वर्षा (≥ 20 mm)",
    vsNormal: "सामान्य से",
    daysUnit: "दिन",
    na: "उपलब्ध नहीं",
    adviceHeading: "सांकेतिक फसल सलाह",
    disclaimer: "केवल सांकेतिक मार्गदर्शन: स्थानीय कृषि विशेषज्ञों से पुष्टि करें।",
    exportBtn: "रिपोर्ट डाउनलोड करें (CSV)",
    chartRain: "दैनिक वर्षा (mm)",
    chartTemp: "दैनिक तापमान (°C)",
    forecastSummary: (rain, tmax) => `अगले 7 दिन: ~${rain} mm वर्षा अनुमानित, अधिकतम तापमान ${tmax}।`,
    rainLegend: "वर्षा (mm)",
    tmaxLegend: "अधिकतम (°C)",
    tminLegend: "न्यूनतम (°C)",
    rain_far_below_normal: "वर्षा सामान्य से काफी कम है (सूखे का जोखिम)।",
    rain_below_normal: "वर्षा सामान्य से कम है।",
    rain_far_above_normal: "वर्षा सामान्य से काफी अधिक है (बाढ़ जोखिम)।",
    dry_spell_long: (d) => `लंबा सूखा दौर: लगातार ${d} दिन वर्षा नहीं।`,
    dry_spell_moderate: (d) => `${d} दिनों का सूखा दौर।`,
    heat_days_high: (d) => `${d} अत्यधिक गर्मी के दिन (≥ 35 °C)।`,
    heat_days_moderate: (d) => `${d} गर्मी के दिन।`,
    heavy_rain_high: (d) => `${d} भारी वर्षा के दिन (≥ 20 mm)।`,
    heavy_rain_moderate: (d) => `${d} भारी वर्षा का दिन।`,
    no_anomaly: "पिछले 30 दिनों में कोई बड़ी असामान्यता नहीं।",
    zone_unknown: "तापमान डेटा अधूरा है।",
    zone_hot_dry: "गर्म व शुष्क क्षेत्र: ज्वार, बाजरा, लोबिया।",
    zone_warm: "गर्म क्षेत्र: मक्का, कसावा, मूंगफली या धान।",
    zone_mild: "सौम्य क्षेत्र: मक्का, बीन्स, आलू, सब्जियां।",
    zone_cool: "ठंडा क्षेत्र: गेहूं, जौ, आलू, मटर।",
    timing_high: "उच्च जोखिम: बुवाई टालें और कम अवधि की किस्में चुनें।",
    timing_medium: "मध्यम जोखिम: सावधानी से बुवाई करें और बीज सुरक्षित रखें।",
    timing_low: "सामान्य स्थिति: स्थानीय कैलेंडर का पालन करें।",
    action_dry_spell: "पलवार डालें और सिंचाई को प्राथमिकता दें।",
    action_heavy_rain: "जल निकासी की जांच करें।",
  },
  de: {
    caption: "Globale Klimarisikokarte für Kleinbauern · Offene Daten (Open-Meteo)",
    langLabel: "Sprache",
    countryLabel: "Land / Region",
    cityLabel: "Stadt oder Dorf suchen",
    cityPlaceholder: "z. B. Berlin, Wien, Zürich...",
    searchBtn: "Suchen",
    noCityResults: "Kein passender Ort gefunden.",
    presetLabel: "Demo-Region",
    preset_custom: "Benutzerdefiniert",
    preset_parakou_bj: "Parakou, Benin",
    preset_niamey_ne: "Niamey, Niger",
    preset_nakuru_ke: "Nakuru, Kenia",
    preset_anantapur_in: "Anantapur, Indien",
    preset_cusco_pe: "Cusco, Peru",
    latLabel: "Breitengrad (-90 bis 90)",
    lonLabel: "Längengrad (-180 bis 180)",
    applyBtn: "Analysieren",
    stepMap: "1. Standort auf der Karte wählen",
    stepRisk: "2. Klimarisiko für die Landwirtschaft",
    stepCharts: "3. Wettertrends & 7-Tage-Ausblick",
    emptyPrompt: "Klicken Sie auf die Karte oder suchen Sie einen Ort.",
    loading: "Wetterdaten werden geladen...",
    invalidCoords: "Ungültige Koordinaten.",
    fetchError: "Wetterdaten vorübergehend nicht verfügbar.",
    speechUnsupported: "Sprachausgabe wird in diesem Browser nicht unterstützt.",
    listenBtn: "🔊 Anhören",
    stopBtn: "⏹ Stoppen",
    riskTitle: (lvl) => `Risikostufe: ${lvl}`,
    riskScore: (s) => `Punktzahl: ${s}`,
    risk_Low: "Niedrig",
    risk_Medium: "Mittel",
    risk_High: "Hoch",
    mRain: "Regen (30 Tage)",
    mNormal: "10-Jahres-Mittel",
    mDry: "Längste Trockenperiode",
    mHeat: "Hitzetage (≥ 35 °C)",
    mHeavy: "Starkregentage (≥ 20 mm)",
    vsNormal: "vs Mittel",
    daysUnit: "T",
    na: "k. A.",
    adviceHeading: "Anbau- & Aussaathinweise",
    disclaimer: "Nur Richtwerte: Bitte mit lokalen Agrarexperten abstimmen.",
    exportBtn: "Bericht herunterladen (CSV)",
    chartRain: "Täglicher Niederschlag (mm)",
    chartTemp: "Tagestemperatur (°C)",
    forecastSummary: (rain, tmax) => `Nächste 7 Tage: ~${rain} mm Regen erwartet, Höchsttemperatur ${tmax}.`,
    rainLegend: "Regen (mm)",
    tmaxLegend: "Tmax (°C)",
    tminLegend: "Tmin (°C)",
    rain_far_below_normal: "Niederschlag deutlich unter dem Mittel (Dürregefahr).",
    rain_below_normal: "Niederschlag unter dem lokalen Mittel.",
    rain_far_above_normal: "Niederschlag deutlich über dem Mittel (Hochwassergefahr).",
    dry_spell_long: (d) => `Lange Trockenperiode: ${d} Tage ohne nennenswerten Regen.`,
    dry_spell_moderate: (d) => `Trockenperiode von ${d} Tagen.`,
    heat_days_high: (d) => `${d} Hitzestresstage (≥ 35 °C).`,
    heat_days_moderate: (d) => `${d} Hitzestresstage.`,
    heavy_rain_high: (d) => `${d} Starkregentage (≥ 20 mm).`,
    heavy_rain_moderate: (d) => `${d} Starkregentag(e).`,
    no_anomaly: "Keine signifikante Klimaanomalie in den letzten 30 Tagen.",
    zone_unknown: "Temperaturdaten unvollständig.",
    zone_hot_dry: "Heiße, trockene Zone: Sorghum, Hirse, Augenbohne.",
    zone_warm: "Warme Zone: Mais, Maniok, Erdnuss oder Reis.",
    zone_mild: "Milde Zone: Mais, Bohnen, Kartoffeln, Gemüse.",
    zone_cool: "Kühle Zone: Weizen, Gerste, Kartoffeln, Erbsen.",
    timing_high: "Hohes Risiko: Aussaat verschieben und kurzzyklische Sorten wählen.",
    timing_medium: "Mittleres Risiko: vorsichtig aussäen und Saatgutreserve halten.",
    timing_low: "Normale Bedingungen: üblichen Aussaatkalender nutzen.",
    action_dry_spell: "Mulchen und Bewässerung für Jungpflanzen priorisieren.",
    action_heavy_rain: "Entwässerung gegen Erosion prüfen.",
  },
});

const EXTRA_LANG_OVERRIDES = Object.freeze({
  bn: {
    langLabel: "ভাষা",
    countryLabel: "দেশ / অঞ্চল",
    cityLabel: "শহর বা গ্রাম খুঁজুন",
    searchBtn: "খুঁজুন",
    applyBtn: "বিশ্লেষণ",
    listenBtn: "🔊 শুনুন",
    stopBtn: "⏹ থামুন",
    risk_Low: "কম",
    risk_Medium: "মাঝারি",
    risk_High: "বেশি",
    riskTitle: (lvl) => `ঝুঁকির স্তর: ${lvl}`,
    riskScore: (s) => `ঝুঁকি স্কোর: ${s}`,
  },
  ha: {
    langLabel: "Harshe",
    countryLabel: "Ƙasa / Yanki",
    cityLabel: "Nemi gari ko ƙauye",
    searchBtn: "Nema",
    applyBtn: "Bincika",
    listenBtn: "🔊 Saurara",
    stopBtn: "⏹ Tsaya",
    risk_Low: "Ƙarami",
    risk_Medium: "Matsakaici",
    risk_High: "Babba",
    riskTitle: (lvl) => `Matsayin haɗari: ${lvl}`,
    riskScore: (s) => `Maki: ${s}`,
  },
  yo: {
    langLabel: "Èdè",
    countryLabel: "Orílẹ̀-èdè / Ẹkùn",
    cityLabel: "Wá ìlú tàbí abúlé",
    searchBtn: "Wá",
    applyBtn: "Ṣàyẹ̀wò",
    listenBtn: "🔊 Gbọ́",
    stopBtn: "⏹ Dúró",
    risk_Low: "Kéré",
    risk_Medium: "Àárín",
    risk_High: "Gíga",
    riskTitle: (lvl) => `Ìpele ewu: ${lvl}`,
    riskScore: (s) => `Àmì ewu: ${s}`,
  },
  id: {
    langLabel: "Bahasa",
    countryLabel: "Negara / Wilayah",
    cityLabel: "Cari kota atau desa",
    searchBtn: "Cari",
    applyBtn: "Analisis",
    listenBtn: "🔊 Dengarkan",
    stopBtn: "⏹ Hentikan",
    risk_Low: "Rendah",
    risk_Medium: "Sedang",
    risk_High: "Tinggi",
    riskTitle: (lvl) => `Tingkat risiko: ${lvl}`,
    riskScore: (s) => `Skor: ${s}`,
  },
  vi: {
    langLabel: "Ngôn ngữ",
    countryLabel: "Quốc gia / Vùng",
    cityLabel: "Tìm thành phố hoặc làng",
    searchBtn: "Tìm",
    applyBtn: "Phân tích",
    listenBtn: "🔊 Nghe",
    stopBtn: "⏹ Dừng",
    risk_Low: "Thấp",
    risk_Medium: "Trung bình",
    risk_High: "Cao",
    riskTitle: (lvl) => `Mức độ rủi ro: ${lvl}`,
    riskScore: (s) => `Điểm rủi ro: ${s}`,
  },
  zh: {
    langLabel: "语言",
    countryLabel: "国家 / 地区",
    cityLabel: "搜索城市或村庄",
    searchBtn: "搜索",
    applyBtn: "分析",
    listenBtn: "🔊 语音播报",
    stopBtn: "⏹ 停止",
    risk_Low: "低",
    risk_Medium: "中",
    risk_High: "高",
    riskTitle: (lvl) => `风险等级：${lvl}`,
    riskScore: (s) => `风险评分：${s}`,
  },
  it: {
    langLabel: "Lingua",
    countryLabel: "Paese / Accento",
    cityLabel: "Cerca città o paese",
    searchBtn: "Cerca",
    applyBtn: "Analizza",
    listenBtn: "🔊 Ascolta",
    stopBtn: "⏹ Ferma",
    risk_Low: "Basso",
    risk_Medium: "Medio",
    risk_High: "Alto",
    riskTitle: (lvl) => `Livello di rischio: ${lvl}`,
    riskScore: (s) => `Punteggio: ${s}`,
  },
  tr: {
    langLabel: "Dil",
    countryLabel: "Ülke / Bölge",
    cityLabel: "Şehir veya köy ara",
    searchBtn: "Ara",
    applyBtn: "Analiz et",
    listenBtn: "🔊 Dinle",
    stopBtn: "⏹ Durdur",
    risk_Low: "Düşük",
    risk_Medium: "Orta",
    risk_High: "Yüksek",
    riskTitle: (lvl) => `Risk seviyesi: ${lvl}`,
    riskScore: (s) => `Risk puanı: ${s}`,
  },
  ru: {
    langLabel: "Язык",
    countryLabel: "Страна / Регион",
    cityLabel: "Поиск города или села",
    searchBtn: "Найти",
    applyBtn: "Анализ",
    listenBtn: "🔊 Слушать",
    stopBtn: "⏹ Стоп",
    risk_Low: "Низкий",
    risk_Medium: "Средний",
    risk_High: "Высокий",
    riskTitle: (lvl) => `Уровень риска: ${lvl}`,
    riskScore: (s) => `Оценка риска: ${s}`,
  },
  ja: {
    langLabel: "言語",
    countryLabel: "国・地域",
    cityLabel: "都市・村を検索",
    searchBtn: "検索",
    applyBtn: "分析",
    listenBtn: "🔊 音声で聞く",
    stopBtn: "⏹ 停止",
    risk_Low: "低",
    risk_Medium: "中",
    risk_High: "高",
    riskTitle: (lvl) => `リスクレベル: ${lvl}`,
    riskScore: (s) => `スコア: ${s}`,
  },
  ko: {
    langLabel: "언어",
    countryLabel: "국가 / 지역",
    cityLabel: "도시 또는 마을 검색",
    searchBtn: "검색",
    applyBtn: "분석",
    listenBtn: "🔊 듣기",
    stopBtn: "⏹ 중지",
    risk_Low: "낮음",
    risk_Medium: "보통",
    risk_High: "높음",
    riskTitle: (lvl) => `위험 수준: ${lvl}`,
    riskScore: (s) => `위험 점수: ${s}`,
  },
});

const state = {
  lang: "en",
  locale: "en-US",
  point: null,
  lastData: null,
  marker: null,
  rainChart: null,
  tempChart: null,
  speaking: false,
};

function getDict(lang = state.lang) {
  if (I18N[lang]) return I18N[lang];
  if (EXTRA_LANG_OVERRIDES[lang]) return { ...I18N.en, ...EXTRA_LANG_OVERRIDES[lang] };
  return I18N.en;
}

function getLangEntry(langCode) {
  return LANGUAGE_CATALOG.find((item) => item.code === langCode) || LANGUAGE_CATALOG[0];
}

function populateLanguageSelectors() {
  const langSelect = document.getElementById("lang-select");
  langSelect.textContent = "";
  for (const item of LANGUAGE_CATALOG) {
    const opt = document.createElement("option");
    opt.value = item.code;
    opt.textContent = item.name;
    langSelect.appendChild(opt);
  }
  langSelect.value = state.lang;
  populateCountrySelector();
}

function populateCountrySelector() {
  const countrySelect = document.getElementById("country-select");
  const entry = getLangEntry(state.lang);
  countrySelect.textContent = "";
  for (const country of entry.countries) {
    const opt = document.createElement("option");
    opt.value = country.locale;
    opt.textContent = country.label;
    countrySelect.appendChild(opt);
  }
  const hasCurrent = entry.countries.some((c) => c.locale === state.locale);
  state.locale = hasCurrent ? state.locale : entry.countries[0].locale;
  countrySelect.value = state.locale;
}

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

function stopSpeech() {
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
  state.speaking = false;
  updateListenButton();
}

function updateListenButton() {
  const dict = getDict();
  const btn = document.getElementById("listen-btn");
  btn.textContent = state.speaking ? dict.stopBtn : dict.listenBtn;
  btn.setAttribute("aria-pressed", state.speaking ? "true" : "false");
  btn.classList.toggle("speaking", state.speaking);
}

function buildSpokenSummary() {
  const dict = getDict();
  const { ind, risk } = state.lastData;
  const reasons = risk.reasons.map((r) => {
    const entry = dict[r.code];
    return typeof entry === "function" ? entry(r.arg) : entry;
  });
  const advice = generateCropAdvice(ind, risk.level).map((code) => dict[code]);
  const tmaxStr = Number.isFinite(ind.forecastTmax) ? `${Math.round(ind.forecastTmax)} °C` : dict.na;

  return [
    dict.riskTitle(dict[`risk_${risk.level}`]),
    dict.riskScore(risk.score),
    ...reasons,
    `${dict.mRain}: ${Math.round(ind.rainTotal)} mm.`,
    `${dict.mDry}: ${ind.drySpell} ${dict.daysUnit}.`,
    `${dict.mHeat}: ${ind.heatDays}.`,
    `${dict.mHeavy}: ${ind.heavyDays}.`,
    dict.forecastSummary(Math.round(ind.forecastRain), tmaxStr),
    dict.adviceHeading,
    ...advice,
    dict.disclaimer,
  ].join(" ");
}

function toggleListenMode() {
  if (!state.lastData) return;
  if (state.speaking) {
    stopSpeech();
    return;
  }
  if (!("speechSynthesis" in window)) {
    showBanner(getDict().speechUnsupported, "error");
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(buildSpokenSummary());
  utterance.lang = state.locale;

  const voices = window.speechSynthesis.getVoices();
  const exactVoice = voices.find((v) => v.lang.toLowerCase() === state.locale.toLowerCase());
  const baseVoice = voices.find((v) => v.lang.toLowerCase().startsWith(state.lang.toLowerCase()));
  if (exactVoice || baseVoice) utterance.voice = exactVoice || baseVoice;

  utterance.onend = () => {
    state.speaking = false;
    updateListenButton();
  };
  utterance.onerror = () => {
    state.speaking = false;
    updateListenButton();
  };

  state.speaking = true;
  updateListenButton();
  window.speechSynthesis.speak(utterance);
}

function applyStaticLabels() {
  const dict = getDict();
  const entry = getLangEntry(state.lang);
  document.documentElement.lang = state.locale;
  document.documentElement.dir = entry.rtl ? "rtl" : "ltr";

  document.getElementById("app-caption").textContent = dict.caption;
  document.getElementById("lang-label").textContent = dict.langLabel;
  document.getElementById("country-label").textContent = dict.countryLabel;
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
  updateListenButton();

  const presetSelect = document.getElementById("preset-select");
  for (const option of presetSelect.options) {
    option.textContent = dict[`preset_${option.value}`];
  }
}

function renderResults() {
  if (!state.lastData || !state.point) return;
  const dict = getDict();
  const { ind, risk } = state.lastData;

  document.getElementById("empty-state").classList.add("hidden");
  document.getElementById("risk-panel").classList.remove("hidden");
  document.getElementById("charts-section").classList.remove("hidden");
  document.getElementById("listen-btn").classList.remove("hidden");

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
  const dict = getDict();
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

async function analyzeLocation(lat, lon, mapInstance, placeLabel = "", zoomLevel = 6) {
  stopSpeech();
  const dict = getDict();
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
  if (placeLabel) {
    const popupEl = document.createElement("span");
    popupEl.textContent = placeLabel;
    state.marker.bindPopup(popupEl).openPopup();
  } else {
    state.marker.closePopup();
  }
  mapInstance.setView([coords.lat, coords.lon], Math.max(mapInstance.getZoom(), zoomLevel));

  showBanner(dict.loading, "info");
  try {
    const { rows, todayStr, normalMm } = await fetchWeatherAndNormal(coords.lat, coords.lon);
    const ind = computeIndicators(rows, todayStr, normalMm);
    const risk = assessRisk(ind);
    state.lastData = { ind, risk };
    hideBanner();
    renderResults();
  } catch (_err) {
    showBanner(getDict().fetchError, "error");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  populateLanguageSelectors();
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
    stopSpeech();
    state.lang = evt.target.value;
    populateCountrySelector();
    applyStaticLabels();
    renderResults();
  });

  document.getElementById("country-select").addEventListener("change", (evt) => {
    stopSpeech();
    state.locale = evt.target.value;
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

  document.getElementById("listen-btn").addEventListener("click", toggleListenMode);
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
        showBanner(getDict().noCityResults, "info");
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
        const label = parts.join(", ");
        btn.textContent = `${label} (${coords.lat.toFixed(2)}, ${coords.lon.toFixed(2)})`;
        btn.addEventListener("click", () => {
          resultsBox.classList.add("hidden");
          document.getElementById("preset-select").value = "custom";
          analyzeLocation(coords.lat, coords.lon, map, label, 9);
        });
        resultsBox.appendChild(btn);
      }
      if (resultsBox.childElementCount > 0) resultsBox.classList.remove("hidden");
    } catch (_err) {
      showBanner(getDict().fetchError, "error");
    }
  });

  // Auto-load initial agricultural demo location so the dashboard opens live in English
  document.getElementById("preset-select").value = "parakou_bj";
  analyzeLocation(PRESETS.parakou_bj.lat, PRESETS.parakou_bj.lon, map);
});
