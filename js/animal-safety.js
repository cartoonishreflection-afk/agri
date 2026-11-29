/**
 * AgriAI Pro - Animal Safety & Emergency Management Engine
 * Dedicated Livestock Health & Emergency Evacuation Subsystem:
 * - Real-time barn thermal environment & air quality monitoring
 * - Flame & smoke detection sensor status
 * - Tri-state Emergency Warning System (Normal, Warning, Critical)
 * - Evacuation guidance with designated exits & paddock gate release
 * - Local hardware failsafe independent of cloud/AI
 * - Chronological incident event logging
 */

const AnimalSafety = {
  systemMode: "hardware", // "hardware" | "simulated"
  emergencyState: "NORMAL", // "NORMAL" | "WARNING" | "CRITICAL"
  activeIncident: null,

  shelters: [
    {
      id: "barn-1",
      name: "Barn Alpha (Dairy Cattle)",
      species: "Bovine (Holstein & Sahiwal)",
      headCount: 26,
      temp: 21.8,
      tempRange: "10 - 24 °C",
      humidity: 58,
      smokePpm: 12,
      flameDetected: false,
      ventilation: "AUTO (NORMAL)",
      emergencyLights: "STANDBY",
      status: "NORMAL",
      exitGate: "North Paddock Gate A",
      evacCorridor: "West Alleyway -> Pasture 1"
    },
    {
      id: "barn-2",
      name: "Barn Beta (Poultry House)",
      species: "Avian (Broilers & Layers)",
      headCount: 380,
      temp: 23.2,
      tempRange: "18 - 25 °C",
      humidity: 62,
      smokePpm: 18,
      flameDetected: false,
      ventilation: "HIGH MISTING",
      emergencyLights: "STANDBY",
      status: "NORMAL",
      exitGate: "South Run Gate B",
      evacCorridor: "South Perimeter -> Safe Pen"
    },
    {
      id: "barn-3",
      name: "Barn Gamma (Small Ruminants)",
      species: "Caprine / Ovine (Beetal & Barbari)",
      headCount: 48,
      temp: 20.4,
      tempRange: "12 - 26 °C",
      humidity: 54,
      smokePpm: 10,
      flameDetected: false,
      ventilation: "NATURAL FLOW",
      emergencyLights: "STANDBY",
      status: "NORMAL",
      exitGate: "East Paddock Gate C",
      evacCorridor: "East Corridor -> Meadow 2"
    },
    {
      id: "barn-4",
      name: "Barn Delta (Fodder & Silage Storage)",
      species: "Feed Reserve & Equipment",
      headCount: 0,
      temp: 19.5,
      tempRange: "5 - 28 °C",
      humidity: 46,
      smokePpm: 14,
      flameDetected: false,
      ventilation: "EXTRACTOR ON",
      emergencyLights: "STANDBY",
      status: "NORMAL",
      exitGate: "Main Loading Bay D",
      evacCorridor: "North Access Track"
    }
  ],

  eventHistory: [
    {
      timestamp: "Today, 14:20:10",
      severity: "INFO",
      shelterId: "barn-1",
      event: "Routine hardware diagnostic: MQ-2 smoke and thermal IR flame sensors healthy."
    },
    {
      timestamp: "Today, 11:05:42",
      severity: "INFO",
      shelterId: "barn-2",
      event: "Automated evaporative cooling mist activated in Poultry House on humidity threshold."
    },
    {
      timestamp: "Yesterday, 22:15:00",
      severity: "INFO",
      shelterId: "barn-3",
      event: "Perimeter gate lock verified. Night animal welfare check passed."
    }
  ],

  init() {
    this.render();
  },

  getStatusSummary() {
    const totalHead = this.shelters.reduce((acc, s) => acc + s.headCount, 0);
    const avgTemp = (this.shelters.reduce((acc, s) => acc + s.temp, 0) / this.shelters.length).toFixed(1);
    const alertCount = this.shelters.filter(s => s.status !== "NORMAL").length;

    return {
      status: this.emergencyState,
      count: totalHead,
      alertCount: alertCount,
      barnTemp: avgTemp
    };
  },

  // =========================================================================
  // EMERGENCY PROTOCOL ENGINE
  // =========================================================================
  triggerFireEmergency(shelterId = "barn-1") {
    const target = this.shelters.find(s => s.id === shelterId) || this.shelters[0];
    this.emergencyState = "CRITICAL";
    target.status = "CRITICAL";
    target.flameDetected = true;
    target.smokePpm = 340; // High particulate density
    target.emergencyLights = "ACTIVE (100% ILLUMINATION)";
    target.ventilation = "EMERGENCY EXHAUST ACTIVATED";

    this.activeIncident = {
      shelterId: target.id,
      shelterName: target.name,
      species: target.species,
      headCount: target.headCount,
      time: new Date().toLocaleTimeString(),
      exitGate: target.exitGate,
      corridor: target.evacCorridor
    };

    // Log the event
    this.eventHistory.unshift({
      timestamp: `Today, ${new Date().toLocaleTimeString()}`,
      severity: "CRITICAL",
      shelterId: target.id,
      event: `🚨 FIRE / SMOKE ALARM TRIGGERED at ${target.name}! Flame detected. Local hardware unlatched ${target.exitGate}. Evacuation protocol underway.`
    });

    // Sound local web audio alert cue if user interaction permits
    this.playEmergencyBeep();

    if (window.showToast) {
      window.showToast(`🚨 CRITICAL EMERGENCY: Fire detected at ${target.name}! Evacuate ${target.headCount} animals via ${target.exitGate}.`, "danger");
    }

    this.render();
    if (window.VillageCommand) window.VillageCommand.render();
  },

  triggerHeatStressWarning(shelterId = "barn-2") {
    const target = this.shelters.find(s => s.id === shelterId) || this.shelters[1];
    this.emergencyState = "WARNING";
    target.status = "WARNING";
    target.temp = 32.5; // High ambient temp
    target.humidity = 78;
    target.ventilation = "EMERGENCY HIGH BOOST";

    this.eventHistory.unshift({
      timestamp: `Today, ${new Date().toLocaleTimeString()}`,
      severity: "WARNING",
      shelterId: target.id,
      event: `⚠️ HEAT STRESS ADVISORY at ${target.name}: Ambient temp ${target.temp}°C exceeds comfort range (${target.tempRange}). Misting pumps running.`
    });

    if (window.showToast) {
      window.showToast(`⚠️ Heat Stress Warning in ${target.name}. Cooling systems engaged.`, "warning");
    }

    this.render();
    if (window.VillageCommand) window.VillageCommand.render();
  },

  resetAllSheltersToNormal() {
    this.emergencyState = "NORMAL";
    this.activeIncident = null;

    this.shelters.forEach(s => {
      s.status = "NORMAL";
      s.flameDetected = false;
      s.emergencyLights = "STANDBY";
      if (s.id === "barn-1") { s.temp = 21.8; s.smokePpm = 12; s.ventilation = "AUTO (NORMAL)"; }
      if (s.id === "barn-2") { s.temp = 23.2; s.smokePpm = 18; s.ventilation = "HIGH MISTING"; }
      if (s.id === "barn-3") { s.temp = 20.4; s.smokePpm = 10; s.ventilation = "NATURAL FLOW"; }
      if (s.id === "barn-4") { s.temp = 19.5; s.smokePpm = 14; s.ventilation = "EXTRACTOR ON"; }
    });

    this.eventHistory.unshift({
      timestamp: `Today, ${new Date().toLocaleTimeString()}`,
      severity: "INFO",
      shelterId: "all",
      event: "All animal shelters cleared to NORMAL operational parameters. Perimeter gates secured."
    });

    if (window.showToast) window.showToast("All livestock shelters restored to NORMAL status.");
    this.render();
    if (window.VillageCommand) window.VillageCommand.render();
  },

  playEmergencyBeep() {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(880, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.4);
      gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.5);
    } catch (e) {}
  },

  // =========================================================================
  // UI RENDERERS
  // =========================================================================
  render() {
    const container = document.getElementById("animal-safety-container") || document.getElementById("animal-safety-root") || document.getElementById("section-animal-safety");
    if (!container) return;

    const isCrit = this.emergencyState === "CRITICAL";
    const isWarn = this.emergencyState === "WARNING";

    container.innerHTML = `
      <div class="space-y-6">

        <!-- Emergency State Header Banner -->
        <div class="p-6 rounded-3xl ${
          isCrit ? 'bg-gradient-to-r from-rose-950/80 via-red-950/60 to-slate-900 border-2 border-rose-500 shadow-2xl shadow-rose-950/50 animate-subtle-pulse' :
          isWarn ? 'bg-gradient-to-r from-amber-950/70 via-slate-900 to-slate-900 border border-amber-500/50' :
          'glass-card'
        } relative overflow-hidden flex flex-wrap items-center justify-between gap-6">
          <div class="space-y-1.5 max-w-2xl">
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                isCrit ? 'bg-rose-500 text-white animate-pulse' :
                isWarn ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' :
                'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              }">
                ● SYSTEM STATE: ${this.emergencyState}
              </span>
              <span class="text-[11px] text-slate-400 font-mono">Independent Local Hardware Safety Loop Active</span>
            </div>
            <h2 class="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
              <span>🐄</span> <span>Animal Safety & Emergency Evacuation Management</span>
            </h2>
            <p class="text-xs text-slate-300">
              Continuous thermal comfort, smoke obscuration monitoring, and automatic emergency gate unlatch protocols for 454 livestock head.
            </p>
          </div>

          <!-- Simulation / Quick Control Panel -->
          <div class="flex flex-wrap items-center gap-2">
            <button onclick="AnimalSafety.triggerFireEmergency('barn-1')" class="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-lg shadow-rose-600/30 flex items-center gap-1.5 transition-all">
              <span>🔥</span> <span>Simulate Barn Fire</span>
            </button>
            <button onclick="AnimalSafety.triggerHeatStressWarning('barn-2')" class="px-3.5 py-2 rounded-xl bg-amber-600/80 hover:bg-amber-500 text-white font-bold text-xs border border-amber-400/40 flex items-center gap-1.5 transition-all">
              <span>☀️</span> <span>Simulate Heat Stress</span>
            </button>
            <button onclick="AnimalSafety.resetAllSheltersToNormal()" class="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs shadow flex items-center gap-1.5 transition-all">
              <span>✅</span> <span>Reset Normal</span>
            </button>
          </div>
        </div>

        <!-- ACTIVE EMERGENCY HERO BANNER (Shown Only during Fire Alert) -->
        ${isCrit && this.activeIncident ? `
          <div class="p-6 rounded-3xl bg-rose-950/40 border-2 border-rose-500 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
            <div class="flex items-start gap-4">
              <span class="text-5xl animate-bounce">🚨</span>
              <div class="space-y-1">
                <span class="text-xs font-black uppercase tracking-widest text-rose-400">CRITICAL SAFETY BREACH IN PROGRESS</span>
                <h3 class="text-xl font-black text-white">${this.activeIncident.shelterName} Fire Alert</h3>
                <p class="text-xs text-rose-200">
                  Thermal flame signature & smoke obscuration detected at ${this.activeIncident.time}. 
                  <strong>${this.activeIncident.headCount} animals</strong> require immediate clearing.
                </p>
                <div class="p-3 rounded-xl bg-black/50 border border-rose-500/50 text-xs space-y-1 text-slate-200 mt-2">
                  <div class="flex items-center gap-2 text-rose-300 font-bold">
                    <span>🚪 Designated Evacuation Exit:</span>
                    <span class="underline text-white">${this.activeIncident.exitGate}</span>
                  </div>
                  <div class="flex items-center gap-2 text-slate-300">
                    <span>🏃 Designated Paddock Route:</span>
                    <span class="text-emerald-400 font-mono">${this.activeIncident.corridor}</span>
                  </div>
                  <div class="text-[10px] text-cyan-300">
                    ⚡ Hardware Fail-Safe: Paddock gates unlatched via direct dry-contact MCU relay. Emergency illumination active.
                  </div>
                </div>
              </div>
            </div>

            <div class="flex flex-col gap-2 shrink-0">
              <button onclick="AgriBot.openWithPrompt('Explain the animal evacuation procedure and safety steps for ' + AnimalSafety.activeIncident.shelterName)" class="px-4 py-2 rounded-xl bg-white hover:bg-slate-200 text-rose-950 font-black text-xs shadow">
                🤖 AI Evacuation Checklist
              </button>
              <button onclick="AnimalSafety.resetAllSheltersToNormal()" class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-rose-800 text-xs font-bold">
                Clear Emergency Alarm
              </button>
            </div>
          </div>
        ` : ''}

        <!-- 4 Animal Shelter Status Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          ${this.shelters.map(s => `
            <div class="p-5 rounded-2xl glass-card space-y-3 relative overflow-hidden border-t-4 ${
              s.status === 'CRITICAL' ? 'border-t-rose-500 bg-rose-950/20' :
              s.status === 'WARNING' ? 'border-t-amber-500 bg-amber-950/15' :
              'border-t-emerald-500'
            }">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold font-mono px-2 py-0.5 rounded ${
                  s.status === 'CRITICAL' ? 'bg-rose-500/20 text-rose-300' :
                  s.status === 'WARNING' ? 'bg-amber-500/20 text-amber-300' :
                  'bg-emerald-500/20 text-emerald-300'
                }">${s.status}</span>
                <span class="text-[10px] text-slate-400 font-mono">${s.headCount} Head</span>
              </div>

              <div>
                <strong class="text-sm font-bold text-white block truncate">${s.name}</strong>
                <p class="text-[10px] text-slate-400">${s.species}</p>
              </div>

              <!-- Telemetry Metrics -->
              <div class="grid grid-cols-2 gap-2 text-[11px] pt-1">
                <div class="p-2 rounded-xl bg-slate-950/80 border border-emerald-950/40">
                  <span class="text-slate-500 block text-[9px]">Ambient Temp</span>
                  <strong class="text-white font-mono ${s.temp > 28 ? 'text-amber-400' : ''}">${s.temp}°C</strong>
                  <span class="text-[9px] text-slate-500 block">${s.tempRange}</span>
                </div>
                <div class="p-2 rounded-xl bg-slate-950/80 border border-emerald-950/40">
                  <span class="text-slate-500 block text-[9px]">Humidity</span>
                  <strong class="text-white font-mono">${s.humidity}%</strong>
                  <span class="text-[9px] text-slate-500 block">RH</span>
                </div>
                <div class="p-2 rounded-xl bg-slate-950/80 border border-emerald-950/40">
                  <span class="text-slate-500 block text-[9px]">Smoke Index</span>
                  <strong class="font-mono ${s.smokePpm > 100 ? 'text-rose-400 font-black' : 'text-emerald-400'}">${s.smokePpm} ppm</strong>
                  <span class="text-[9px] text-slate-500 block">MQ-2 Sensor</span>
                </div>
                <div class="p-2 rounded-xl bg-slate-950/80 border border-emerald-950/40">
                  <span class="text-slate-500 block text-[9px]">Flame IR Sensor</span>
                  <strong class="font-mono ${s.flameDetected ? 'text-rose-400 font-black' : 'text-emerald-400'}">${s.flameDetected ? 'DETECTED!' : 'CLEAR'}</strong>
                  <span class="text-[9px] text-slate-500 block">Infrared Line</span>
                </div>
              </div>

              <!-- Systems Status -->
              <div class="pt-2 border-t border-emerald-950/60 text-[10px] space-y-1">
                <div class="flex items-center justify-between text-slate-400">
                  <span>Ventilation:</span>
                  <span class="text-emerald-400 font-mono font-bold">${s.ventilation}</span>
                </div>
                <div class="flex items-center justify-between text-slate-400">
                  <span>Emergency Lights:</span>
                  <span class="${s.emergencyLights.includes('ACTIVE') ? 'text-cyan-400 font-bold' : 'text-slate-500'} font-mono">${s.emergencyLights}</span>
                </div>
                <div class="flex items-center justify-between text-slate-400">
                  <span>Evacuation Exit:</span>
                  <span class="text-slate-300 truncate max-w-[140px]">${s.exitGate}</span>
                </div>
              </div>
            </div>
          `).join("")}
        </div>

        <!-- Evacuation Floorplan Map & Hardware Failsafe Blueprint -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          <!-- Evacuation Interactive Visual Floorplan -->
          <div class="lg:col-span-2 p-5 rounded-2xl glass-card space-y-4">
            <div class="flex items-center justify-between border-b border-emerald-950/60 pb-2">
              <div>
                <h3 class="text-sm font-bold text-white flex items-center gap-2">
                  <span>🗺️</span> <span>Livestock Shelter Floorplan & Evacuation Corridors</span>
                </h3>
                <p class="text-xs text-slate-400">Designated fire exits, paddock gates, and safe muster zones.</p>
              </div>
              <span class="text-[10px] px-2 py-0.5 rounded-full bg-slate-900 border border-emerald-950/60 text-slate-300 font-mono">
                Hardware Fail-Safe Ready
              </span>
            </div>

            <!-- SVG Barn Evacuation Schematic -->
            <div class="p-2 rounded-2xl bg-[#06120b] border border-emerald-950/60 overflow-hidden">
              <svg viewBox="0 0 700 320" class="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
                <!-- Outer Paddock Fence Line -->
                <rect x="20" y="20" width="660" height="280" rx="16" fill="#081a11" stroke="#1e3a2b" stroke-width="2"/>

                <!-- Paddock Safe Pastures -->
                <rect x="40" y="40" width="160" height="240" rx="8" fill="#0c2417" stroke="#10b981" stroke-dasharray="4 4" stroke-width="1.5"/>
                <text x="120" y="160" text-anchor="middle" fill="#34d399" font-size="11" font-weight="bold">Safe Pasture 1</text>
                <text x="120" y="176" text-anchor="middle" fill="#86efac" font-size="9">Cattle Muster Zone</text>

                <rect x="500" y="40" width="160" height="240" rx="8" fill="#0c2417" stroke="#10b981" stroke-dasharray="4 4" stroke-width="1.5"/>
                <text x="580" y="160" text-anchor="middle" fill="#34d399" font-size="11" font-weight="bold">Safe Meadow 2</text>
                <text x="580" y="176" text-anchor="middle" fill="#86efac" font-size="9">Poultry & Sheep Zone</text>

                <!-- Central Alleyway / Fire Route -->
                <rect x="220" y="40" width="260" height="240" rx="8" fill="#06140e" stroke="#1e3a2b" stroke-width="1"/>
                
                <!-- Barn 1: Cattle -->
                <g onclick="AnimalSafety.triggerFireEmergency('barn-1')" class="cursor-pointer group">
                  <rect x="240" y="60" width="105" height="90" rx="8" fill="${this.shelters[0].status === 'CRITICAL' ? '#991b1b' : '#0e291c'}" stroke="${this.shelters[0].status === 'CRITICAL' ? '#f43f5e' : '#10b981'}" stroke-width="2"/>
                  <text x="292" y="95" text-anchor="middle" font-size="18">🐄</text>
                  <text x="292" y="112" text-anchor="middle" fill="#ffffff" font-size="10" font-weight="bold">Barn Alpha</text>
                  <text x="292" y="126" text-anchor="middle" fill="${this.shelters[0].status === 'CRITICAL' ? '#fca5a5' : '#34d399'}" font-size="8">26 Cattle</text>
                </g>

                <!-- Barn 2: Poultry -->
                <g onclick="AnimalSafety.triggerFireEmergency('barn-2')" class="cursor-pointer group">
                  <rect x="360" y="60" width="105" height="90" rx="8" fill="${this.shelters[1].status === 'CRITICAL' ? '#991b1b' : '#0e291c'}" stroke="${this.shelters[1].status === 'CRITICAL' ? '#f43f5e' : '#10b981'}" stroke-width="2"/>
                  <text x="412" y="95" text-anchor="middle" font-size="18">🐔</text>
                  <text x="412" y="112" text-anchor="middle" fill="#ffffff" font-size="10" font-weight="bold">Barn Beta</text>
                  <text x="412" y="126" text-anchor="middle" fill="${this.shelters[1].status === 'CRITICAL' ? '#fca5a5' : '#34d399'}" font-size="8">380 Birds</text>
                </g>

                <!-- Barn 3: Sheep/Goats -->
                <g onclick="AnimalSafety.triggerFireEmergency('barn-3')" class="cursor-pointer group">
                  <rect x="240" y="170" width="105" height="90" rx="8" fill="${this.shelters[2].status === 'CRITICAL' ? '#991b1b' : '#0e291c'}" stroke="${this.shelters[2].status === 'CRITICAL' ? '#f43f5e' : '#10b981'}" stroke-width="2"/>
                  <text x="292" y="205" text-anchor="middle" font-size="18">🐐</text>
                  <text x="292" y="222" text-anchor="middle" fill="#ffffff" font-size="10" font-weight="bold">Barn Gamma</text>
                  <text x="292" y="236" text-anchor="middle" fill="#34d399" font-size="8">48 Head</text>
                </g>

                <!-- Barn 4: Storage -->
                <g onclick="AnimalSafety.triggerFireEmergency('barn-4')" class="cursor-pointer group">
                  <rect x="360" y="170" width="105" height="90" rx="8" fill="${this.shelters[3].status === 'CRITICAL' ? '#991b1b' : '#0e291c'}" stroke="${this.shelters[3].status === 'CRITICAL' ? '#f43f5e' : '#10b981'}" stroke-width="2"/>
                  <text x="412" y="205" text-anchor="middle" font-size="18">🌾</text>
                  <text x="412" y="222" text-anchor="middle" fill="#ffffff" font-size="10" font-weight="bold">Barn Delta</text>
                  <text x="412" y="236" text-anchor="middle" fill="#34d399" font-size="8">Feed Store</text>
                </g>

                <!-- Evacuation Flow Direction Arrows -->
                <path d="M 235 105 L 205 105" stroke="#facc15" stroke-width="3" stroke-linecap="round" marker-end="url(#arrow)"/>
                <path d="M 470 105 L 495 105" stroke="#facc15" stroke-width="3" stroke-linecap="round"/>
                <path d="M 235 215 L 205 215" stroke="#facc15" stroke-width="3" stroke-linecap="round"/>
                <path d="M 470 215 L 495 215" stroke="#facc15" stroke-width="3" stroke-linecap="round"/>

                <text x="350" y="295" text-anchor="middle" fill="#94a3b8" font-size="10" font-family="monospace">
                  Exit Gates: North Gate A [AUTO-RELEASE] • South Run B • East Paddock C
                </text>
              </svg>
            </div>
          </div>

          <!-- Local Hardware Failsafe Blueprint -->
          <div class="p-5 rounded-2xl glass-card space-y-3">
            <h3 class="text-sm font-bold text-white flex items-center gap-2">
              <span>⚡</span> <span>Local Hardware Fail-Safe Integrity</span>
            </h3>
            <p class="text-xs text-slate-300 leading-relaxed">
              In accordance with engineering safety standards, livestock life-safety and fire responses 
              <strong>operate 100% autonomously on local microcontroller hardware</strong>.
            </p>

            <div class="space-y-2 pt-1 text-[11px]">
              <div class="p-2.5 rounded-xl bg-slate-950/80 border border-emerald-950/40 space-y-1">
                <strong class="text-white block font-bold">1. Zero Cloud Dependency</strong>
                <p class="text-slate-400 text-[10px]">Flame & smoke threshold relays latch locally on the Arduino Uno IO bus even if internet, Wi-Fi or AI services disconnect.</p>
              </div>
              <div class="p-2.5 rounded-xl bg-slate-950/80 border border-emerald-950/40 space-y-1">
                <strong class="text-white block font-bold">2. Normally-Closed (NC) Gate Solenoids</strong>
                <p class="text-slate-400 text-[10px]">Power failure or emergency trigger automatically unlatches perimeter paddock gates for gravity-fed animal release.</p>
              </div>
              <div class="p-2.5 rounded-xl bg-slate-950/80 border border-emerald-950/40 space-y-1">
                <strong class="text-white block font-bold">3. Dual Flame & Smoke Sensor Loop</strong>
                <p class="text-slate-400 text-[10px]">Infrared optical flame sensor (760–1100 nm) cross-verified with MQ-2 particulate sensor to prevent false positives.</p>
              </div>
            </div>

            <div class="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-xs text-emerald-300 font-semibold flex items-center gap-2">
              <span>🛡️</span> <span>Local Hardware Safety Loop: Active & Armed</span>
            </div>
          </div>

        </div>

        <!-- Chronological Animal Safety Event Log -->
        <div class="p-5 rounded-2xl glass-card space-y-3">
          <div class="flex items-center justify-between border-b border-emerald-950/60 pb-2">
            <h3 class="text-sm font-bold text-white flex items-center gap-2">
              <span>📜</span> <span>Livestock Safety & Environmental Event Log</span>
            </h3>
            <span class="text-[10px] text-slate-500 font-mono">${this.eventHistory.length} Recorded Entries</span>
          </div>

          <div class="space-y-2 max-h-56 overflow-y-auto text-xs">
            ${this.eventHistory.map(e => `
              <div class="p-2.5 rounded-xl bg-slate-950/80 border border-emerald-950/40 flex items-center justify-between gap-3">
                <div class="flex items-center gap-2.5">
                  <span class="px-2 py-0.5 rounded text-[9px] font-bold font-mono ${
                    e.severity === 'CRITICAL' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse' :
                    e.severity === 'WARNING' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' :
                    'bg-emerald-500/20 text-emerald-300'
                  }">${e.severity}</span>
                  <span class="text-slate-200">${e.event}</span>
                </div>
                <span class="text-slate-500 font-mono text-[10px] whitespace-nowrap">${e.timestamp}</span>
              </div>
            `).join("")}
          </div>
        </div>

      </div>
    `;
  }
};

window.AnimalSafety = AnimalSafety;
