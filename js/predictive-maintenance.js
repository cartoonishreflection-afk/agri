/**
 * AgriAI Pro - Predictive Maintenance Intelligence (PMI)
 * ============================================================================
 * Equipment & Sensor Health Telemetry Engine:
 * Monitors operating hours, duty cycles, relay wear, sensor drift, and latency.
 *
 * Status Classifications:
 * - CONFIRMED FAULT: Hardware failure confirmed by circuit discontinuity or loss of ping.
 * - SUSPECTED ANOMALY: Telemetry drifting > 2.5σ from historical statistical baselines.
 * - ROUTINE MAINTENANCE: Cumulative operational thresholds approaching scheduled service.
 * - NORMAL: Operating within manufacturer tolerance limits.
 * - UNAVAILABLE: Disconnected or missing data feed.
 */

const PredictiveMaintenance = {
  // Monitored Equipment & Sensor Registry
  assets: [
    {
      id: "PUMP-01",
      name: "Submersible Drip Irrigation Pump 1 (1 HP)",
      category: "Hydraulics & Actuators",
      icon: "⚡",
      location: "Primary Reservoir Manifold",
      status: "ROUTINE_MAINTENANCE", // CONFIRMED_FAULT | SUSPECTED_ANOMALY | ROUTINE_MAINTENANCE | NORMAL | UNAVAILABLE
      healthScore: 82, // %
      operatingHours: 642.5,
      serviceIntervalHours: 750.0,
      relayCycles: 1840,
      maxRelayCycles: 5000,
      lastInspected: "2026-11-04",
      nextServiceDue: "In ~107.5 operating hours",
      telemetry: {
        currentDrawAmps: 4.8, // Nominal: 4.5A - 5.2A
        vibrationMmS: 2.1, // Warning if > 4.5 mm/s
        thermalCaseTempC: 38.2, // Warning if > 55°C
        headPressureBar: 1.45
      },
      diagnosticNotes: "Operating nominally. Mechanical seal and impeller approaching 750h periodic service window.",
      recommendation: "Inspect suction strainer for silt buildup during scheduled weekend maintenance window."
    },
    {
      id: "INV-SOLAR-01",
      name: "48V 15 kWp Solar Hybrid Inverter",
      category: "Renewable Microgrid",
      icon: "☀️",
      location: "Solar Power Hub Shed",
      status: "NORMAL",
      healthScore: 97,
      operatingHours: 2840.0,
      serviceIntervalHours: 5000.0,
      relayCycles: 820,
      maxRelayCycles: 10000,
      lastInspected: "2026-11-12",
      nextServiceDue: "In ~2160 hours",
      telemetry: {
        efficiencyPct: 96.8, // High efficiency
        heatSinkTempC: 44.5, // Nominal < 65°C
        mpptDriftPct: 0.4,
        dcBusVoltage: 52.8
      },
      diagnosticNotes: "Bifacial MPPT tracking operates at peak 96.8% efficiency. Thermal dissipation clean.",
      recommendation: "Blow out air intake filter mesh to maintain laminar convection cooling."
    },
    {
      id: "BAT-BANK-48V",
      name: "48V 300Ah LiFePO4 Energy Storage Bank",
      category: "Energy Storage",
      icon: "🔋",
      location: "Solar Storage Vault",
      status: "NORMAL",
      healthScore: 95,
      operatingHours: 5120.0,
      serviceIntervalHours: 8000.0,
      relayCycles: 412, // Deep charge/discharge cycles
      maxRelayCycles: 4000,
      lastInspected: "2026-11-01",
      nextServiceDue: "In ~3588 cycles",
      telemetry: {
        cellDeltaMv: 14, // Max cell delta 14mV (<30mV is optimal)
        internalResistanceMilliOhm: 1.8,
        temperatureC: 22.4,
        stateOfHealthPct: 96.5
      },
      diagnosticNotes: "16-cell LiFePO4 series pack shows exceptional cell balancing (<15mV delta across all cells).",
      recommendation: "No intervention needed. BMS passive balancing active."
    },
    {
      id: "SN-SOIL-A4",
      name: "Capacitive Soil Moisture Probe (Zone 1)",
      category: "Field Telemetry",
      icon: "📍",
      location: "Wheat Field Zone 1 (Row 4)",
      status: "SUSPECTED_ANOMALY",
      healthScore: 74,
      operatingHours: 1420.0,
      serviceIntervalHours: 2000.0,
      relayCycles: 0,
      maxRelayCycles: 0,
      lastInspected: "2026-10-15",
      nextServiceDue: "Calibration re-zeroing suggested",
      telemetry: {
        analogRawAdc: 612,
        signalNoiseSigma: 2.8, // Slightly elevated noise
        baselineDriftPct: +6.4,
        packetLossPct: 1.2
      },
      diagnosticNotes: "Analog ADC reading displays +6.4% baseline drift compared to neighboring sensor #A5.",
      recommendation: "Perform 2-point distilled water / air recalibration to clear capacitive soil mineralization bias."
    },
    {
      id: "SN-LDR-GATE",
      name: "Optical LDR & Beam Break Transit Sensor",
      category: "Perimeter Security",
      icon: "🛡️",
      location: "Village Main North Gate",
      status: "NORMAL",
      healthScore: 98,
      operatingHours: 1980.0,
      serviceIntervalHours: 3000.0,
      relayCycles: 1420,
      maxRelayCycles: 15000,
      lastInspected: "2026-11-18",
      nextServiceDue: "In ~1020 hours",
      telemetry: {
        ambientLuxResponse: "FAST (<15ms)",
        lensOcclusionPct: 2.1,
        beamAlignmentDeg: 0.2
      },
      diagnosticNotes: "Infrared emitter and Cadmium-Sulfide photoresistor response times fully nominal.",
      recommendation: "Wipe front optical lens clean of airborne dust during weekly gate check."
    },
    {
      id: "MCU-SERIAL-BUS",
      name: "Arduino Uno / ESP32 Web Serial Interface",
      category: "Embedded Microcontrollers",
      icon: "📟",
      location: "Central Control Cabinet",
      status: "NORMAL",
      healthScore: 99,
      operatingHours: 840.0,
      serviceIntervalHours: 10000.0,
      relayCycles: 0,
      maxRelayCycles: 0,
      lastInspected: "2026-11-20",
      nextServiceDue: "Periodic firmware check",
      telemetry: {
        baudRate: "9600 bps",
        uartLatencyMs: 8.5,
        crcCheckFailures: 0,
        bufferOverflows: 0
      },
      diagnosticNotes: "Zero packet drops across 180,000 transmitted frames. Web Serial USB driver stable.",
      recommendation: "Maintain dry cabinet conditions (<60% RH)."
    }
  ],

  // Recent Maintenance Event Log
  maintenanceLog: [
    { time: "Yesterday 16:30", assetId: "PUMP-01", type: "INSPECTION", notes: "Suction head verified. Seal integrity good.", technician: "Local Agronomist" },
    { time: "Nov 22", assetId: "INV-SOLAR-01", type: "CLEANING", notes: "Heat sink fins cleared with dry compressed air.", technician: "Solar Tech" },
    { time: "Nov 15", assetId: "SN-SOIL-A4", type: "FIRMWARE", notes: "LoRa node sleep cycle adjusted to 15-minute polling interval.", technician: "IoT Engineer" },
    { time: "Nov 08", assetId: "BAT-BANK-48V", type: "CALIBRATION", notes: "Cell balance cycle run; top-voltage 54.4V achieved.", technician: "Solar Tech" }
  ],

  init() {
    console.log("PredictiveMaintenance: Initialized with 6-asset health tracking matrix.");
  },

  getSummary() {
    const total = this.assets.length;
    const normal = this.assets.filter(a => a.status === "NORMAL").length;
    const suspected = this.assets.filter(a => a.status === "SUSPECTED_ANOMALY").length;
    const routine = this.assets.filter(a => a.status === "ROUTINE_MAINTENANCE").length;
    const faults = this.assets.filter(a => a.status === "CONFIRMED_FAULT").length;
    const avgHealth = Math.round(this.assets.reduce((acc, a) => acc + a.healthScore, 0) / total);

    return {
      total,
      normal,
      suspected,
      routine,
      faults,
      avgHealth,
      overallStatus: faults > 0 ? "ATTENTION REQUIRED" : suspected > 0 ? "MONITORING ANOMALIES" : "ALL SYSTEMS NOMINAL"
    };
  },

  /**
   * Render Maintenance Dashboard
   */
  render(containerId = "predictive-maintenance-container") {
    const el = document.getElementById(containerId);
    if (!el) return;

    const summary = this.getSummary();

    el.innerHTML = `
      <div class="space-y-6">

        <!-- Header Overview Card -->
        <div class="p-6 rounded-3xl glass-card flex flex-wrap items-center justify-between gap-4 border-l-4 border-l-amber-500">
          <div class="space-y-1">
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-500/20 text-amber-300 border border-amber-500/40 font-mono">
                EQUIPMENT HEALTH & PREDICTIVE ANALYTICS
              </span>
              <span class="text-xs text-slate-400 font-mono">Overall: ${summary.overallStatus}</span>
            </div>
            <h3 class="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
              <span>🛠️</span> <span>Predictive Maintenance Intelligence (PMI)</span>
            </h3>
            <p class="text-xs text-slate-300 max-w-2xl">
              Tracks operating hours, relay contact cycles, sensor analog drift, and thermal metrics to identify maintenance needs before hardware breakdowns occur.
            </p>
          </div>

          <!-- Quick Metrics Badges -->
          <div class="flex items-center gap-3">
            <div class="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-center font-mono">
              <span class="text-[10px] text-slate-400 uppercase block">Average Health</span>
              <strong class="text-xl font-black text-emerald-400">${summary.avgHealth}%</strong>
            </div>
            <div class="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-center font-mono">
              <span class="text-[10px] text-slate-400 uppercase block">Service Pending</span>
              <strong class="text-xl font-black text-amber-400">${summary.routine + summary.suspected}</strong>
            </div>
          </div>
        </div>

        <!-- Monitored Assets Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          ${this.assets.map(a => {
            const isNormal = a.status === "NORMAL";
            const isSuspect = a.status === "SUSPECTED_ANOMALY";
            const isRoutine = a.status === "ROUTINE_MAINTENANCE";

            let badgeClass = "bg-emerald-500/20 text-emerald-300 border-emerald-500/40";
            if (isSuspect) badgeClass = "bg-amber-500/20 text-amber-300 border-amber-500/40 animate-pulse";
            if (isRoutine) badgeClass = "bg-cyan-500/20 text-cyan-300 border-cyan-500/40";

            return `
              <div class="p-5 rounded-2xl bg-slate-950/80 border ${
                isSuspect ? 'border-amber-500/40' : 'border-slate-800'
              } space-y-3.5 flex flex-col justify-between">
                
                <div class="space-y-2">
                  <div class="flex items-start justify-between gap-2">
                    <div class="flex items-center gap-2">
                      <span class="text-2xl">${a.icon}</span>
                      <div>
                        <h4 class="text-xs font-bold text-white line-clamp-1">${a.name}</h4>
                        <span class="text-[10px] text-slate-400 font-mono">${a.id} • ${a.category}</span>
                      </div>
                    </div>
                    <span class="px-2 py-0.5 rounded text-[9px] font-mono font-bold border ${badgeClass}">
                      ${a.status.replace('_', ' ')}
                    </span>
                  </div>

                  <!-- Health Bar -->
                  <div class="space-y-1">
                    <div class="flex items-center justify-between text-[11px] font-mono">
                      <span class="text-slate-400">Component Health</span>
                      <strong class="${a.healthScore > 90 ? 'text-emerald-400' : 'text-amber-400'}">${a.healthScore}%</strong>
                    </div>
                    <div class="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                      <div class="${a.healthScore > 90 ? 'bg-emerald-500' : 'bg-amber-500'} h-full rounded-full" style="width: ${a.healthScore}%"></div>
                    </div>
                  </div>

                  <!-- Telemetry Snapshot -->
                  <div class="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800/80 text-[11px] space-y-1 font-mono">
                    <div class="flex items-center justify-between text-slate-300">
                      <span>Run Hours:</span>
                      <strong class="text-white">${a.operatingHours}h / ${a.serviceIntervalHours}h</strong>
                    </div>
                    <div class="flex items-center justify-between text-slate-300">
                      <span>Next Service:</span>
                      <span class="text-cyan-300">${a.nextServiceDue}</span>
                    </div>
                  </div>

                  <!-- Diagnostic Notes -->
                  <p class="text-[11px] text-slate-300 italic leading-relaxed">
                    "${a.diagnosticNotes}"
                  </p>
                </div>

                <!-- Actionable Recommendation -->
                <div class="pt-2 border-t border-slate-800/80 text-[10px] text-amber-300 font-medium">
                  💡 Action: ${a.recommendation}
                </div>

              </div>
            `;
          }).join('')}
        </div>

        <!-- Recent Maintenance Audit Trail -->
        <div class="p-5 rounded-2xl glass-card space-y-3">
          <h4 class="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <span>📜</span> <span>Verified Equipment Service Log & Audit Trail</span>
          </h4>
          <div class="divide-y divide-slate-800/60 text-xs">
            ${this.maintenanceLog.map(m => `
              <div class="py-2.5 flex items-center justify-between gap-3">
                <div class="flex items-center gap-2">
                  <span class="text-[10px] font-mono text-slate-400">${m.time}</span>
                  <span class="font-bold text-white font-mono">[${m.assetId}]</span>
                  <span class="text-slate-300">${m.notes}</span>
                </div>
                <span class="text-[10px] font-mono text-cyan-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                  Tech: ${m.technician}
                </span>
              </div>
            `).join('')}
          </div>
        </div>

      </div>
    `;
  }
};

window.PredictiveMaintenance = PredictiveMaintenance;
