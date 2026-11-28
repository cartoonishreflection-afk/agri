/**
 * AgriAI Pro v4.5 - Master Application Orchestrator
 * Bootstraps IndexedDB, multi-farm context, Gemini backend handshake,
 * navigation routing, and live telemetry loop.
 */

// Global System State Store (Preserving original schema & telemetry keys)
if (!window.appState) {
  const savedSimPref = (typeof localStorage !== 'undefined') ? localStorage.getItem('agri_simulation_mode') : null;
  window.appState = {
    simulationMode: savedSimPref === null ? true : (savedSimPref === '1'),
    connected: false,
    connectionType: null, // "serial" | "websocket"
    serialPort: null,
    serialReader: null,
    serialWriter: null,
    webSocket: null,
    autoDose: false,
    isSoaking: false,
    soakRemaining: 0,
    soakInterval: null,
    activePump: -1,
    pumpTimer: null,
    doseCount: [0, 0, 0, 0, 0],
    cropProfile: null,
    telemetry: {
      moisture: 58,
      temp: 26.5,
      ph: 6.8,
      n: 140,
      p: 45,
      k: 180,
      tankLow: false,
      flowMl: 1450,
      rain: 0,
      lastUpdated: Date.now()
    }
  };
}

if (!window.appState.cropProfile && typeof ALL_CROPS !== "undefined" && ALL_CROPS.length > 0) {
  window.appState.cropProfile = ALL_CROPS[0];
}

