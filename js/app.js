/**
 * AgriAI Pro v4.6 - Main Application Bootstrap Coordinator
 * Boots Unified Global Design System, Google Authentication, Public Landing Shell,
 * IndexedDB, Multi-Farm Manager, Widgets, Presets, 171-Crop Engine, Smart Village
 * Subsystems & Pi 4 Central Gateway cleanly in safe async order.
 */

window.AgriApp = {
  async boot() {
    console.log("🚀 AgriAI Pro v4.6 Initializing...");

    // 1. Unified Global Design System (Presentation tokens only)
    if (window.AgriTheme && typeof window.AgriTheme.init === "function") {
      window.AgriTheme.init();
    }
    if (window.ThemeManager && typeof window.ThemeManager.init === "function") {
      try { ThemeManager.init(); } catch (e) {}
    }

    // 2. IndexedDB Persistence Layer
    try {
      if (window.AgriDB && typeof AgriDB.init === "function") {
        await AgriDB.init();
      }
    } catch (err) {
      console.error("IndexedDB initialization failed:", err);
    }

    // 3. Multi-Farm Manager & Crop Database
    try {
      if (typeof FarmManager !== "undefined" && FarmManager.init) {
        await FarmManager.init();
      }
    } catch (e) {
      console.warn("FarmManager init warning:", e);
    }

    if (typeof initCropDatabaseUI === "function") {
      try { initCropDatabaseUI(); } catch (e) {}
    }

    // 4. Google Auth + Public Shell + Protected Routing
    if (window.AgriAuth && typeof window.AgriAuth.init === "function") {
      await window.AgriAuth.init();
    }
    if (window.AgriLanding && typeof window.AgriLanding.init === "function") {
      window.AgriLanding.init();
    }
    if (window.AgriNav && typeof window.AgriNav.init === "function") {
      AgriNav.init();
    }
    if (window.AgriAuth && typeof window.AgriAuth.renderShellVisibility === "function") {
      window.AgriAuth.renderShellVisibility();
    }

    // 5. Core Operational Controllers & Modular Studio
    if (typeof Dashboard !== "undefined" && Dashboard.init) Dashboard.init();
    if (typeof DashboardCustomizer !== "undefined" && DashboardCustomizer.init) {
      await DashboardCustomizer.init();
    }
    if (typeof GrowthTracker !== "undefined" && GrowthTracker.init) GrowthTracker.init();
    if (typeof CropDoctor !== "undefined" && CropDoctor.init) CropDoctor.init();
    if (typeof WeatherIntelligence !== "undefined" && WeatherIntelligence.init) WeatherIntelligence.init();
    if (typeof VoiceAssistant !== "undefined" && VoiceAssistant.init) VoiceAssistant.init();
    if (typeof initAgriBot === "function") initAgriBot();

    // 6. Smart Village & Rural OS Modules
    const safeInit = (name, fn) => { try { fn(); } catch (err) { console.warn(`[AgriApp] Non-fatal init warning (${name}):`, err); } };
    if (typeof VillageCommand !== "undefined" && VillageCommand.init) safeInit("VillageCommand", () => VillageCommand.init());
    if (typeof AnimalSafety !== "undefined" && AnimalSafety.init) safeInit("AnimalSafety", () => AnimalSafety.init());
    if (typeof SolarEnergy !== "undefined" && SolarEnergy.init) safeInit("SolarEnergy", () => SolarEnergy.init());
    if (typeof VillageSecurity !== "undefined" && VillageSecurity.init) safeInit("VillageSecurity", () => VillageSecurity.init());
    if (typeof HydroponicsManager !== "undefined" && HydroponicsManager.init) safeInit("HydroponicsManager", () => HydroponicsManager.init());
    if (typeof AgriMat !== "undefined" && AgriMat.init) safeInit("AgriMat", () => AgriMat.init());
    if (typeof ExplainableAI !== "undefined" && ExplainableAI.init) safeInit("ExplainableAI", () => ExplainableAI.init());
    if (typeof VillageResources !== "undefined" && VillageResources.init) safeInit("VillageResources", () => VillageResources.init());
    if (typeof PredictiveMaintenance !== "undefined" && PredictiveMaintenance.init) safeInit("PredictiveMaintenance", () => PredictiveMaintenance.init());
    if (typeof CircularEconomy !== "undefined" && CircularEconomy.init) safeInit("CircularEconomy", () => CircularEconomy.init());
    if (typeof SustainabilityScore !== "undefined" && SustainabilityScore.init) safeInit("SustainabilityScore", () => SustainabilityScore.init());
    if (typeof AgriSoil !== "undefined" && AgriSoil.init) safeInit("AgriSoil", () => AgriSoil.init());
    if (typeof VillageSimulator !== "undefined" && VillageSimulator.init) safeInit("VillageSimulator", () => VillageSimulator.init("village-simulator-container"));
    if (typeof VillageCore !== "undefined" && VillageCore.init) safeInit("VillageCore", () => VillageCore.init());
    if (typeof PiHub !== "undefined" && PiHub.init) safeInit("PiHub", () => PiHub.init());
    if (typeof HistoricalDB !== "undefined" && HistoricalDB.init) safeInit("HistoricalDB", () => HistoricalDB.init());
    if (typeof AlertCenter !== "undefined" && AlertCenter.init) safeInit("AlertCenter", () => AlertCenter.init());

    // 7. New Directory, Reporting, AI Workspace & Settings Controllers
    if (window.AgriAllFeatures && window.AgriAllFeatures.init) window.AgriAllFeatures.init();
    if (window.AgriReports && window.AgriReports.init) window.AgriReports.init();
    if (window.AgriBotWorkspace && window.AgriBotWorkspace.init) window.AgriBotWorkspace.init();
    if (window.AgriSettings && window.AgriSettings.init) window.AgriSettings.init();

    console.log("✅ AgriAI Pro v4.6 Initialization Complete.");
  }
};

document.addEventListener("DOMContentLoaded", () => {
  window.AgriApp.boot();
});
