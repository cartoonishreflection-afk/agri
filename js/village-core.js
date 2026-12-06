/**
 * AgriAI Pro — Village Intelligence Core (VIC)
 * Module: js/village-core.js
 * 
 * Central Intelligence Layer uniting all 13 modules of the smart village:
 * "ONE VILLAGE. ONE INTELLIGENCE. MULTIPLE INTERCONNECTED SYSTEMS."
 * 
 * 1. Smart Agriculture OS
 * 2. AI Crop Doctor
 * 3. AgriSoil: Smart Soil Health Advisor
 * 4. Solar Microgrid OS
 * 5. AgriHydro (Kratky Method)
 * 6. AGRI-MAT Research & Manufacturing
 * 7. Animal Safety & Emergency Management
 * 8. Village Security & Perimeter Management
 * 9. Village Resource Intelligence Engine (VRIE)
 * 10. Predictive Maintenance Intelligence (PMI)
 * 11. Advanced What-If Village Simulator (WIVS)
 * 12. Explainable AI (XAI) Decision Engine
 * 13. Village Sustainability Score (VSS)
 */

const VillageCore = (function () {
  'use strict';

  let activeTab = 'overview'; // 'overview' | 'cross_reasoning' | 'resources' | 'maintenance' | 'circular'
  let lastEvaluationTime = new Date();

  // Multi-System Cross-Reasoning Rules & Active Evaluations
  function evaluateMultiSystem() {
    lastEvaluationTime = new Date();
    const insights = [];

    // Gather states safely
    const soilMoisture = (window.appState && window.appState.moisture) || 48.0;
    const isRaining = (window.appState && window.appState.rain) || false;
    const solarGen = (window.SolarEnergy && window.SolarEnergy.data && window.SolarEnergy.data.pvGenerationKW) || 8.4;
    const batterySoC = (window.SolarEnergy && window.SolarEnergy.data && window.SolarEnergy.data.batterySoC) || 82;
    const fireAlert = (window.AnimalSafety && window.AnimalSafety.data && window.AnimalSafety.data.fireAlert) || false;
    const barnTemp = (window.AnimalSafety && window.AnimalSafety.data && window.AnimalSafety.data.barnTemp) || 24.5;
    const perimeterAlert = (window.VillageSecurity && window.VillageSecurity.data && window.VillageSecurity.data.nightAlert) || false;
    const reservoirLevel = (window.VillageResources && typeof window.VillageResources.getData === 'function' ? window.VillageResources.getData().water.reservoirLevelPct : window.VillageResources?.inventory?.water?.fillPct) || 72;

    // Rule 1: Heavy Rain / Storm Coordination
    if (isRaining || soilMoisture > 75) {
      insights.push({
        id: 'vic-rain-storm',
        category: 'WATER & CROP COORDINATION',
        severity: 'INFO',
        title: 'Monsoon Saturation & Energy Redirection Protocol',
        action: 'Lock out agricultural irrigation pumps (Relay 1 & 2), divert roof runoff to secondary storage (850k L), and reroute excess solar generation to AGRI-MAT composite heat curing presses.',
        affectedSystems: ['Smart Agriculture OS', 'Water Reservoir', 'Solar Microgrid', 'AGRI-MAT'],
        xaiConfidence: 96.5,
        status: 'ACTIVE'
      });
    }

    // Rule 2: Low Microgrid Battery Power Prioritization
    if (batterySoC < 35) {
      insights.push({
        id: 'vic-battery-low',
        category: 'ENERGY CURTAILMENT',
        severity: 'WARNING',
        title: 'Microgrid Battery Conservation: Critical Life-Support Priority',
        action: 'Curtail non-critical daytime field pumps. Strictly preserve 30% battery buffer for livestock barn ventilation, emergency illumination, and Perimeter Security Gate RF sensors.',
        affectedSystems: ['Solar Microgrid', 'Animal Safety', 'Village Security', 'Smart Agriculture'],
        xaiConfidence: 94.0,
        status: 'ENFORCED'
      });
    }

    // Rule 3: Livestock Barn Emergency & Water Rerouting
    if (fireAlert || barnTemp > 38) {
      insights.push({
        id: 'vic-barn-emergency',
        category: 'LIFE SAFETY & EVACUATION',
        severity: 'CRITICAL',
        title: 'Barn Thermal Hazard: Emergency Suppression & Zone Isolation',
        action: 'Sound Shelter 2 emergency sirens, highlight evacuation route to North Meadow on 3D Twin, engage 2-bar booster pump for fire suppression manifold, and dispatch SMS alert to village emergency responder.',
        affectedSystems: ['Animal Safety', '3D Digital Twin', 'Water Infrastructure', 'Village Security'],
        xaiConfidence: 99.8,
        status: 'ALERT TRIGGERED'
      });
    }

    // Rule 4: Soil Health & Organic Recovery Cross-Correlations
    if (window.AgriSoil) {
      const soilSummary = window.AgriSoil.getSoilSummary();
      if (soilSummary.overallHealthScore < 70) {
        insights.push({
          id: 'vic-soil-health',
          category: 'AGRONOMIC RESTORATION',
          severity: 'ADVISORY',
          title: 'Soil Organic Carbon Restoration via Circular Composting',
          action: 'AgriSoil detects organic carbon deficit (<0.50%). Interlink with Agricultural Circular Economy Tracker to divert 15% post-harvest crop stubble into enriched farm compost heaps instead of single-use disposal.',
          affectedSystems: ['AgriSoil Health', 'Circular Economy', 'Smart Agriculture'],
          xaiConfidence: 91.2,
          status: 'RECOMMENDED'
        });
      }
    }

    // Rule 5: Kratky Hydroponic Polyhouse Climate Link
    if (window.AgriHydro) {
      insights.push({
        id: 'vic-kratky-link',
        category: 'PROTECTED CULTIVATION',
        severity: 'NORMAL',
        title: 'Passive Kratky Buffer Optimization',
        action: 'Air-gap oxygenation layer is stable (4.5 cm). Passive nutrient solution buffer supports 9.5 days autonomy with zero continuous pumping energy required.',
        affectedSystems: ['AgriHydro', 'Solar Microgrid', 'Water Intelligence'],
        xaiConfidence: 95.0,
        status: 'STABLE'
      });
    }

    // Rule 6: Circular Biomass to AGRI-MAT Board Processing
    if (window.CircularEconomy) {
      const circData = window.CircularEconomy.getBalances();
      if (circData.baledInventoryTons > 5) {
        insights.push({
          id: 'vic-circular-press',
          category: 'CIRCULAR MANUFACTURING',
          severity: 'NORMAL',
          title: 'Surplus Crop Residue Available for AGRI-MAT Board Pressing',
          action: `Baled inventory stands at ${circData.baledInventoryTons} tonnes. Solar microgrid generation is sufficient (+${solarGen} kW) to operate the hydraulic composite cold-press for Batch #${circData.boardProductionBatches + 1}.`,
          affectedSystems: ['Circular Economy', 'AGRI-MAT', 'Solar Microgrid'],
          xaiConfidence: 93.4,
          status: 'READY'
        });
      }
    }

    return insights;
  }

  /**
   * Render the Village Intelligence Core central command interface
   */
  function renderCommandHub(containerId) {
    const target = document.getElementById(containerId || 'village-core-hub-container');
    if (!target) return;

    const insights = evaluateMultiSystem();
    const isEmergency = insights.some(i => i.severity === 'CRITICAL');
    const isWarning = insights.some(i => i.severity === 'WARNING');
    const systemStatus = isEmergency ? 'CRITICAL' : (isWarning ? 'WARNING' : 'OPTIMAL');

    target.innerHTML = `
      <!-- TOP COMMAND BANNER -->
      <div class="rounded-3xl bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950/80 border-2 ${isEmergency ? 'border-rose-500 bg-rose-950/20' : (isWarning ? 'border-amber-500 bg-amber-950/20' : 'border-emerald-500/40')} p-6 shadow-2xl relative overflow-hidden">
        <div class="absolute -right-8 -bottom-8 opacity-10 text-9xl select-none pointer-events-none">🏛️</div>
        
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div class="flex flex-wrap items-center gap-2 mb-2">
              <span class="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${isEmergency ? 'bg-rose-500 text-white' : (isWarning ? 'bg-amber-500 text-black' : 'bg-emerald-500 text-black')} shadow-md">
                ${systemStatus} ECOSYSTEM HEALTH
              </span>
              <span class="text-xs font-mono text-slate-400">
                VIC v4.6 • ONE VILLAGE • ONE INTELLIGENCE • 13 INTEGRATED SYSTEMS
              </span>
            </div>
            <h1 class="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-3">
              <span>🏛️</span> Village Intelligence Core (VIC)
            </h1>
            <p class="text-xs sm:text-sm text-slate-300 mt-1 max-w-3xl leading-relaxed">
              Real-time multi-variable orchestration synchronizing agriculture, soil restoration, renewable microgrid, Kratky hydroponics, AGRI-MAT composite manufacturing, and village safety.
            </p>
          </div>

          <!-- Quick Action Buttons -->
          <div class="flex flex-wrap items-center gap-2.5 shrink-0">
            <button onclick="VillageCore.openAgriBotModal()" class="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition-all shadow-lg shadow-purple-600/30 flex items-center gap-2">
              <span>🤖</span> AgriBot Village Assistant
            </button>
            <button onclick="VillageCore.openEnergyBriefModal()" class="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs transition-all shadow-lg shadow-amber-500/30 flex items-center gap-2">
              <span>⚡</span> Energy Brief
            </button>
            <button onclick="VillageCore.triggerSystemSync()" class="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all flex items-center gap-1.5">
              <span>🔄</span> Sync All (Telemetry)
            </button>
          </div>
        </div>
      </div>

      <!-- NAVIGATION TABS FOR VILLAGE COMMAND -->
      <div class="flex flex-wrap gap-2 border-b border-slate-800 pb-2">
        <button onclick="VillageCore.switchTab('overview')" id="vic-tab-overview" class="px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'overview' ? 'bg-emerald-500 text-black shadow-md' : 'bg-slate-900 text-slate-400 hover:text-white'}">
          🗺️ Topology & 13-Module Health
        </button>
        <button onclick="VillageCore.switchTab('cross_reasoning')" id="vic-tab-cross_reasoning" class="px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'cross_reasoning' ? 'bg-emerald-500 text-black shadow-md' : 'bg-slate-900 text-slate-400 hover:text-white'}">
          🧠 Cross-System Reasoning Engine (${insights.length})
        </button>
        <button onclick="VillageCore.switchTab('resources')" id="vic-tab-resources" class="px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'resources' ? 'bg-emerald-500 text-black shadow-md' : 'bg-slate-900 text-slate-400 hover:text-white'}">
          ⚖️ Resource Balances & Priority (VRIE)
        </button>
        <button onclick="VillageCore.switchTab('maintenance')" id="vic-tab-maintenance" class="px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'maintenance' ? 'bg-emerald-500 text-black shadow-md' : 'bg-slate-900 text-slate-400 hover:text-white'}">
          🛠️ Predictive Asset Health (PMI)
        </button>
        <button onclick="VillageCore.switchTab('circular')" id="vic-tab-circular" class="px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'circular' ? 'bg-emerald-500 text-black shadow-md' : 'bg-slate-900 text-slate-400 hover:text-white'}">
          ♻️ Circular Residue-to-Board (ACET)
        </button>
      </div>

      <!-- TAB CONTENT CONTAINER -->
      <div id="vic-tab-content" class="space-y-6">
        <!-- Rendered by renderTabContent() -->
      </div>
    `;

    renderTabContent();
  }

  function switchTab(tabKey) {
    activeTab = tabKey;
    renderCommandHub();
  }

  function renderTabContent() {
    const c = document.getElementById('vic-tab-content');
    if (!c) return;

    if (activeTab === 'overview') {
      c.innerHTML = `
        <!-- 13 INTEGRATED MODULE STATUS MATRIX -->
        <div>
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-sm font-bold text-white flex items-center gap-2">
              <span>🌐</span> 13-Module Village Ecosystem Status Matrix
            </h3>
            <span class="text-xs text-slate-400">All Nodes Synchronized</span>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            ${renderModuleCard('Smart Agriculture OS', '🌱', 'OPTIMAL', 'Moisture 48% • Drip Active', 'section-dashboard')}
            ${renderModuleCard('AI Crop Doctor', '🔬', 'OPTIMAL', 'No Blight Detected', 'section-crop-doctor')}
            ${renderModuleCard('AgriSoil Health Advisor', '🧪', 'OPTIMAL', 'pH 6.8 • Health 88/100', 'section-agrisoil')}
            ${renderModuleCard('Solar Microgrid OS', '☀️', 'OPTIMAL', '15 kWp PV • 84% Battery', 'section-solar-energy')}
            ${renderModuleCard('AgriHydro (Kratky)', '🥬', 'OPTIMAL', 'Passive Roots • 40L Tub', 'section-hydroponics')}
            ${renderModuleCard('AGRI-MAT Composite', '🧱', 'OPTIMAL', 'MOC Matrix • 50 Boards/Wk', 'section-agri-mat')}
            ${renderModuleCard('Animal Safety Hub', '🐄', 'OPTIMAL', '4 Shelters • 24.5°C Normal', 'section-animal-safety')}
            ${renderModuleCard('Village Security Gate', '🛡️', 'OPTIMAL', 'LDR Dusk • Transit 14', 'section-village-security')}
            ${renderModuleCard('Resource Intelligence', '⚖️', 'OPTIMAL', 'Water 72% • Net Power +3.2kW', 'section-village-command')}
            ${renderModuleCard('Predictive Maintenance', '🛠️', 'OPTIMAL', '6 Assets Monitored • 0 Faults', 'section-village-command')}
            ${renderModuleCard('What-If Village Simulator', '🔮', 'ISOLATED', 'Hardware Interlock Active', 'section-simulator')}
            ${renderModuleCard('Explainable AI (XAI)', '🧠', 'ONLINE', '7-Point Reasoning Engine', 'section-village-command')}
            ${renderModuleCard('Sustainability Score', '🏆', 'ONLINE', '91.8/100 • 6 Categories', 'section-sustainability')}
          </div>
        </div>

        <!-- VILLAGE TOPOLOGY SCHEMATIC / OVERVIEW -->
        <div class="glass-card rounded-3xl p-6 border border-slate-800 space-y-4">
          <div class="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <h3 class="text-sm font-bold text-white flex items-center gap-2">
                <span>🗺️</span> Karnal Integrated Agro-Village Infrastructure Topology
              </h3>
              <p class="text-xs text-slate-400 mt-0.5">Physical telemetry map connecting farm plots, polyhouses, animal shelters, solar arrays, and processing facilities</p>
            </div>
            <button onclick="AgriNavigation.switchSection('section-farm-studio')" class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 flex items-center gap-1.5 transition-all">
              <span>🌐</span> Open 3D Twin View
            </button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div class="p-4 rounded-2xl bg-slate-900 border border-slate-800/80 space-y-2">
              <span class="text-slate-400 font-bold block uppercase tracking-wider text-[11px] text-emerald-400">Zone 1: Agricultural Plots</span>
              <p class="text-slate-300">Plots A-D: Wheat & Mustard. Drip manifold connected to Relay 1 & 2. Micro-pulse soil moisture sensing at 15cm & 30cm depth.</p>
              <div class="pt-2 flex justify-between text-[11px] text-slate-500 border-t border-slate-800">
                <span>Telemetry: Nominal</span>
                <span class="text-emerald-400 font-mono">48.0% VWC</span>
              </div>
            </div>

            <div class="p-4 rounded-2xl bg-slate-900 border border-slate-800/80 space-y-2">
              <span class="text-slate-400 font-bold block uppercase tracking-wider text-[11px] text-amber-400">Zone 2: Solar Microgrid & Storage</span>
              <p class="text-slate-300">15.0 kWp Rooftop & Ground PV Array. 30 kWh LiFePO4 battery storage bank. Supplies water pumps, domestic grid, and AGRI-MAT hydraulic press.</p>
              <div class="pt-2 flex justify-between text-[11px] text-slate-500 border-t border-slate-800">
                <span>Inverter: 98.2% Eff</span>
                <span class="text-amber-400 font-mono">8.4 kW Gen</span>
              </div>
            </div>

            <div class="p-4 rounded-2xl bg-slate-900 border border-slate-800/80 space-y-2">
              <span class="text-slate-400 font-bold block uppercase tracking-wider text-[11px] text-cyan-400">Zone 3: Hydroponics & Circular Shed</span>
              <p class="text-slate-300">Low-cost Kratky passive polyhouse (lettuce & spinach) + AGRI-MAT composite research shed converting post-harvest stubble into bio-boards.</p>
              <div class="pt-2 flex justify-between text-[11px] text-slate-500 border-t border-slate-800">
                <span>Kratky Air-Gap: 4.5 cm</span>
                <span class="text-cyan-400 font-mono">50 Boards/Wk</span>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (activeTab === 'cross_reasoning') {
      const insights = evaluateMultiSystem();
      c.innerHTML = `
        <div class="glass-card rounded-3xl p-6 border border-slate-800 space-y-4">
          <div class="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <h3 class="text-sm font-bold text-white flex items-center gap-2">
                <span>🧠</span> Live Multi-System Cross-Reasoning Stream
              </h3>
              <p class="text-xs text-slate-400 mt-0.5">Automated cross-variable decisions reasoning simultaneously across agriculture, water, power, safety, and circular manufacturing</p>
            </div>
            <span class="text-xs font-mono px-2.5 py-1 rounded-lg bg-slate-800 text-purple-300 font-bold">
              ${insights.length} ACTIVE DIRECTIVES
            </span>
          </div>

          <div class="space-y-3">
            ${insights.map(i => `
              <div class="p-4 rounded-2xl border ${i.severity === 'CRITICAL' ? 'bg-rose-950/20 border-rose-500/50' : (i.severity === 'WARNING' ? 'bg-amber-950/20 border-amber-500/50' : 'bg-slate-900 border-slate-800')} space-y-2">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex items-center gap-2">
                    <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${i.severity === 'CRITICAL' ? 'bg-rose-500 text-white' : (i.severity === 'WARNING' ? 'bg-amber-500 text-black' : 'bg-purple-500/20 text-purple-300')}">
                      ${i.category}
                    </span>
                    <h4 class="text-xs font-bold text-white">${i.title}</h4>
                  </div>
                  <div class="flex items-center gap-2 text-[11px] font-mono">
                    <span class="text-slate-400">Confidence: <strong class="text-emerald-400">${i.xaiConfidence}%</strong></span>
                    <span class="px-2 py-0.5 rounded bg-slate-800 text-slate-300">${i.status}</span>
                  </div>
                </div>
                <p class="text-xs text-slate-300 leading-relaxed">${i.action}</p>
                <div class="flex flex-wrap items-center gap-1.5 pt-1 text-[10px] text-slate-400">
                  <span class="font-bold">Interconnected Systems:</span>
                  ${i.affectedSystems.map(s => `<span class="px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300">${s}</span>`).join('')}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    } else if (activeTab === 'resources') {
      if (window.VillageResources) {
        c.innerHTML = `<div id="vrie-sub-container"></div>`;
        window.VillageResources.renderDashboard('vrie-sub-container');
      } else {
        c.innerHTML = `<div class="p-6 text-center text-slate-400">Village Resource Intelligence Engine loading...</div>`;
      }
    } else if (activeTab === 'maintenance') {
      if (window.PredictiveMaintenance) {
        c.innerHTML = `<div id="pmi-sub-container"></div>`;
        window.PredictiveMaintenance.renderDashboard('pmi-sub-container');
      } else {
        c.innerHTML = `<div class="p-6 text-center text-slate-400">Predictive Maintenance Intelligence loading...</div>`;
      }
    } else if (activeTab === 'circular') {
      if (window.CircularEconomy) {
        c.innerHTML = `<div id="acet-sub-container"></div>`;
        window.CircularEconomy.renderDashboard('acet-sub-container');
      } else {
        c.innerHTML = `<div class="p-6 text-center text-slate-400">Agricultural Circular Economy Tracker loading...</div>`;
      }
    }
  }

  function renderModuleCard(name, icon, status, note, sectionId) {
    return `
      <div onclick="AgriNavigation.switchSection('${sectionId}')" class="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-emerald-500/50 transition-all cursor-pointer group flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between text-xs mb-1.5">
            <span class="text-base">${icon}</span>
            <span class="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold ${status === 'OPTIMAL' || status === 'ONLINE' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-purple-500/20 text-purple-300'}">
              ${status}
            </span>
          </div>
          <div class="text-xs font-bold text-white group-hover:text-emerald-300 transition-colors line-clamp-1">${name}</div>
        </div>
        <p class="text-[10px] text-slate-400 mt-2 line-clamp-1">${note}</p>
      </div>
    `;
  }

  // Modal handlers for AgriBot & Energy Brief
  function openAgriBotModal() {
    if (window.VillageCommand && typeof window.VillageCommand.openAgriBotModal === 'function') {
      window.VillageCommand.openAgriBotModal();
    } else if (window.AgriBot && typeof window.AgriBot.openChatModal === 'function') {
      window.AgriBot.openChatModal();
    } else {
      AgriNavigation.switchSection('section-agribot');
    }
  }

  function openEnergyBriefModal() {
    if (window.VillageCommand && typeof window.VillageCommand.openEnergyBriefModal === 'function') {
      window.VillageCommand.openEnergyBriefModal();
    } else if (window.SolarEnergy && typeof window.SolarEnergy.openEnergyBriefModal === 'function') {
      window.SolarEnergy.openEnergyBriefModal();
    } else {
      AgriNavigation.switchSection('section-solar-energy');
    }
  }

  function triggerSystemSync() {
    evaluateMultiSystem();
    renderCommandHub();
    if (window.AgriAlerts) {
      window.AgriAlerts.showToast('✅ All 13 Village Intelligence nodes synchronized with live telemetry.', 'success');
    }
  }

  return {
    init: function () {
      renderCommandHub('village-core-hub-container');
    },
    renderCommandHub: renderCommandHub,
    switchTab: switchTab,
    evaluateMultiSystem: evaluateMultiSystem,
    openAgriBotModal: openAgriBotModal,
    openEnergyBriefModal: openEnergyBriefModal,
    triggerSystemSync: triggerSystemSync
  };
})();

// Attach globally
window.VillageCore = VillageCore;