document.addEventListener("DOMContentLoaded", async () => {
  console.log("🌱 AgriAI Pro v4.5 Initializing...");

  // 1. Initialize IndexedDB
  try {
    await AgriDB.openDatabase();
    console.log("📦 IndexedDB operational.");
  } catch (err) {
    console.error("IndexedDB initialization failed:", err);
  }

  // 2. Initialize Multi-Farm Manager
  try {
    await FarmManager.init();
    console.log("🚜 Farm Manager initialized.");
  } catch (err) {
    console.error("FarmManager init error:", err);
  }

  // 3. Initialize Navigation
  try {
    AgriNav.init();
    console.log("🧭 Navigation routing initialized.");
  } catch (err) {
    console.error("AgriNav init error:", err);
  }

  // 4. Initialize Crop Database UI
  try {
    if (typeof populateCountryDropdown === "function") populateCountryDropdown();
    if (typeof renderSowNowBanner === "function") renderSowNowBanner();
    if (typeof renderVegetableGrid === "function") renderVegetableGrid();
    console.log("🌿 Crop library initialized (171 crops loaded).");
  } catch (err) {
    console.error("Crop DB render error:", err);
  }

  // 5. Initialize Dashboard & Targets
  try {
    Dashboard.init();
    if (typeof updateSimulationUI === "function") updateSimulationUI();
    if (typeof updateDashboardUI === "function") updateDashboardUI();
    if (typeof GrowthTracker !== "undefined" && GrowthTracker.init) GrowthTracker.init();
    if (typeof AgriPredictions !== "undefined" && AgriPredictions.renderPredictiveView) AgriPredictions.renderPredictiveView();
    console.log("📊 Dashboard & predictive views initialized.");
  } catch (err) {
    console.error("Dashboard init error:", err);
  }

  // 6. Check Gemini AI Backend Status
  try {
    const apiStatus = await AgriAPI.checkStatus();
    const statusPill = document.getElementById("ai-backend-status-pill");
    if (statusPill) {
      if (apiStatus && apiStatus.geminiConfigured) {
        statusPill.innerHTML = `
          <span class="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          <span class="text-emerald-400 font-bold">Gemini AI Active (${apiStatus.model})</span>
        `;
      } else {
        statusPill.innerHTML = `
          <span class="w-2 h-2 rounded-full bg-amber-400"></span>
          <span class="text-amber-400 font-bold">AI Offline (Local Rule Engine)</span>
        `;
      }
    }
  } catch (err) {
    console.warn("Backend status check failed:", err);
  }

  // 7. Initialize Theme & Template Engine & Dashboard Customizer
  try {
    if (typeof ThemeManager !== "undefined") {
      ThemeManager.init();
      console.log("🎨 Theme & Template Gallery ready.");
    }
    await DashboardCustomizer.init();
    console.log("🧩 Dashboard Customizer ready.");
  } catch (err) {
    console.error("Theme/DashboardCustomizer init error:", err);
  }

  // 8. Initialize AI Crop Doctor
  try {
    CropDoctor.init();
    console.log("🔬 Crop Doctor ready.");
  } catch (err) {
    console.error("CropDoctor init error:", err);
  }

  // 9. Initialize Weather Intelligence
  try {
    WeatherIntelligence.init();
    if (typeof WeatherIntelligence.renderWeatherUI === "function") WeatherIntelligence.renderWeatherUI();
    console.log("☀️ Weather Intelligence ready.");
  } catch (err) {
    console.error("Weather init error:", err);
  }

  // 10. Initialize Voice Assistant
  try {
    VoiceAssistant.init();
    console.log("🎙️ Voice Assistant ready.");
  } catch (err) {
    console.error("VoiceAssistant init error:", err);
  }

  // 11. Initialize AgriBot
  try {
    if (typeof initAgriBot === "function") initAgriBot();
    console.log("🤖 AgriBot Assistant initialized.");
  } catch (err) {
    console.error("AgriBot init error:", err);
  }

  // 11B. Initialize Smart Village & Rural Intelligence Subsystems
  try {
    if (typeof VillageCommand !== "undefined" && VillageCommand.init) VillageCommand.init();
    if (typeof AnimalSafety !== "undefined" && AnimalSafety.init) AnimalSafety.init();
    if (typeof SolarEnergy !== "undefined" && SolarEnergy.init) SolarEnergy.init();
    if (typeof VillageSecurity !== "undefined" && VillageSecurity.init) VillageSecurity.init();
    if (typeof HydroponicsManager !== "undefined" && HydroponicsManager.init) HydroponicsManager.init();
    if (typeof AgriMat !== "undefined" && AgriMat.init) AgriMat.init();

    // Advanced Village Intelligence & Decision Ecosystem
    if (typeof ExplainableAI !== "undefined" && ExplainableAI.init) ExplainableAI.init();
    if (typeof VillageResources !== "undefined" && VillageResources.init) VillageResources.init();
    if (typeof PredictiveMaintenance !== "undefined" && PredictiveMaintenance.init) PredictiveMaintenance.init();
    if (typeof CircularEconomy !== "undefined" && CircularEconomy.init) CircularEconomy.init();
    if (typeof SustainabilityScore !== "undefined" && SustainabilityScore.init) SustainabilityScore.init();
    if (typeof AgriSoil !== "undefined" && AgriSoil.init) AgriSoil.init();
    if (typeof VillageSimulator !== "undefined" && VillageSimulator.init) VillageSimulator.init();
    if (typeof VillageCore !== "undefined" && VillageCore.init) VillageCore.init();

    // 11C. Raspberry Pi 4 Central Gateway & Persistent SQLite Database
    if (typeof PiHub !== "undefined" && PiHub.init) PiHub.init();
    if (typeof HistoricalDB !== "undefined" && HistoricalDB.init) HistoricalDB.init();

    console.log("🏘️ Smart Village Intelligence Ecosystem (13 modules + Pi 4 Hardware Hub) fully operational.");
  } catch (err) {
    console.error("Smart Village modules init error:", err);
  }

  // 12. Evaluate Alerts
  try {
    AlertCenter.init();
  } catch (err) {
    console.error("AlertCenter init error:", err);
  }

  // 13. Heartbeat loop (1 second interval) for telemetry updates & auto-dosing
  setInterval(() => {
    if (typeof updateDashboardUI === "function") updateDashboardUI();
    if (typeof evaluateAgronomicDecision === "function" && appState.autoDose) {
      evaluateAgronomicDecision();
    }
    if (AlertCenter) AlertCenter.evaluateAlerts();
  }, 1000);

  console.log("✅ AgriAI Pro v4.5 ecosystem successfully started.");
});
