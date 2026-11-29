/**
 * AgriAI Pro v4.5 - Deterministic Agricultural Simulation Engine
 * Completely isolated from physical hardware actuators.
 * Provides scenarios: Healthy Field, Drought/Low Moisture, Heavy Rain, Low Tank, NPK Deficiencies.
 */

// ========================================================================
// SIMULATION MODE ENGINE & STATE MANAGER
// ========================================================================
function setSimulationMode(enabled, savePref = true) {
  if (typeof appState === 'undefined') return;
  appState.simulationMode = Boolean(enabled);
  if (savePref) {
    try {
      localStorage.setItem('agri_simulation_mode', appState.simulationMode ? '1' : '0');
      if (window.AgriDB && AgriDB.Preferences) {
        AgriDB.Preferences.set('simulation_mode', appState.simulationMode);
      }
    } catch (e) {}
  }
  updateSimulationUI();
}

function toggleSimulationMode() {
  if (typeof appState === 'undefined') return;
  setSimulationMode(!appState.simulationMode, true);
  if (window.showToast) {
    window.showToast(
      appState.simulationMode 
        ? "🧪 Simulation Mode: ON (Using synthetic sensor drift)" 
        : "⚡ Live Hardware Mode: ACTIVE (Awaiting physical telemetry)",
      appState.simulationMode ? "info" : "success"
    );
  }
}

function updateSimulationUI() {
  if (typeof appState === 'undefined') return;
  const isSim = appState.simulationMode;

  // 1. Header Button (both IDs: btn-simulation-toggle and btn-toggle-sim)
  const headerBtn1 = document.getElementById('btn-simulation-toggle');
  const headerBtn2 = document.getElementById('btn-toggle-sim');
  const simLabel = document.getElementById('simulation-mode-label');
  const simText = document.getElementById('sim-btn-text');
  const simDot = document.getElementById('sim-status-dot');

  [headerBtn1, headerBtn2].forEach(btn => {
    if (!btn) return;
    if (isSim) {
      btn.className = "px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 bg-purple-500/20 border-purple-500/40 text-purple-300 hover:bg-purple-500/30 shadow-md shadow-purple-500/10";
    } else {
      btn.className = "px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 bg-emerald-500/20 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/30 shadow-md shadow-emerald-500/10";
    }
  });

  if (simLabel) {
    simLabel.textContent = isSim ? "Simulation Mode: ON" : "Live Hardware: ACTIVE";
  }
  if (simText) {
    simText.textContent = isSim ? "Simulation: ON" : "Hardware: LIVE";
  }
  if (simDot) {
    simDot.className = isSim ? "w-2.5 h-2.5 rounded-full bg-purple-400 animate-pulse" : "w-2.5 h-2.5 rounded-full bg-emerald-400";
  }

  // Mobile quick-actions tray label sync
  const mobileSimLabel = document.getElementById('mobile-sim-status-label');
  if (mobileSimLabel) {
    mobileSimLabel.textContent = isSim ? "Sim Mode: ON" : "Sim Mode: OFF";
  }
  const mobileSimBtn = mobileSimLabel ? mobileSimLabel.closest('button') : null;
  if (mobileSimBtn) {
    if (isSim) {
      mobileSimBtn.classList.add('bg-purple-500/20', 'border-purple-500/40', 'text-purple-300');
      mobileSimBtn.classList.remove('bg-slate-700/40', 'border-slate-600/40', 'text-slate-300');
    } else {
      mobileSimBtn.classList.remove('bg-purple-500/20', 'border-purple-500/40', 'text-purple-300');
      mobileSimBtn.classList.add('bg-slate-700/40', 'border-slate-600/40', 'text-slate-300');
    }
  }

  // 2. Banner Badge
  const bannerBadge = document.getElementById('sim-status-banner-badge');
  if (bannerBadge) {
    if (isSim) {
      bannerBadge.className = "text-xs bg-purple-500/20 text-purple-300 px-2.5 py-0.5 rounded-full border border-purple-500/30 font-semibold";
      bannerBadge.textContent = "🧪 SIMULATION ACTIVE";
    } else {
      bannerBadge.className = "text-xs bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-500/30 font-semibold";
      bannerBadge.textContent = "⚡ LIVE HARDWARE";
    }
  }

  // 3. Field Simulator Notice Card
  const fieldNoticeCard = document.getElementById('field-sim-notice-card');
  const fieldNoticeTitle = document.getElementById('field-notice-title');
  const fieldNoticeDesc = document.getElementById('field-notice-desc');
  const fieldBtn = document.getElementById('btn-field-toggle-sim');

  if (fieldNoticeCard) {
    if (isSim) {
      fieldNoticeCard.className = "glass-card border border-purple-500/40 bg-purple-950/20 rounded-3xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl";
      if (fieldNoticeTitle) {
        fieldNoticeTitle.textContent = "Simulation Mode is Currently Running";
        fieldNoticeTitle.className = "text-xs font-bold text-purple-300 uppercase tracking-wide";
      }
      if (fieldNoticeDesc) {
        fieldNoticeDesc.textContent = "Synthetic telemetry drift active. Turn OFF simulation to lock your exact inputs or receive real Raspberry Pi 4 / Arduino sensors.";
      }
      if (fieldBtn) {
        fieldBtn.className = "px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-500 text-black hover:bg-emerald-400 shadow-md transition-all whitespace-nowrap";
        fieldBtn.textContent = "⚡ Switch to Live Hardware Mode";
      }
    } else {
      fieldNoticeCard.className = "glass-card border border-emerald-500/40 bg-emerald-950/20 rounded-3xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl";
      if (fieldNoticeTitle) {
        fieldNoticeTitle.textContent = "Live Hardware Mode Active";
        fieldNoticeTitle.className = "text-xs font-bold text-emerald-400 uppercase tracking-wide";
      }
      if (fieldNoticeDesc) {
        fieldNoticeDesc.textContent = (appState.connected)
          ? "Connected to physical microcontroller via " + (appState.connectionType || "USB Serial") + ". Telemetry is verified." 
          : "Awaiting physical Raspberry Pi 4 / Arduino Uno telemetry packets. Synthetic drift is halted.";
      }
      if (fieldBtn) {
        fieldBtn.className = "px-5 py-2.5 rounded-xl text-xs font-bold bg-purple-600 text-white hover:bg-purple-500 shadow-md transition-all whitespace-nowrap";
        fieldBtn.textContent = "🧪 Switch to Simulation Mode";
      }
    }
  }

  // 4. Update Dashboard Cards and provenance badges
  if (typeof updateDashboardUI === 'function') {
    updateDashboardUI();
  }
}

