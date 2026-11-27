/**
 * AgriAI Pro - Smart Village Security & Perimeter Management
 * LDR-Based Entrance Monitoring & Automatic Rural Lighting Subsystem:
 * - Ambient Lux monitoring & automated perimeter lighting relay control
 * - Optical transit beam-break entry/exit counter
 * - Real-time security event logging & unusual nighttime activity alerts
 * - Visual entrance schematic interface
 * - Simulation controls for demonstrations
 * - Authentic engineering disclaimers regarding LDR sensor capabilities
 */

const VillageSecurity = {
  isSimulated: true, // Toggleable: simulated demo vs hardware ADC
  ambientLux: 480, // Lumens per m² (Day: 300-1000+, Night: < 20)
  luxThreshold: 50, // Auto-lighting turns on when Lux < 50
  autoLightingState: "STANDBY (DAYLIGHT OFF)", // "STANDBY" | "ACTIVE (ILLUMINATED)"
  barrierStatus: "OPEN (MONITORED)", // "OPEN" | "CLOSED" | "RESTRICTED"

  gateways: [
    {
      id: "gate-north",
      name: "Main Highway North Gate (Transit Portal 1)",
      type: "Primary Vehicular & Cargo Corridor",
      lux: 480,
      beamStatus: "UNBROKEN (CLEAR)",
      lightStatus: "STANDBY (OFF)",
      transitsToday: 42,
      lastTransit: "14:12:05 (Agricultural Tractor)",
      status: "SECURE"
    },
    {
      id: "gate-east",
      name: "East Agricultural Track (Field Corridor 2)",
      type: "Farm Machinery & Cattle Passage",
      lux: 465,
      beamStatus: "UNBROKEN (CLEAR)",
      lightStatus: "STANDBY (OFF)",
      transitsToday: 19,
      lastTransit: "13:45:20 (Harvester Transit)",
      status: "SECURE"
    },
    {
      id: "gate-south",
      name: "South Canal Pedestrian Bridge (Portal 3)",
      type: "Footbridge & Livestock Path",
      lux: 490,
      beamStatus: "UNBROKEN (CLEAR)",
      lightStatus: "STANDBY (OFF)",
      transitsToday: 64,
      lastTransit: "14:28:10 (Pedestrian)",
      status: "SECURE"
    }
  ],

  eventLogs: [
    {
      timestamp: "Today, 14:28:10",
      location: "South Canal Bridge",
      type: "TRANSIT",
      desc: "Pedestrian beam break detected; transit logged."
    },
    {
      timestamp: "Today, 14:12:05",
      location: "Main North Gate",
      type: "TRANSIT",
      desc: "Vehicular transit logged (Transit #42). Barrier position confirmed."
    },
    {
      timestamp: "Today, 06:14:22",
      location: "All Entrances",
      type: "LIGHTING",
      desc: "Ambient Lux rose above 50 Lux (Dawn). Automated perimeter lighting deactivated."
    },
    {
      timestamp: "Yesterday, 23:42:15",
      location: "East Agricultural Track",
      type: "ADVISORY",
      desc: "Unusual late-night movement logged. Auxiliary security floodlight engaged for 90s."
    }
  ],

  init() {
    this.updateLightingState();
    this.render();
  },

  getSummary() {
    const totalTransits = this.gateways.reduce((acc, g) => acc + g.transitsToday, 0);
    const activeAlerts = this.gateways.filter(g => g.status !== "SECURE").length;

    return {
      gateStatus: "MONITORED",
      autoLights: this.autoLightingState,
      entriesToday: totalTransits,
      alerts: activeAlerts,
      ambientLux: this.ambientLux
    };
  },

  updateLightingState() {
    if (this.ambientLux < this.luxThreshold) {
      this.autoLightingState = "ACTIVE (ILLUMINATED)";
      this.gateways.forEach(g => {
        g.lightStatus = "ACTIVE (100% LED)";
        g.lux = this.ambientLux;
      });
    } else {
      this.autoLightingState = "STANDBY (DAYLIGHT OFF)";
      this.gateways.forEach(g => {
        g.lightStatus = "STANDBY (OFF)";
        g.lux = this.ambientLux;
      });
    }
  },

  // =========================================================================
  // SIMULATION ACTIONS & SENSOR TRIGGERS
  // =========================================================================
  setAmbientLux(val) {
    this.ambientLux = parseInt(val, 10);
    this.updateLightingState();
    this.render();
    if (window.VillageCommand) window.VillageCommand.render();
  },

  toggleDayNight() {
    if (this.ambientLux > 100) {
      this.ambientLux = 8; // Night time
      this.logEvent("All Portals", "LIGHTING", `Night transition triggered. Ambient Lux dropped to ${this.ambientLux} Lux. Automated perimeter lighting relays latched ON.`);
    } else {
      this.ambientLux = 550; // Daytime
      this.logEvent("All Portals", "LIGHTING", `Daybreak transition triggered. Ambient Lux reached ${this.ambientLux} Lux. Automated lights disengaged.`);
    }
    this.updateLightingState();
    this.render();
    if (window.VillageCommand) window.VillageCommand.render();
  },

  simulateTransit(gatewayId = "gate-north", transitType = "Agricultural Vehicle") {
    const gate = this.gateways.find(g => g.id === gatewayId) || this.gateways[0];
    gate.transitsToday++;
    gate.lastTransit = `${new Date().toLocaleTimeString()} (${transitType})`;
    gate.beamStatus = "BEAM BROKEN (TRANSIT)";

    this.logEvent(gate.name.split('(')[0].trim(), "TRANSIT", `Optical beam break registered: ${transitType}. Total gate transits: ${gate.transitsToday}.`);

    if (window.showToast) {
      window.showToast(`🛡️ Entrance Monitor: ${transitType} entered via ${gate.name.split('(')[0]}`);
    }

    this.render();
    if (window.VillageCommand) window.VillageCommand.render();

    setTimeout(() => {
      gate.beamStatus = "UNBROKEN (CLEAR)";
      this.render();
    }, 2500);
  },

  simulateUnusualNightActivity() {
    const gate = this.gateways[1]; // East Track
    gate.status = "UNUSUAL ACTIVITY";
    gate.beamStatus = "PROLONGED BEAM INTERRUPTION";
    
    this.logEvent(gate.name.split('(')[0].trim(), "SECURITY ALERT", "⚠️ Late-night prolonged optical occlusion detected between 23:00–04:00 window. Perimeter notification dispatched.");

    if (window.showToast) {
      window.showToast("⚠️ Security Notice: Unusual late-night movement flagged on East Track.", "warning");
    }

    this.render();
    if (window.VillageCommand) window.VillageCommand.render();
  },

  clearSecurityAlerts() {
    this.gateways.forEach(g => {
      g.status = "SECURE";
      g.beamStatus = "UNBROKEN (CLEAR)";
    });
    this.logEvent("Central Security", "INFO", "All security alerts acknowledged and reset to SECURE.");
    this.render();
    if (window.VillageCommand) window.VillageCommand.render();
  },

  logEvent(location, type, desc) {
    this.eventLogs.unshift({
      timestamp: `Today, ${new Date().toLocaleTimeString()}`,
      location,
      type,
      desc
    });
  },

  // =========================================================================
  // UI RENDERERS
  // =========================================================================
  render() {
    const container = document.getElementById("village-security-container") || document.getElementById("village-security-root") || document.getElementById("section-village-security");
    if (!container) return;

    const isNight = this.ambientLux < this.luxThreshold;
    const hasAlert = this.gateways.some(g => g.status !== "SECURE");

    container.innerHTML = `
      <div class="space-y-6">

        <!-- Top Overview Header Card -->
        <div class="p-6 rounded-3xl glass-card relative overflow-hidden flex flex-wrap items-center justify-between gap-6 border-l-4 ${hasAlert ? 'border-l-amber-500' : 'border-l-emerald-500'}">
          <div class="space-y-1.5 max-w-2xl">
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                this.isSimulated ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              }">
                ● ${this.isSimulated ? 'SIMULATED DEMO ENTRANCE' : 'HARDWARE LDR SENSOR BUS'}
              </span>
              <span class="text-[11px] text-slate-400 font-mono">Ambient Light: ${this.ambientLux} Lux (${isNight ? 'NIGHT' : 'DAYLIGHT'})</span>
            </div>
            <h2 class="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
              <span>🛡️</span> <span>Smart Village Security & Perimeter LDR Monitoring</span>
            </h2>
            <p class="text-xs text-slate-300">
              Autonomous roadway illumination switching via photoresistor lumens, vehicle transit logging, and night perimeter activity detection.
            </p>
          </div>

          <!-- Quick Simulation Controls -->
          <div class="flex flex-wrap items-center gap-2">
            <button onclick="VillageSecurity.toggleDayNight()" class="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-emerald-950/60 font-bold text-xs shadow flex items-center gap-1.5">
              <span>${isNight ? '☀️' : '🌙'}</span> <span>Toggle ${isNight ? 'Day Mode (550 Lux)' : 'Night Mode (8 Lux)'}</span>
            </button>
            <button onclick="VillageSecurity.simulateTransit('gate-north', 'Farm Tractor')" class="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs shadow flex items-center gap-1.5">
              <span>🚜</span> <span>Simulate Vehicle Transit</span>
            </button>
            <button onclick="VillageSecurity.simulateUnusualNightActivity()" class="px-3.5 py-2 rounded-xl bg-amber-600/80 hover:bg-amber-500 text-white font-bold text-xs border border-amber-400/40 shadow flex items-center gap-1.5">
              <span>⚠️</span> <span>Test Night Alert</span>
            </button>
            ${hasAlert ? `
              <button onclick="VillageSecurity.clearSecurityAlerts()" class="px-3 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold">
                Clear Alert
              </button>
            ` : ''}
          </div>
        </div>

        <!-- 4 Security KPI Metric Cards -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
          
          <div class="p-5 rounded-2xl glass-card space-y-1">
            <div class="flex items-center justify-between text-slate-400 text-xs">
              <span>Ambient Lighting (Lux)</span>
              <span>☀️</span>
            </div>
            <strong class="text-2xl sm:text-3xl font-black text-white tabular-nums">${this.ambientLux} Lux</strong>
            <span class="text-[10px] ${isNight ? 'text-amber-400 font-bold' : 'text-slate-400'} block pt-1 font-mono">
              ${isNight ? 'Night Threshold Triggered (<50 Lux)' : 'Daylight Optimal (>50 Lux)'}
            </span>
          </div>

          <div class="p-5 rounded-2xl glass-card space-y-1">
            <div class="flex items-center justify-between text-slate-400 text-xs">
              <span>Perimeter Auto-Lighting</span>
              <span>💡</span>
            </div>
            <strong class="text-xl sm:text-2xl font-black ${isNight ? 'text-cyan-400' : 'text-slate-300'} block">
              ${this.autoLightingState.split(' ')[0]}
            </strong>
            <span class="text-[10px] text-slate-400 block pt-1 font-mono">
              ${isNight ? '3/3 Gate Fixtures ON (100% LED)' : 'Standby / Daylight Relays Open'}
            </span>
          </div>

          <div class="p-5 rounded-2xl glass-card space-y-1">
            <div class="flex items-center justify-between text-slate-400 text-xs">
              <span>Total Transits Today</span>
              <span>🚗</span>
            </div>
            <strong class="text-2xl sm:text-3xl font-black text-white tabular-nums">${this.getSummary().entriesToday}</strong>
            <span class="text-[10px] text-emerald-400 block pt-1 font-mono">
              Optical Beam-Break Count
            </span>
          </div>

          <div class="p-5 rounded-2xl glass-card space-y-1">
            <div class="flex items-center justify-between text-slate-400 text-xs">
              <span>Security Perimeter Status</span>
              <span>🛡️</span>
            </div>
            <strong class="text-xl sm:text-2xl font-black ${hasAlert ? 'text-amber-400' : 'text-emerald-400'} block">
              ${hasAlert ? '⚠️ ADVISORY' : 'SECURE'}
            </strong>
            <span class="text-[10px] text-slate-400 block pt-1 font-mono">
              ${hasAlert ? 'Unusual Movement Flagged' : 'All 3 Portals Clear'}
            </span>
          </div>

        </div>

        <!-- Visual Village Entrance Interface (SVG Diagram) -->
        <div class="p-6 rounded-3xl glass-card space-y-4">
          <div class="flex items-center justify-between border-b border-emerald-950/60 pb-2">
            <div>
              <h3 class="text-sm font-bold text-white flex items-center gap-2">
                <span>🛣️</span> <span>Visual Village Main Gate & LDR Sensor Assembly</span>
              </h3>
              <p class="text-xs text-slate-400">Physical optical transit beam, automated illumination array, and barrier state.</p>
            </div>
            <span class="text-[10px] font-mono text-emerald-400 bg-slate-900 px-2.5 py-1 rounded-full border border-emerald-950/60">
              Active Photo-Detection Loop
            </span>
          </div>

          <div class="p-2 rounded-2xl bg-[#06120b] border border-emerald-950/60 overflow-hidden">
            ${this.renderEntranceSvg(isNight)}
          </div>
        </div>

        <!-- 3 Gateway Status Cards -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          ${this.gateways.map(g => `
            <div class="p-5 rounded-2xl glass-card space-y-3 relative overflow-hidden border-t-4 ${
              g.status === 'SECURE' ? 'border-t-emerald-500' : 'border-t-amber-500 bg-amber-950/20'
            }">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold font-mono px-2 py-0.5 rounded ${
                  g.status === 'SECURE' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                }">${g.status}</span>
                <span class="text-[10px] text-slate-400 font-mono">${g.transitsToday} Transits</span>
              </div>

              <div>
                <strong class="text-sm font-bold text-white block truncate">${g.name}</strong>
                <p class="text-[10px] text-slate-400">${g.type}</p>
              </div>

              <div class="grid grid-cols-2 gap-2 text-[11px] pt-1">
                <div class="p-2 rounded-xl bg-slate-950/80 border border-emerald-950/40">
                  <span class="text-slate-500 block text-[9px]">Ambient Lux</span>
                  <strong class="text-white font-mono">${g.lux} Lux</strong>
                </div>
                <div class="p-2 rounded-xl bg-slate-950/80 border border-emerald-950/40">
                  <span class="text-slate-500 block text-[9px]">Beam Status</span>
                  <strong class="${g.beamStatus.includes('BROKEN') ? 'text-amber-400 font-bold' : 'text-emerald-400'} font-mono text-[10px] truncate block">${g.beamStatus.split(' ')[0]}</strong>
                </div>
              </div>

              <div class="pt-2 border-t border-emerald-950/60 text-[10px] space-y-1">
                <div class="flex items-center justify-between text-slate-400">
                  <span>Auto-Light Relay:</span>
                  <span class="${g.lightStatus.includes('ACTIVE') ? 'text-cyan-400 font-bold' : 'text-slate-500'} font-mono">${g.lightStatus}</span>
                </div>
                <div class="flex items-center justify-between text-slate-400">
                  <span>Last Activity:</span>
                  <span class="text-slate-300 font-mono truncate max-w-[140px]">${g.lastTransit}</span>
                </div>
              </div>
            </div>
          `).join("")}
        </div>

        <!-- Engineering Authenticity Disclaimer Box -->
        <div class="p-5 rounded-2xl glass-card space-y-2 border-l-4 border-l-cyan-500">
          <div class="flex items-center gap-2">
            <span class="text-base text-cyan-400">💡</span>
            <strong class="text-xs uppercase font-bold text-white tracking-wider">Engineering Note: Sensor Capability & Scope</strong>
          </div>
          <p class="text-xs text-slate-300 leading-relaxed">
            Light Dependent Resistors (LDRs) and photoresistor arrays operate on the principle of photoconductivity. 
            In this platform, LDRs are employed for <strong>ambient lumen sensing to automate perimeter street lights</strong> 
            and as <strong>collimated optical beam-break gates to increment transit counts</strong>. 
            LDRs do not perform facial recognition, license plate extraction, or biometric identity authentication.
          </p>
        </div>

        <!-- Security Chronological Event Log -->
        <div class="p-5 rounded-2xl glass-card space-y-3">
          <div class="flex items-center justify-between border-b border-emerald-950/60 pb-2">
            <h3 class="text-sm font-bold text-white flex items-center gap-2">
              <span>📜</span> <span>Chronological Security Event & Transit Log</span>
            </h3>
            <span class="text-[10px] text-slate-500 font-mono">${this.eventLogs.length} Entries</span>
          </div>

          <div class="space-y-2 max-h-52 overflow-y-auto text-xs">
            ${this.eventLogs.map(e => `
              <div class="p-2.5 rounded-xl bg-slate-950/80 border border-emerald-950/40 flex items-center justify-between gap-3">
                <div class="flex items-center gap-2.5">
                  <span class="px-2 py-0.5 rounded text-[9px] font-bold font-mono ${
                    e.type === 'SECURITY ALERT' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' :
                    e.type === 'LIGHTING' ? 'bg-cyan-500/20 text-cyan-300' :
                    'bg-emerald-500/20 text-emerald-300'
                  }">${e.type}</span>
                  <span class="text-slate-300 font-medium">[${e.location}]</span>
                  <span class="text-slate-200">${e.desc}</span>
                </div>
                <span class="text-slate-500 font-mono text-[10px] whitespace-nowrap">${e.timestamp}</span>
              </div>
            `).join("")}
          </div>
        </div>

      </div>
    `;
  },

  renderEntranceSvg(isNight) {
    const skyFill = isNight ? "#030a06" : "#0d2b1d";
    const lightGlow = isNight ? "block" : "none";

    return `
      <svg viewBox="0 0 900 320" class="w-full h-auto select-none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="lampGlow" cx="50%" cy="0%" r="90%">
            <stop offset="0%" stop-color="#fef08a" stop-opacity="0.6"/>
            <stop offset="100%" stop-color="#fef08a" stop-opacity="0"/>
          </radialGradient>
        </defs>

        <!-- Sky Background -->
        <rect width="900" height="320" rx="14" fill="${skyFill}"/>

        <!-- Roadway -->
        <path d="M 0 240 L 900 240" stroke="#1f2937" stroke-width="80"/>
        <path d="M 0 240 L 900 240" stroke="#facc15" stroke-width="2" stroke-dasharray="16 16"/>

        <!-- Road Curbs & Grass Verges -->
        <rect x="0" y="195" width="900" height="6" fill="#4b5563"/>
        <rect x="0" y="279" width="900" height="6" fill="#4b5563"/>

        <!-- Street Lamp 1 (Left) -->
        <g>
          <rect x="180" y="70" width="8" height="130" fill="#64748b"/>
          <path d="M 184 70 L 220 70" stroke="#64748b" stroke-width="6"/>
          <circle cx="220" cy="74" r="7" fill="${isNight ? '#fde047' : '#94a3b8'}"/>
          <polygon points="190,74 250,74 310,240 130,240" fill="url(#lampGlow)" style="display:${lightGlow};"/>
        </g>

        <!-- Street Lamp 2 (Right) -->
        <g>
          <rect x="700" y="70" width="8" height="130" fill="#64748b"/>
          <path d="M 704 70 L 668 70" stroke="#64748b" stroke-width="6"/>
          <circle cx="668" cy="74" r="7" fill="${isNight ? '#fde047' : '#94a3b8'}"/>
          <polygon points="638,74 698,74 758,240 578,240" fill="url(#lampGlow)" style="display:${lightGlow};"/>
        </g>

        <!-- Entrance Gate Posts & LDR Sensor Assembly (Center) -->
        <!-- Post Left (IR/Laser Emitter) -->
        <rect x="420" y="160" width="18" height="40" rx="4" fill="#0f172a" stroke="#10b981" stroke-width="2"/>
        <circle cx="435" cy="180" r="4" fill="#ef4444"/>

        <!-- Post Right (LDR Detector Receiver) -->
        <rect x="420" y="280" width="18" height="40" rx="4" fill="#0f172a" stroke="#10b981" stroke-width="2"/>
        <circle cx="435" cy="295" r="4" fill="#10b981"/>

        <!-- Optical Beam (Red Dashed Line) -->
        <path d="M 435 184 L 435 291" stroke="#ef4444" stroke-width="2.5" stroke-dasharray="4 3"/>
        <text x="445" y="235" fill="#f87171" font-size="9" font-family="monospace">LDR Optical Beam</text>

        <!-- Guard Booth & Ambient LDR Dome (North Side) -->
        <rect x="360" y="110" width="80" height="85" rx="8" fill="#0e261a" stroke="#10b981" stroke-width="2"/>
        <text x="400" y="140" text-anchor="middle" font-size="16">🏢</text>
        <text x="400" y="160" text-anchor="middle" fill="#ffffff" font-size="9" font-weight="bold">Portal 1</text>
        <text x="400" y="174" text-anchor="middle" fill="#34d399" font-size="8" font-family="monospace">${this.ambientLux} Lux</text>

        <!-- LDR Sensor Dome on roof -->
        <circle cx="400" cy="106" r="6" fill="#facc15" stroke="#ffffff" stroke-width="1.5"/>
        <text x="400" y="96" text-anchor="middle" fill="#facc15" font-size="8" font-family="monospace">Ambient LDR</text>

        <!-- Status Sign -->
        <rect x="340" y="20" width="220" height="40" rx="10" fill="#022c19" stroke="#10b981" stroke-width="1.5"/>
        <text x="450" y="38" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="bold">Village Perimeter Gate Portal 1</text>
        <text x="450" y="52" text-anchor="middle" fill="${isNight ? '#38bdf8' : '#86efac'}" font-size="9" font-family="monospace">
          Auto-Lighting: ${this.autoLightingState}
        </text>
      </svg>
    `;
  }
};

window.VillageSecurity = VillageSecurity;
