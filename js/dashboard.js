/**
 * AgriAI Pro v4.5 - Dashboard Orchestration Engine
 * Coordinates live telemetry, target indicators, actuator relay statuses,
 * and data integrity provenance badges.
 */

const Dashboard = {
  telemetryHistoryTimer: null,

  init() {
    this.updateTargetDisplays();
    this.bindActionControls();

    // Start 15s history persistence timer
    this.telemetryHistoryTimer = setInterval(() => {
      this.recordCurrentTelemetrySnapshot();
    }, 15000);
  },

  updateTargetDisplays() {
    if (typeof appState === "undefined") return;
    const crop = appState.cropProfile;
    if (!crop) return;

    // Selected Crop Name in header & dashboard
    const cropNameEl = document.getElementById("selectedCropDisplay");
    const cropCatEl = document.getElementById("cropCategoryBadge");
    const cropScEl = document.getElementById("cropScientificDisplay");
    if (cropNameEl) cropNameEl.textContent = crop.name;
    if (cropCatEl) cropCatEl.textContent = crop.categoryName || "Crop Profile";
    if (cropScEl) cropScEl.textContent = crop.scientific || "";

    // Target values
    const targetMoist = document.getElementById("targetMoistureDisplay");
    const targetPh = document.getElementById("targetPhDisplay");
    const targetN = document.getElementById("targetNDisplay");
    const targetP = document.getElementById("targetPDisplay");
    const targetK = document.getElementById("targetKDisplay");

    if (targetMoist) targetMoist.textContent = `${crop.targetMoisture}%`;
    if (targetPh) targetPh.textContent = crop.targetPh;
    if (targetN) targetN.textContent = `${crop.targetN} ppm`;
    if (targetP) targetP.textContent = `${crop.targetP} ppm`;
    if (targetK) targetK.textContent = `${crop.targetK} ppm`;
  },

  bindActionControls() {
    // Auto Dose toggle
    const autoDoseBtn = document.getElementById("btn-toggle-autodose");
    if (autoDoseBtn) {
      autoDoseBtn.onclick = () => {
        if (typeof toggleAutoDosing === "function") toggleAutoDosing();
      };
    }

    // Emergency Stop
    const eStopBtn = document.getElementById("btn-emergency-stop");
    if (eStopBtn) {
      eStopBtn.onclick = () => {
        if (typeof emergencyStop === "function") emergencyStop();
      };
    }
  },

  async recordCurrentTelemetrySnapshot() {
    if (typeof appState === "undefined" || !window.currentActiveFarm) return;
    const farmId = window.currentActiveFarm.id;
    const source = appState.simulationMode ? DataSources.SIMULATED : DataSources.REAL_HARDWARE;
    await AgriDB.History.recordTelemetry(farmId, appState.telemetry, source);
  }
};

window.Dashboard = Dashboard;
