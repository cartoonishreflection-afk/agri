/**
 * AgriAI Pro v4.6 - Dashboard Operational Bridge & Live DOM Sync
 * Delegates actuation/stop commands cleanly to existing simulation/hardware handlers
 * without modifying thresholds, pins, or controller logic.
 */

window.emergencyStop = function () {
  const estopBtn = document.getElementById("btn-e-stop");
  if (estopBtn) {
    estopBtn.click();
  }
  const decisionEl = document.getElementById("autopilot-live-decision");
  if (decisionEl) {
    decisionEl.textContent = "EMERGENCY STOP ENGAGED: All pump relays and soak timers deactivated.";
  }
};

window.toggleAutoDosing = function () {
  const autoBtn = document.getElementById("btn-toggle-auto");
  if (autoBtn) {
    autoBtn.click();
  }
  window.syncOperationalUI();
};

window.syncOperationalUI = function () {
  if (typeof appState === "undefined") return;

  // Sync Autopilot Live Decision Mirror
  const reasoningEl = document.getElementById("ai-reasoning-text");
  const autopilotEl = document.getElementById("autopilot-live-decision");
  if (reasoningEl && autopilotEl && reasoningEl.textContent) {
    autopilotEl.textContent = reasoningEl.textContent;
  }

  // Sync Water Intelligence Live Flow & Conservation Metrics
  const flowEl = document.getElementById("water-cumulative-flow");
  if (flowEl && appState.telemetry) {
    const liters = ((appState.telemetry.flowMl || 0) / 1000).toFixed(2);
    flowEl.textContent = `${liters} L`;
  }
  const runtimeEl = document.getElementById("water-pump-runtime");
  if (runtimeEl) {
    const cycles = appState.doseCount || 0;
    runtimeEl.textContent = `${cycles} cycle${cycles === 1 ? "" : "s"}`;
  }

  // Sync Top Pill Crop & Gateway Indicator
  const topCropEl = document.getElementById("topbar-active-crop");
  if (topCropEl && appState.cropProfile) {
    topCropEl.textContent = appState.cropProfile.name || "Tomato";
  }
  const selCropEl = document.getElementById("selectedCropDisplay");
  if (selCropEl && appState.cropProfile && appState.cropProfile.name) {
    selCropEl.textContent = appState.cropProfile.name;
  }
  const sciEl = document.getElementById("cropScientificDisplay");
  if (sciEl && appState.cropProfile && appState.cropProfile.scientific) {
    sciEl.textContent = appState.cropProfile.scientific;
  }
  const catBadgeEl = document.getElementById("cropCategoryBadge");
  if (catBadgeEl && appState.cropProfile && (appState.cropProfile.categoryName || appState.cropProfile.category)) {
    catBadgeEl.textContent = appState.cropProfile.categoryName || appState.cropProfile.category;
  }

  const topAutoEl = document.getElementById("btn-toggle-autodose");
  if (topAutoEl) {
    topAutoEl.textContent = appState.autoDose ? "⚡ Auto-Dose: ON" : "⏸ Auto-Dose: PAUSED";
  }

  if (window.AgriWidgets && typeof window.AgriWidgets.refreshDynamicBodies === "function") {
    window.AgriWidgets.refreshDynamicBodies();
  }
};

document.addEventListener("DOMContentLoaded", () => {
  const btnAuto = document.getElementById("btn-toggle-autodose");
  if (btnAuto) btnAuto.addEventListener("click", () => window.toggleAutoDosing());

  const btnEmergency = document.getElementById("btn-emergency-stop");
  if (btnEmergency) btnEmergency.addEventListener("click", () => window.emergencyStop());

  // Wrap updateDashboardUI / evaluateAgronomicDecision safely post-load to keep UI mirrors live
  if (typeof window.updateDashboardUI === "function") {
    const origUpdate = window.updateDashboardUI;
    window.updateDashboardUI = function (...args) {
      const res = origUpdate.apply(this, args);
      window.syncOperationalUI();
      return res;
    };
  }
  if (typeof window.evaluateAgronomicDecision === "function") {
    const origEval = window.evaluateAgronomicDecision;
    window.evaluateAgronomicDecision = function (...args) {
      const res = origEval.apply(this, args);
      window.syncOperationalUI();
      return res;
    };
  }

  window.syncOperationalUI();
});

window.Dashboard = {
  init() {
    window.syncOperationalUI();
  }
};