window.toggleSimulationMode = toggleSimulationMode;
window.setSimulationMode = setSimulationMode;
window.updateSimulationUI = updateSimulationUI;


    // 11. FIELD INPUT TEST METHODS
    // ========================================================================
    function updateFieldMoisture(val) {
      appState.telemetry.moisture = parseFloat(val);
      const el_sm = document.getElementById('slider-m-val'); if (el_sm) el_sm.textContent = `${val}%`;
      updateDashboardUI();
      evaluateAgronomicDecision();
    }
    function updateFieldPh(val) {
      appState.telemetry.ph = parseFloat(val);
      const el_sph = document.getElementById('slider-ph-val'); if (el_sph) el_sph.textContent = `${val} pH`;
      updateDashboardUI();
      evaluateAgronomicDecision();
    }
    function updateFieldTemp(val) {
      appState.telemetry.temp = parseFloat(val);
      const el_st = document.getElementById('slider-temp-val'); if (el_st) el_st.textContent = `${val} °C`;
      updateDashboardUI();
      evaluateAgronomicDecision();
    }
    function updateFieldRain(val) {
      appState.telemetry.rain = parseInt(val);
      const el_sr = document.getElementById('slider-rain-val'); if (el_sr) el_sr.textContent = `${val}% (${val > 15 ? 'Rain Lockout' : 'Dry'})`;
      updateDashboardUI();
      evaluateAgronomicDecision();
    }
    function setRainPreset(pct) {
      const el_ir = document.getElementById('input-rain'); if (el_ir) el_ir.value = pct;
      updateFieldRain(pct);
    }
    function updateFieldN(val) {
      appState.telemetry.n = parseInt(val);
      const el_sn = document.getElementById('slider-n-val'); if (el_sn) el_sn.textContent = `${val} ppm`;
      updateDashboardUI();
      evaluateAgronomicDecision();
    }
    function updateFieldP(val) {
      appState.telemetry.p = parseInt(val);
      const el_sp = document.getElementById('slider-p-val'); if (el_sp) el_sp.textContent = `${val} ppm`;
      updateDashboardUI();
      evaluateAgronomicDecision();
    }
    function updateFieldK(val) {
      appState.telemetry.k = parseInt(val);
      const el_sk = document.getElementById('slider-k-val'); if (el_sk) el_sk.textContent = `${val} ppm`;
      updateDashboardUI();
      evaluateAgronomicDecision();
    }
    function toggleTankSwitch() {
      appState.telemetry.tankLow = !appState.telemetry.tankLow;
      const btn = document.getElementById('btn-toggle-tank-switch');
      const valSpan = document.getElementById('switch-tank-val');
      if (appState.telemetry.tankLow) {
        btn.textContent = "Restore Water Level (Tank Filled)";
        btn.className = "w-full py-2 rounded-xl text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40";
        valSpan.textContent = "EMPTY (LOCKOUT)";
        valSpan.className = "font-mono font-bold text-rose-400 text-xs";
      } else {
        btn.textContent = "Simulate Empty Tank (Trigger Lockout)";
        btn.className = "w-full py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700";
        valSpan.textContent = "NORMAL";
        valSpan.className = "font-mono font-bold text-emerald-400 text-xs";
      }
      updateDashboardUI();
      evaluateAgronomicDecision();
    }

    // 1-Click Stress Scenario Tests
    function applyScenario(sc) {
      // Scenario applied in simulation mode

      if (sc === 'drought') {
        updateFieldMoisture(25);
        updateFieldTemp(33);
        setRainPreset(0);
        showToast("Applied Severe Drought scenario: Soil at 25%");
      } else if (sc === 'rain') {
        setRainPreset(85);
        updateFieldMoisture(75);
        showToast("Applied Heavy Downpour: Rain at 85% (Rain Lockout Triggered)");
      } else if (sc === 'acid') {
        updateFieldPh(5.2);
        showToast("Applied Acid Soil Shock: pH 5.2 (Lime Valve needed)");
      } else if (sc === 'k_deficit') {
        updateFieldK(80);
        showToast("Applied Potassium Deficit: K drops to 80 ppm");
      } else if (sc === 'tank_empty') {
        if (!appState.telemetry.tankLow) toggleTankSwitch();
        showToast("Applied Tank Empty: Tilt switch opened (Safety E-Stop)");
      } else if (sc === 'perfect') {
        const c = appState.cropProfile;
        updateFieldMoisture(c.targetMoisture);
        updateFieldPh(c.targetPh);
        updateFieldN(c.targetN);
        updateFieldP(c.targetP);
        updateFieldK(c.targetK);
        setRainPreset(0);
        if (appState.telemetry.tankLow) toggleTankSwitch();
        showToast(`Tuned perfectly to ${c.name} target setpoints!`);
      }
    }

    // ========================================================================
    // 12. SIMULATION TICKER (STOPS COMPLETELY WHEN SIMULATION MODE IS OFF)
    // ========================================================================
    setInterval(() => {
      // Only drift variables if user has Simulation Mode turned ON!
      if (appState.simulationMode && (!appState.connected || appState.connType === 'simulation')) {
        if (appState.activePump === -1 && !appState.isSoaking) {
          // Natural slight soil dry-out
          appState.telemetry.moisture = Math.max(20, appState.telemetry.moisture - 0.12);
        } else if (appState.activePump === 0) {
          // Active irrigation (accelerated high flow)
          appState.telemetry.moisture = Math.min(88, appState.telemetry.moisture + 4.5);
          appState.telemetry.flowMl += 25;
        } else if (appState.activePump === 1) {
          // Active Nitrogen high-yield boost
          appState.telemetry.n = Math.min(280, appState.telemetry.n + 25);
        } else if (appState.activePump === 2) {
          // Active Phosphorus high-yield boost
          appState.telemetry.p = Math.min(200, appState.telemetry.p + 16);
        } else if (appState.activePump === 3) {
          // Active Potassium high-yield boost
          appState.telemetry.k = Math.min(300, appState.telemetry.k + 28);
        } else if (appState.activePump === 4) {
          // Active Lime fast alkalization
          appState.telemetry.ph = Math.min(8.5, parseFloat((appState.telemetry.ph + 0.40).toFixed(2)));
        }

        const t = appState.telemetry;
        const line = `DATA,${t.moisture.toFixed(1)},${t.temp.toFixed(1)},${t.ph.toFixed(2)},${t.n},${t.p},${t.k},${t.tankLow ? 1 : 0},${t.flowMl.toFixed(1)},${t.rain}`;
        handleIncomingTelemetry(line);
      }
    }, 2000);

    // Terminal Logging Helper
    const term = document.getElementById('serial-terminal');
    function logTerminal(msg) {
      if (!term) return;
      const line = document.createElement('div');
      line.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
      term.appendChild(line);
      term.scrollTop = term.scrollHeight;
    }
    function clearTerminal() {
      if (term) term.innerHTML = '';
    }
    function exportTerminalLogs() {
      let content = "Timestamp,Log\n";
      term.querySelectorAll('div').forEach(d => {
        content += `"${d.textContent}"\n`;
      });
      const blob = new Blob([content], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `agri_ai_logs_${Date.now()}.csv`;
      a.click();
    }
    function sendSerialCommand() {
      const input = document.getElementById('input-serial-cmd');
      const cmd = input.value.trim();
      if (!cmd) return;
      logTerminal(`[MANUAL TX] ${cmd}`);
      if (appState.connected) {
        if (appState.connType === 'serial' && appState.serialWriter) {
          appState.serialWriter.write(new TextEncoder().encode(cmd + "\n"));
        } else if (appState.connType === 'websocket' && appState.webSocket) {
          appState.webSocket.send(cmd);
        }
      } else {
        // Echo test locally
        if (cmd.startsWith("PUMP,")) {
          const p = cmd.split(',');
          firePumpRelay(parseInt(p[1]), parseInt(p[2]));
        }
      }
      input.value = '';
    }
    document.getElementById('input-serial-cmd').addEventListener('keypress', (e) => {
      if (e.key === 'Enter') sendSerialCommand();
    });

    // Auto-dosing button toggle
    const btnToggleAuto = document.getElementById('btn-toggle-auto');
    btnToggleAuto.onclick = () => {
      appState.autoDose = !appState.autoDose;
      if (appState.autoDose) {
        btnToggleAuto.className = "px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30 transition-all flex items-center gap-1.5";
        btnToggleAuto.innerHTML = `
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path></svg>
          <span>Auto-Dose: ENABLED</span>
        `;
        showToast("Autonomous AI dosing enabled.");
      } else {
        btnToggleAuto.className = "px-4 py-2 rounded-xl text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30 transition-all flex items-center gap-1.5";
        btnToggleAuto.innerHTML = `
          <svg class="w-4 h-4 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          <span>Auto-Dose: PAUSED</span>
        `;
        showToast("AI dosing paused (Monitoring only).");
      }
    };

    // Emergency Stop
    document.getElementById('btn-e-stop').onclick = () => {
      clearTimeout(appState.pumpTimer);
      if (appState.soakInterval) {
        clearInterval(appState.soakInterval);
        appState.soakInterval = null;
      }
      appState.isSoaking = false;
      const soakBanner = document.getElementById('soak-banner');
      if (soakBanner) soakBanner.classList.add('hidden');

      appState.activePump = -1;
      appState.autoDose = false;
      btnToggleAuto.innerHTML = `
        <svg class="w-4 h-4 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
        <span>Auto-Dose: PAUSED</span>
      `;
      btnToggleAuto.className = "px-4 py-2 rounded-xl text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40";
      for (let i = 0; i < 5; i++) {
        const rc = document.getElementById(`relay-card-${i}`);
        const rs = document.getElementById(`relay-status-${i}`);
        if (rc) rc.className = "glass-card rounded-2xl p-4 space-y-3 transition-all border border-slate-800";
        if (rs) {
          rs.textContent = "IDLE";
          rs.className = "text-xs px-2.5 py-0.5 rounded-full font-mono font-bold bg-slate-800 text-slate-400";
        }
      }

      // Send STOP command to physical microcontroller
      if (appState.connected) {
        if (appState.connType === 'serial' && appState.serialWriter) {
          appState.serialWriter.write(new TextEncoder().encode("STOP\n"));
        } else if (appState.connType === 'websocket' && appState.webSocket) {
          appState.webSocket.send("STOP");
        }
      }
      logTerminal("[TX] STOP");
      logTerminal("[EMERGENCY STOP] All pump relays and soak cycles deactivated immediately.");
      showToast("🚨 EMERGENCY STOP: All actuators halted!");
    };

    // Initial render
    window.addEventListener('DOMContentLoaded', () => {
      populateCountryDropdown();
      renderSowNowBanner();
      renderVegetableGrid();
      updateDashboardUI();
      evaluateAgronomicDecision();
      logTerminal("[AGRIAI] Initialized 121 Vegetable Profiles & Raspberry Pi 4 Multi-Controller Protocol.");
      initAgriBot();
    });
  
    // ========================================================================

