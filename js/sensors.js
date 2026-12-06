/**
 * AgriAI Pro v4.5 - Sensor Processing & Telemetry Engine
 * Renders real/simulated telemetry, VPD computation, and hardware freshness.
 * Enforces strict data integrity: SIMULATED DATA vs REAL HARDWARE DATA vs UNAVAILABLE.
 */

// Global circular buffer for telemetry history sparklines (30 data points)
const telemetryHistory = {
  moisture: [45, 45.2, 45.1, 45.3, 45.0, 44.8, 45.0, 45.1, 45.4, 45.2],
  temp: [25.4, 25.5, 25.4, 25.6, 25.4, 25.3, 25.4, 25.5, 25.4, 25.4]
};
window.telemetryHistory = telemetryHistory;

// Helper: Safely set element text or HTML
function setElContent(id, content, isHtml = false) {
  const el = document.getElementById(id);
  if (!el) return;
  if (isHtml) el.innerHTML = content;
  else el.textContent = content;
}

// 9. DASHBOARD TELEMETRY UI UPDATE
// ========================================================================
function updateDashboardUI() {
  if (typeof appState === 'undefined' || !appState.telemetry) return;
  const t = appState.telemetry;
  const crop = appState.cropProfile || (typeof ALL_CROPS !== 'undefined' ? ALL_CROPS[0] : { targetMoisture: 60, targetPh: 6.5, targetN: 150, targetP: 50, targetK: 200, name: "Field Crop" });

  const isSim = Boolean(appState.simulationMode);
  const isConnected = Boolean(appState.connected);
  const isLiveDisconnected = (!isSim && !isConnected);

  // Provenance Badge & Status Label
  let sourceBadge = "";
  if (typeof renderSourceBadge === 'function') {
    if (isSim) {
      sourceBadge = renderSourceBadge(DataSources.SIMULATED);
    } else if (isConnected) {
      sourceBadge = renderSourceBadge(DataSources.REAL_HARDWARE);
    } else {
      sourceBadge = renderSourceBadge(DataSources.UNAVAILABLE);
    }
  }

  // Update Provenance Badges across metric cards
  ['badge-source-moisture', 'badge-source-ph', 'badge-source-temp', 'badge-source-vpd', 'badge-source-npk'].forEach(id => {
    const badgeEl = document.getElementById(id);
    if (badgeEl && sourceBadge) badgeEl.innerHTML = sourceBadge;
  });

  // Hardware Disconnected Banner in Dashboard
  const offlineBanner = document.getElementById('hardware-offline-alert');
  if (offlineBanner) {
    if (isLiveDisconnected) {
      offlineBanner.classList.remove('hidden');
    } else {
      offlineBanner.classList.add('hidden');
    }
  }

  // Moisture
  const mVal = isLiveDisconnected ? "--" : t.moisture.toFixed(1);
  setElContent('metric-m-val', `${mVal} <span class="text-sm font-normal text-slate-400">%</span>`, true);
  const barM = document.getElementById('bar-moisture');
  if (barM) barM.style.width = isLiveDisconnected ? "0%" : `${Math.min(100, Math.max(0, t.moisture))}%`;

  const statusM = document.getElementById('status-moisture');
  if (statusM) {
    if (isLiveDisconnected) {
      statusM.textContent = "Offline (Awaiting Telemetry)";
      statusM.className = "text-xs font-semibold text-slate-500";
    } else {
      const mDiff = t.moisture - crop.targetMoisture;
      if (mDiff < -10) {
        statusM.textContent = `Severe Deficit (${mDiff.toFixed(1)}%)`;
        statusM.className = "text-xs font-semibold text-rose-400";
      } else if (mDiff < -3) {
        statusM.textContent = `Mild Deficit (${mDiff.toFixed(1)}%)`;
        statusM.className = "text-xs font-semibold text-amber-400";
      } else if (mDiff > 10) {
        statusM.textContent = `Saturated (+${mDiff.toFixed(1)}%)`;
        statusM.className = "text-xs font-semibold text-cyan-400";
      } else {
        statusM.textContent = "Optimal Zone";
        statusM.className = "text-xs font-semibold text-emerald-400";
      }
    }
  }

  // pH
  const phVal = isLiveDisconnected ? "--" : t.ph.toFixed(2);
  setElContent('metric-ph-val', `${phVal} <span class="text-sm font-normal text-slate-400">pH</span>`, true);
  const barPh = document.getElementById('bar-ph');
  if (barPh) barPh.style.width = isLiveDisconnected ? "0%" : `${Math.min(100, (t.ph / 10) * 100)}%`;

  const statusPh = document.getElementById('status-ph');
  if (statusPh) {
    if (isLiveDisconnected) {
      statusPh.textContent = "Offline (No Probe)";
      statusPh.className = "text-xs font-semibold text-slate-500";
    } else if (t.ph < crop.targetPh - 0.4) {
      statusPh.textContent = "Acidic Stress (Needs Lime)";
      statusPh.className = "text-xs font-semibold text-amber-400";
    } else if (t.ph > crop.targetPh + 0.5) {
      statusPh.textContent = "Alkaline Soil Stress";
      statusPh.className = "text-xs font-semibold text-purple-400";
    } else {
      statusPh.textContent = "Optimal pH Range";
      statusPh.className = "text-xs font-semibold text-emerald-400";
    }
  }

  // Temp
  const tempVal = isLiveDisconnected ? "--" : t.temp.toFixed(1);
  setElContent('metric-temp-val', `${tempVal} <span class="text-sm font-normal text-slate-400">°C</span>`, true);
  const barTemp = document.getElementById('bar-temp');
  if (barTemp) barTemp.style.width = isLiveDisconnected ? "0%" : `${Math.min(100, (t.temp / 45) * 100)}%`;

  // Rain
  if (typeof updateRainSensorUI === 'function') {
    updateRainSensorUI(isLiveDisconnected ? 0 : (t.rain || 0));
  }
  updateGaugesAndSparklines();

  // VPD Calculation
  const svp = 0.61078 * Math.exp((17.27 * t.temp) / (t.temp + 237.3));
  const rhEstimate = Math.min(90, Math.max(30, t.moisture * 1.1));
  const avp = svp * (rhEstimate / 100);
  const vpd = Math.max(0.1, svp - avp);
  const vpdVal = isLiveDisconnected ? "--" : vpd.toFixed(2);
  setElContent('metric-vpd-val', `${vpdVal} <span class="text-sm font-normal text-slate-400">kPa</span>`, true);
  const barVpd = document.getElementById('bar-vpd');
  if (barVpd) barVpd.style.width = isLiveDisconnected ? "0%" : `${Math.min(100, (vpd / 2.5) * 100)}%`;

  // Tank State
  const tankText = document.getElementById('tank-text');
  const tankState = document.getElementById('metric-tank-state');
  if (tankText) {
    tankText.textContent = isLiveDisconnected ? "UNKNOWN" : t.tankLow ? "TANK EMPTY" : "Water OK";
  }
  if (tankState) {
    if (isLiveDisconnected) {
      tankState.textContent = "DISCONNECTED";
      tankState.className = "text-xs font-mono font-bold text-slate-500";
    } else if (t.tankLow) {
      tankState.textContent = "LOW LOCKOUT";
      tankState.className = "text-xs font-mono font-bold text-rose-400 animate-pulse";
    } else {
      tankState.textContent = "NORMAL";
      tankState.className = "text-xs font-mono font-bold text-emerald-400";
    }
  }

  // Cumulative Flow
  const flowVal = isLiveDisconnected ? "--" : Math.round(t.flowMl);
  setElContent('metric-flow-val', `${flowVal} <span class="text-sm font-normal text-slate-400">mL</span>`, true);

  // NPK Cards
  const nVal = isLiveDisconnected ? "--" : t.n;
  setElContent('val-n', `${nVal} <span class="text-sm font-normal text-slate-400">ppm</span>`, true);
  const barN = document.getElementById('bar-n');
  if (barN) barN.style.width = isLiveDisconnected ? "0%" : `${Math.min(100, (t.n / crop.targetN) * 100)}%`;
  const diffN = document.getElementById('diff-n');
  if (diffN) diffN.textContent = isLiveDisconnected ? "--" : `${t.n - crop.targetN} ppm (${t.n < crop.targetN - 20 ? 'Deficit' : 'OK'})`;

  const pVal = isLiveDisconnected ? "--" : t.p;
  setElContent('val-p', `${pVal} <span class="text-sm font-normal text-slate-400">ppm</span>`, true);
  const barP = document.getElementById('bar-p');
  if (barP) barP.style.width = isLiveDisconnected ? "0%" : `${Math.min(100, (t.p / crop.targetP) * 100)}%`;
  const diffP = document.getElementById('diff-p');
  if (diffP) diffP.textContent = isLiveDisconnected ? "--" : `${t.p - crop.targetP} ppm (${t.p < crop.targetP - 10 ? 'Deficit' : 'OK'})`;

  const kVal = isLiveDisconnected ? "--" : t.k;
  setElContent('val-k', `${kVal} <span class="text-sm font-normal text-slate-400">ppm</span>`, true);
  const barK = document.getElementById('bar-k');
  if (barK) barK.style.width = isLiveDisconnected ? "0%" : `${Math.min(100, (t.k / crop.targetK) * 100)}%`;
  const diffK = document.getElementById('diff-k');
  if (diffK) diffK.textContent = isLiveDisconnected ? "--" : `${t.k - crop.targetK} ppm (${t.k < crop.targetK - 25 ? 'Deficit' : 'OK'})`;

  // Synchronize sliders if on simulator tab
  syncFieldSliders();
}

