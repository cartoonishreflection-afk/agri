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

    const iconCheck = window.AgriIcons ? window.AgriIcons.svg("check", "w-7 h-7 text-emerald-500") : "OK";
    const iconWarn = window.AgriIcons ? window.AgriIcons.svg("alert", "w-4 h-4 text-[var(--ds-accent)]") : "!";

    if (this.activeAlerts.length === 0) {
      container.innerHTML = `
        <div class="os-empty-state">
          <div class="os-empty-icon mx-auto mb-3">${iconCheck}</div>
          <h3 class="text-base font-bold">All Agronomic Systems Normal</h3>
          <p class="text-xs mt-1 text-[var(--ds-text-muted)] max-w-md mx-auto">No active hardware faults, nutrient stress, or lockout alerts detected across field telemetry.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="space-y-4">
        <div class="os-panel p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span class="text-[10px] font-bold uppercase tracking-wider text-[var(--ds-accent)] block">Exception Queue</span>
            <h3 class="text-sm font-bold">Active Agronomic &amp; Hardware Alerts (${this.activeAlerts.length})</h3>
          </div>
          <button onclick="AlertCenter.clearAll()" class="os-btn-secondary text-xs">
            Dismiss All
          </button>
        </div>

        <div class="space-y-3">
          ${this.activeAlerts.map(a => {
            const isCrit = a.severity === "CRITICAL";
            const isWarn = a.severity === "WARNING";
            const accentCol = isCrit ? "border-l-4 border-l-rose-500" : isWarn ? "border-l-4 border-l-amber-500" : "border-l-4 border-l-sky-500";
            const badgeCol = isCrit ? "bg-rose-500/15 text-rose-500 border-rose-500/30" : isWarn ? "bg-amber-500/15 text-amber-500 border-amber-500/30" : "bg-sky-500/15 text-sky-500 border-sky-500/30";

            return `
              <div class="os-subcard p-4 ${accentCol} flex flex-col sm:flex-row items-start justify-between gap-4">
                <div class="space-y-1.5 flex-1">
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase ${badgeCol}">${a.severity}</span>
                    <h4 class="font-bold text-sm">${a.title}</h4>
                    ${renderSourceBadge(a.source)}
                    <span class="text-[10px] font-mono text-[var(--ds-text-muted)]">${new Date(a.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <p class="text-xs text-[var(--ds-text-muted)] leading-relaxed">${a.explanation}</p>
                  <div class="text-[11px] text-[var(--ds-accent)] font-medium flex items-center gap-1.5 pt-1">
                    ${iconWarn}
                    <span>Recommended action: ${a.action}</span>
                  </div>
                </div>

                <button onclick="AlertCenter.dismiss('${a.id}')" class="os-btn-secondary text-xs shrink-0">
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
