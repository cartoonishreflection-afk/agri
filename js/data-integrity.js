/**
 * AgriAI Pro v4.5 - Strict Data Accuracy & Anti-Fabrication Engine
 * Enforces verified telemetry provenance, data integrity labeling,
 * and unambiguous distinction between physical readings, simulations, and AI estimates.
 */

// Initialize Global Application State early with persistence
const savedSimPref = (typeof localStorage !== 'undefined') ? localStorage.getItem('agri_simulation_mode') : null;
window.appState = window.appState || {
  simulationMode: savedSimPref === null ? true : (savedSimPref === '1'),
  connected: false,
  connectionType: null, // "serial" | "websocket"
  serialPort: null,
  serialReader: null,
  serialWriter: null,
  webSocket: null,
  autoDose: false,
  isSoaking: false,
  soakRemaining: 0,
  soakInterval: null,
  activePump: -1,
  pumpTimer: null,
  doseCount: [0, 0, 0, 0, 0],
  cropProfile: null,
  telemetry: {
    moisture: 58,
    temp: 26.5,
    ph: 6.8,
    n: 140,
    p: 45,
    k: 180,
    tankLow: false,
    flowMl: 1450,
    rain: 0,
    lastUpdated: Date.now()
  }
};

const DataSources = {
  REAL_HARDWARE: "REAL HARDWARE DATA",
  SIMULATED: "SIMULATED DATA",
  USER_ENTERED: "USER-ENTERED DATA",
  VERIFIED_EXTERNAL: "VERIFIED EXTERNAL DATA",
  AI_ESTIMATE: "AI-GENERATED ESTIMATE",
  UNAVAILABLE: "UNAVAILABLE DATA"
};

const DataSourceStyles = {
  "REAL HARDWARE DATA": {
    bg: "bg-emerald-950/80",
    border: "border-emerald-600/70",
    text: "text-emerald-300",
    dot: "bg-emerald-400 animate-pulse",
    icon: "⚡"
  },
  "SIMULATED DATA": {
    bg: "bg-purple-950/80",
    border: "border-purple-600/70",
    text: "text-purple-300",
    dot: "bg-purple-400",
    icon: "🧪"
  },
  "USER-ENTERED DATA": {
    bg: "bg-blue-950/80",
    border: "border-blue-600/70",
    text: "text-blue-300",
    dot: "bg-blue-400",
    icon: "✍️"
  },
  "VERIFIED EXTERNAL DATA": {
    bg: "bg-cyan-950/80",
    border: "border-cyan-600/70",
    text: "text-cyan-300",
    dot: "bg-cyan-400",
    icon: "🌐"
  },
  "AI-GENERATED ESTIMATE": {
    bg: "bg-amber-950/80",
    border: "border-amber-600/70",
    text: "text-amber-300",
    dot: "bg-amber-400",
    icon: "🤖"
  },
  "UNAVAILABLE DATA": {
    bg: "bg-slate-900/90",
    border: "border-slate-700/80",
    text: "text-slate-400",
    dot: "bg-slate-500",
    icon: "⭕"
  }
};

/**
 * Renders an inline or card badge for data provenance
 */
function renderSourceBadge(sourceType, extraClass = "") {
  const style = DataSourceStyles[sourceType] || DataSourceStyles["UNAVAILABLE DATA"];
  return `
    <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono font-medium border ${style.bg} ${style.border} ${style.text} ${extraClass}" title="Source Provenance: ${sourceType}">
      <span class="w-1.5 h-1.5 rounded-full ${style.dot}"></span>
      <span>${style.icon} ${sourceType}</span>
    </span>
  `;
}

/**
 * Checks if a telemetry reading is stale (>15 seconds without hardware refresh)
 */
function checkReadingFreshness(lastUpdatedMs) {
  if (!lastUpdatedMs) return { isStale: true, label: "No reading received", ageSec: Infinity };
  const diffSec = Math.round((Date.now() - lastUpdatedMs) / 1000);
  if (diffSec <= 15) {
    return { isStale: false, label: `Updated ${diffSec}s ago`, ageSec: diffSec };
  } else if (diffSec <= 60) {
    return { isStale: true, label: `Stale (${diffSec}s ago)`, ageSec: diffSec };
  } else {
    const mins = Math.floor(diffSec / 60);
    return { isStale: true, label: `Offline (${mins}m ago)`, ageSec: diffSec };
  }
}

/**
 * Formats a metric value, unit, and source with anti-fabrication fallback
 */
function formatMetricDisplay(val, unit, source, lastUpdated) {
  if (val === null || val === undefined || isNaN(val)) {
    return {
      valueDisplay: "--",
      unitDisplay: unit || "",
      badgeHtml: renderSourceBadge(DataSources.UNAVAILABLE),
      statusText: "Data unavailable — no verified reading received.",
      isAvailable: false
    };
  }

  const freshness = checkReadingFreshness(lastUpdated);
  return {
    valueDisplay: typeof val === "number" ? val.toFixed(unit === "pH" ? 1 : 0) : val,
    unitDisplay: unit || "",
    badgeHtml: renderSourceBadge(source || DataSources.REAL_HARDWARE),
    statusText: freshness.label,
    isStale: freshness.isStale,
    isAvailable: true
  };
}

window.DataSources = DataSources;
window.renderSourceBadge = renderSourceBadge;
window.checkReadingFreshness = checkReadingFreshness;
window.formatMetricDisplay = formatMetricDisplay;
