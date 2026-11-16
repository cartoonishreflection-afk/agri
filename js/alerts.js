/**
 * AgriAI Pro v4.5 - Smart Alert Centre
 * Real-time safety, sensor health, and agronomic abnormality monitoring.
 * Every alert contains timestamp, severity, verifiable source, and actionable recommendations.
 */

const AlertCenter = {
  activeAlerts: [],
  dismissedIds: new Set(),

  init() {
    this.evaluateAlerts();
  },

  evaluateAlerts() {
    if (typeof appState === "undefined") return;
    const t = appState.telemetry;
    const isSim = appState.simulationMode;
    const crop = appState.cropProfile;
    const source = isSim ? DataSources.SIMULATED : DataSources.REAL_HARDWARE;

    const list = [];
    const now = Date.now();

    // 1. Tank Empty Lockout
    if (t.tankLow) {
      list.push({
        id: "tank_empty_alert",
        title: "Irrigation Tank Reservoir Depleted",
        severity: "CRITICAL",
        source: source,
        timestamp: now,
        explanation: "Hardware float switch detected liquid level below safety intake threshold. All 5 actuator pumps and dosing solenoids are automatically locked to prevent cavitation damage.",
        action: "Replenish master water reservoir with clean water."
      });
    }

    // 2. Rain Sensor Lockout
    if (t.rain > 15) {
      list.push({
        id: "rain_lockout_alert",
        title: "Active Rain Lockout (Precipitation > 15%)",
        severity: "WARNING",
        source: source,
        timestamp: now,
        explanation: `Atmospheric rain sensor reading ${t.rain}%. Closed-loop controller has automatically suspended Relay 1 (water pump D4) to prevent waterlogging and root hypoxia.`,
        action: "No manual action required. Irrigation resumes automatically once sensor dries."
      });
    }

    // 3. Soil Moisture Deficit
    if (crop && t.moisture < (crop.targetMoisture - 15)) {
      list.push({
        id: "moisture_deficit_alert",
        title: `Low Soil Moisture for ${crop.name}`,
        severity: "WARNING",
        source: source,
        timestamp: now,
        explanation: `Soil moisture (${t.moisture}%) has dropped below critical agronomic target (${crop.targetMoisture}%). Crop is experiencing vegetative transpiration stress.`,
        action: "Check auto-dose status or execute controlled irrigation cycle."
      });
    }

    // 4. Soil Acidity (pH < 6.0)
    if (t.ph < 6.0) {
      list.push({
        id: "acidic_soil_alert",
        title: "Soil Acidity Warning (pH < 6.0)",
        severity: "WARNING",
        source: source,
        timestamp: now,
        explanation: `Soil pH is ${t.ph}. High acidity restricts phosphorus and molybdenum bioavailability, inhibiting root elongation.`,
        action: "Trigger Agricultural Lime (CaCO3) dosing solenoid D8."
      });
    }

    // 5. Nitrogen Deficiency
    if (crop && t.n < (crop.targetN - 40)) {
      list.push({
        id: "nitrogen_deficit_alert",
        title: "Nitrogen (N) Deficiency Detected",
        severity: "INFO",
        source: source,
        timestamp: now,
        explanation: `Available nitrogen (${t.n} ppm) is significantly below target (${crop.targetN} ppm). Chlorophyll synthesis may slow down.`,
        action: "Allow auto-dose engine to deliver high-yield nitrogen booster."
      });
    }

    // Filter out dismissed
    this.activeAlerts = list.filter(a => !this.dismissedIds.has(a.id));
    this.renderAlertsUI();
    this.updateDashboardBadge();
  },

  dismiss(alertId) {
    this.dismissedIds.add(alertId);
    this.activeAlerts = this.activeAlerts.filter(a => a.id !== alertId);
    this.renderAlertsUI();
    this.updateDashboardBadge();
  },

  clearAll() {
    this.activeAlerts.forEach(a => this.dismissedIds.add(a.id));
    this.activeAlerts = [];
    this.renderAlertsUI();
    this.updateDashboardBadge();
  },

  updateDashboardBadge() {
    const badge = document.getElementById("header-alert-count-badge");
    const summaryCount = document.getElementById("dashboard-active-alert-count");
    const count = this.activeAlerts.length;

    if (badge) {
      badge.textContent = count;
      badge.className = count > 0 
        ? "px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500 text-white animate-pulse" 
        : "px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-400";
    }
    if (summaryCount) {
      summaryCount.textContent = count;
    }
    if (window.AgriNav && typeof window.AgriNav.updateAlertBadges === "function") {
      window.AgriNav.updateAlertBadges(count);
    }
  },

  renderAlertsUI() {
    const container = document.getElementById("alerts-view-container");
    if (!container) return;

    if (this.activeAlerts.length === 0) {
      container.innerHTML = `
        <div class="p-12 text-center rounded-2xl bg-slate-900 border border-slate-800 text-slate-400">
          <span class="text-4xl block mb-2">✅</span>
          <h3 class="text-base font-bold text-white">All Agronomic Systems Normal</h3>
          <p class="text-xs mt-1 text-slate-400">No active hardware faults, nutrient stress, or lockout alerts detected.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Agronomic & Hardware Alerts (${this.activeAlerts.length})</span>
          <button onclick="AlertCenter.clearAll()" class="text-xs text-slate-400 hover:text-white px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 transition-all">
            Dismiss All
          </button>
        </div>

        <div class="space-y-3">
          ${this.activeAlerts.map(a => {
            const isCrit = a.severity === "CRITICAL";
            const isWarn = a.severity === "WARNING";
            const borderCol = isCrit ? "border-rose-600/70 bg-rose-950/30" : isWarn ? "border-amber-600/70 bg-amber-950/30" : "border-blue-600/70 bg-blue-950/30";
            const badgeCol = isCrit ? "bg-rose-500 text-white" : isWarn ? "bg-amber-500 text-black font-bold" : "bg-blue-500 text-white";

            return `
              <div class="p-4 rounded-xl border ${borderCol} flex flex-col sm:flex-row items-start justify-between gap-4 transition-all">
                <div class="space-y-1.5 flex-1">
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase ${badgeCol}">${a.severity}</span>
                    <h4 class="font-bold text-white text-sm">${a.title}</h4>
                    ${renderSourceBadge(a.source)}
                    <span class="text-[10px] text-slate-500">${new Date(a.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <p class="text-xs text-slate-300 leading-relaxed">${a.explanation}</p>
                  <div class="text-[11px] text-emerald-400 font-medium flex items-center gap-1.5 pt-1">
                    <span>💡 Action:</span>
                    <span>${a.action}</span>
                  </div>
                </div>

                <button onclick="AlertCenter.dismiss('${a.id}')" class="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white text-xs shrink-0">
                  Dismiss
                </button>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }
};

window.AlertCenter = AlertCenter;
