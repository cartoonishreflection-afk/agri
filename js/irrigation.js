/**
 * AgriAI Pro v4.5 - Agronomic Decision Engine & Hardware Actuation
 * Autonomous closed-loop priority matrix: Rain Lockout -> Moisture -> pH -> K -> N -> P
 * Safety interlocks: Tank empty lockout, rain lockout >15%, 3s soak cycle, emergency stop.
 */

    // 10. AI DECISION ENGINE & AUTOMATIC DOSING
    // ========================================================================
    function evaluateAgronomicDecision() {
      const t = appState.telemetry;
      const crop = appState.cropProfile;
      const reasoning = document.getElementById('ai-reasoning-text');

      if (t.tankLow) {
        reasoning.textContent = "AI SAFETY OVERRIDE: Water supply tank is empty (Pin D2 float switch open). All pumps strictly inhibited.";
        return;
      }

      if (appState.isSoaking) {
        reasoning.textContent = `AI REST CYCLE: Resting soil substrate for root infiltration. Next agronomic evaluation in ${appState.soakRemaining} seconds.`;
        return;
      }

      if (appState.activePump !== -1) {
        reasoning.textContent = `ACTUATOR FIRING: Pump Relay ${appState.activePump + 1} energized. Delivering required dosage.`;
        return;
      }

      // RAIN SENSOR INTERLOCK LOGIC:
      // If Rain > 15%, suspend irrigation water pump Relay 1 (D4)
      const rainActive = (t.rain > 15);

      const mDeficit = crop.targetMoisture - t.moisture;
      const phDeficit = crop.targetPh - t.ph;
      const nDeficit = crop.targetN - t.n;
      const pDeficit = crop.targetP - t.p;
      const kDeficit = crop.targetK - t.k;

      // Priority 1: Rain Check & Soil Moisture
      if (mDeficit > 5.0) {
        if (rainActive) {
          reasoning.textContent = `RAIN DETECTED (${t.rain}% precipitation). Natural watering in progress. Water pump Relay 1 held OFF to prevent waterlogging and save water.`;
          return;
        } else if (appState.autoDose) {
          const duration = Math.min(5000, Math.max(2000, Math.round(mDeficit * 200)));
          reasoning.textContent = `DECISION: Soil moisture deficit of -${mDeficit.toFixed(1)}% for ${crop.name}. Triggering Water Pump (D4) for ${duration/1000}s.`;
          firePumpRelay(0, duration);
          return;
        }
      }

      // Priority 2: Soil Acidity (pH) - Lime High-Yield Injection
      if (phDeficit > 0.25 && appState.autoDose) {
        const duration = Math.min(3000, Math.max(1500, Math.round(phDeficit * 2000)));
        reasoning.textContent = `DECISION: Soil pH is ${t.ph.toFixed(2)} (Target ${crop.targetPh}). Triggering High-Dose Lime Solenoid (D8) for ${duration/1000}s (+${(duration/1000 * 0.40).toFixed(2)} pH).`;
        firePumpRelay(4, duration);
        return;
      }

      // Priority 3: Potassium Deficit - High-Yield Boost
      if (kDeficit > 15 && appState.autoDose) {
        const duration = Math.min(3000, Math.max(1500, Math.round(kDeficit * 30)));
        reasoning.textContent = `DECISION: Potassium deficit of -${kDeficit} ppm for ${crop.name}. Triggering High-Yield K-Pump (D7) for ${duration/1000}s (+${Math.round(duration/1000 * 28)} ppm).`;
        firePumpRelay(3, duration);
        return;
      }

      // Priority 4: Nitrogen Deficit - High-Yield Boost
      if (nDeficit > 15 && appState.autoDose) {
        const duration = Math.min(3000, Math.max(1500, Math.round(nDeficit * 30)));
        reasoning.textContent = `DECISION: Nitrogen deficit of -${nDeficit} ppm for ${crop.name}. Triggering High-Yield N-Pump (D5) for ${duration/1000}s (+${Math.round(duration/1000 * 25)} ppm).`;
        firePumpRelay(1, duration);
        return;
      }

      // Priority 5: Phosphorus Deficit - High-Yield Boost
      if (pDeficit > 10 && appState.autoDose) {
        const duration = Math.min(3000, Math.max(1500, Math.round(pDeficit * 40)));
        reasoning.textContent = `DECISION: Phosphorus deficit of -${pDeficit} ppm for ${crop.name}. Triggering High-Yield P-Pump (D6) for ${duration/1000}s (+${Math.round(duration/1000 * 16)} ppm).`;
        firePumpRelay(2, duration);
        return;
      }

      reasoning.textContent = `AI Status: Monitoring ${crop.name} targets. Moisture: ${t.moisture.toFixed(1)}% (Target ${crop.targetMoisture}%). Rain: ${t.rain}%. All parameters optimal.`;
    }

    // Actuator Relay Trigger Execution - High-Yield Concentrated Dosing
    function firePumpRelay(pumpId, durationMs) {
      if (pumpId < 0 || pumpId > 4) {
        logTerminal(`[ERROR] Invalid pumpId ${pumpId}`);
        return;
      }
      durationMs = Math.max(500, Math.min(10000, durationMs));

      if (appState.activePump !== -1 || appState.isSoaking) return;

      // Interlocks: Block firing if tank is empty
      if (appState.telemetry.tankLow) {
        logTerminal(`[SAFETY BLOCKED] Tank low float switch active. Actuator ${pumpId} blocked.`);
        showToast("Blocked: tank empty");
        return;
      }
      // Interlocks: Block pump 0 (water) if rain lockout is active (>15%)
      if (pumpId === 0 && appState.telemetry.rain > 15) {
        logTerminal(`[SAFETY BLOCKED] Rain lockout engaged (${appState.telemetry.rain}%). Water pump blocked.`);
        showToast("Blocked: rain lockout");
        return;
      }

      appState.activePump = pumpId;
      appState.doseCount[pumpId]++;
      const dcEl = document.getElementById(`dose-count-${pumpId}`);
      if (dcEl) dcEl.textContent = appState.doseCount[pumpId];

      const card = document.getElementById(`relay-card-${pumpId}`);
      const statusBadge = document.getElementById(`relay-status-${pumpId}`);

      if (card) card.className = "glass-card rounded-2xl p-4 space-y-3 transition-all border border-emerald-500 glow-emerald bg-emerald-950/40 shadow-xl shadow-emerald-500/20";
      if (statusBadge) {
        statusBadge.textContent = "RUNNING";
        statusBadge.className = "text-xs px-2.5 py-0.5 rounded-full font-mono font-bold bg-emerald-500 text-black animate-pulse";
      }

      playRelayClick(750);
      logTerminal(`[COMMAND -> UNO] PUMP,${pumpId},${durationMs}`);

      // Transmit to Arduino Uno / Mega (or Pi 4 Gateway) if connected
      if (appState.connected) {
        if (appState.connType === 'serial' && appState.serialWriter) {
          appState.serialWriter.write(new TextEncoder().encode(`PUMP,${pumpId},${durationMs}\n`));
        } else if (appState.connType === 'websocket' && appState.webSocket) {
          appState.webSocket.send(`PUMP,${pumpId},${durationMs}`);
        }
      }

      clearTimeout(appState.pumpTimer);
      appState.pumpTimer = setTimeout(() => {
        appState.activePump = -1;
        if (card) card.className = "glass-card rounded-2xl p-4 space-y-3 transition-all border border-slate-800";
        if (statusBadge) {
          statusBadge.textContent = "IDLE";
          statusBadge.className = "text-xs px-2.5 py-0.5 rounded-full font-mono font-bold bg-slate-800 text-slate-400";
        }
        playRelayClick(450);

        // Apply physical / simulated high-dose delivery
        const durationSec = durationMs / 1000;
        if (pumpId === 0) {
          // Main water pump (high flow): +4.5% per second
          const addM = parseFloat((durationSec * 4.5).toFixed(1));
          appState.telemetry.moisture = Math.min(95, parseFloat((appState.telemetry.moisture + addM).toFixed(1)));
          appState.telemetry.flowMl += durationSec * 35.0;
          showToast(`Irrigation pulse delivered: +${addM}% moisture`);
        } else if (pumpId === 1) {
          // Nitrogen pump (concentrated): +25 ppm per second -> 2.5s gives +62 ppm
          const addN = Math.round(durationSec * 25.0);
          appState.telemetry.n = Math.min(280, appState.telemetry.n + addN);
          showToast(`High-Yield Nitrogen added: +${addN} ppm N (Total: ${appState.telemetry.n} ppm)`);
        } else if (pumpId === 2) {
          // Phosphorus pump (concentrated): +16 ppm per second -> 2.5s gives +40 ppm
          const addP = Math.round(durationSec * 16.0);
          appState.telemetry.p = Math.min(200, appState.telemetry.p + addP);
          showToast(`High-Yield Phosphorus added: +${addP} ppm P (Total: ${appState.telemetry.p} ppm)`);
        } else if (pumpId === 3) {
          // Potassium pump (concentrated): +28 ppm per second -> 2.5s gives +70 ppm
          const addK = Math.round(durationSec * 28.0);
          appState.telemetry.k = Math.min(300, appState.telemetry.k + addK);
          showToast(`High-Yield Potassium added: +${addK} ppm K (Total: ${appState.telemetry.k} ppm)`);
        } else if (pumpId === 4) {
          // Lime Solenoid Valve: +0.40 pH per second -> 2.0s gives +0.80 pH
          const addPh = parseFloat((durationSec * 0.40).toFixed(2));
          appState.telemetry.ph = Math.min(8.5, parseFloat((appState.telemetry.ph + addPh).toFixed(2)));
          showToast(`Fast Lime Injection: +${addPh.toFixed(2)} pH (Soil pH now: ${appState.telemetry.ph.toFixed(2)})`);
        }

        updateDashboardUI();
        syncFieldSliders();

        // Rapid soil soak countdown (3s instead of 10s so it doesn't take lot of time)
        startSoakCountdown(3);
      }, durationMs);
    }

    function startSoakCountdown(seconds = 3) {
      if (appState.soakInterval) clearInterval(appState.soakInterval);
      appState.isSoaking = true;
      appState.soakRemaining = seconds;
      const banner = document.getElementById('soak-banner');
      const secsSpan = document.getElementById('soak-secs');
      if (banner) banner.classList.remove('hidden');
      if (secsSpan) secsSpan.textContent = appState.soakRemaining;

      appState.soakInterval = setInterval(() => {
        appState.soakRemaining--;
        if (secsSpan) secsSpan.textContent = appState.soakRemaining;
        if (appState.soakRemaining <= 0) {
          clearInterval(appState.soakInterval);
          appState.soakInterval = null;
          appState.isSoaking = false;
          if (banner) banner.classList.add('hidden');
          evaluateAgronomicDecision();
        }
      }, 1000);
    }

    function triggerManualPulse(pumpId) {
      firePumpRelay(pumpId, (pumpId === 0 ? 3000 : 2500));
    }

    // ========================================================================