// Update Sparklines & Circular Gauges
function updateGaugesAndSparklines() {
  if (typeof appState === 'undefined' || !appState.telemetry) return;
  const t = appState.telemetry;
  const crop = appState.cropProfile || (typeof ALL_CROPS !== 'undefined' ? ALL_CROPS[0] : { targetMoisture: 60 });

  // Update history buffer (last 30 points)
  telemetryHistory.moisture.push(t.moisture);
  if (telemetryHistory.moisture.length > 30) telemetryHistory.moisture.shift();
  telemetryHistory.temp.push(t.temp);
  if (telemetryHistory.temp.length > 30) telemetryHistory.temp.shift();

  // Moisture Circular Gauge
  const gaugeM = document.getElementById('gauge-moisture');
  if (gaugeM) {
    const pct = Math.max(0, Math.min(100, t.moisture));
    gaugeM.setAttribute('stroke-dasharray', `${pct}, 100`);
    const mDiff = Math.abs(t.moisture - crop.targetMoisture);
    if (mDiff > 15) gaugeM.setAttribute('stroke', '#f43f5e'); // red
    else if (mDiff > 5) gaugeM.setAttribute('stroke', '#f59e0b'); // amber
    else gaugeM.setAttribute('stroke', '#10b981'); // green
  }

  // pH Circular Gauge
  const gaugePh = document.getElementById('gauge-ph');
  if (gaugePh) {
    const phPct = Math.max(0, Math.min(100, (t.ph / 14) * 100));
    gaugePh.setAttribute('stroke-dasharray', `${phPct}, 100`);
  }

  // Sparkline Moisture Polyline
  const polyM = document.getElementById('sparkline-moisture-poly');
  if (polyM && telemetryHistory.moisture.length > 1) {
    const arr = telemetryHistory.moisture;
    const min = Math.min(...arr) - 2;
    const max = Math.max(...arr) + 2;
    const range = (max - min) || 1;
    const points = arr.map((v, i) => {
      const x = (i / (arr.length - 1)) * 100;
      const y = 22 - ((v - min) / range) * 18;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
    polyM.setAttribute('points', points);
  }

  // Sparkline Temp Polyline
  const polyT = document.getElementById('sparkline-temp-poly');
  if (polyT && telemetryHistory.temp.length > 1) {
    const arr = telemetryHistory.temp;
    const min = Math.min(...arr) - 2;
    const max = Math.max(...arr) + 2;
    const range = (max - min) || 1;
    const points = arr.map((v, i) => {
      const x = (i / (arr.length - 1)) * 100;
      const y = 22 - ((v - min) / range) * 18;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
    polyT.setAttribute('points', points);
  }

  // Status Banners
  const tankBanner = document.getElementById('banner-status-tank');
  if (tankBanner) {
    if (t.tankLow) tankBanner.classList.remove('hidden');
    else tankBanner.classList.add('hidden');
  }

  const rainBanner = document.getElementById('banner-status-rain');
  if (rainBanner) {
    if (t.rain > 15) {
      rainBanner.classList.remove('hidden');
      const rainText = document.getElementById('banner-status-rain-text');
      if (rainText) rainText.textContent = `Precipitation active (${t.rain}%). Water pump held OFF to conserve water.`;
    } else {
      rainBanner.classList.add('hidden');
    }
  }
}

// Synchronize Field Input Sliders with active telemetry
function syncFieldSliders() {
  if (typeof appState === 'undefined' || !appState.telemetry) return;
  const t = appState.telemetry;
  const inM = document.getElementById('input-m');
  const inPh = document.getElementById('input-ph');
  const inTemp = document.getElementById('input-temp');
  const inRain = document.getElementById('input-rain');
  const inN = document.getElementById('input-n');
  const inP = document.getElementById('input-p');
  const inK = document.getElementById('input-k');
  const sm = document.getElementById('slider-m-val');
  const sph = document.getElementById('slider-ph-val');
  const st = document.getElementById('slider-temp-val');
  const sr = document.getElementById('slider-rain-val');
  const sn = document.getElementById('slider-n-val');
  const sp = document.getElementById('slider-p-val');
  const sk = document.getElementById('slider-k-val');

  if (inM && sm && document.activeElement !== inM) { inM.value = t.moisture; sm.textContent = `${t.moisture.toFixed(1)}%`; }
  if (inPh && sph && document.activeElement !== inPh) { inPh.value = t.ph; sph.textContent = `${t.ph.toFixed(2)} pH`; }
  if (inTemp && st && document.activeElement !== inTemp) { inTemp.value = t.temp; st.textContent = `${t.temp.toFixed(1)} °C`; }
  if (inRain && sr && document.activeElement !== inRain) { inRain.value = t.rain; sr.textContent = `${t.rain}% (${t.rain > 15 ? 'Rain Lockout' : 'Dry'})`; }
  if (inN && sn && document.activeElement !== inN) { inN.value = t.n; sn.textContent = `${t.n} ppm`; }
  if (inP && sp && document.activeElement !== inP) { inP.value = t.p; sp.textContent = `${t.p} ppm`; }
  if (inK && sk && document.activeElement !== inK) { inK.value = t.k; sk.textContent = `${t.k} ppm`; }
}

window.updateDashboardUI = updateDashboardUI;
window.updateGaugesAndSparklines = updateGaugesAndSparklines;
window.updateDashboardUI = updateDashboardUI;
window.updateGaugesAndSparklines = updateGaugesAndSparklines;
window.syncFieldSliders = syncFieldSliders;
if (typeof appState !== "undefined" && !appState.cropProfile && typeof ALL_CROPS !== "undefined" && ALL_CROPS.length > 0) {
  appState.cropProfile = ALL_CROPS[0];
}
