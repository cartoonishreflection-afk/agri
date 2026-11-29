/**
 * AgriAI Pro v4.6 - Hardware Connectivity (Raspberry Pi 4 USB Serial & Gateway WebSocket)
 * Handles physical communication with Arduino Uno & Arduino Mega 2560 controllers
 * via Raspberry Pi 4 USB Serial or browser Web Serial / Pi 4 Gateway WebSocket.
 * Strictly preserves hardware protocol: DATA,m,t,ph,n,p,k,tank,flow,rain
 */

// ============================================================================
// 1. WEB SERIAL CONNECTION (ARDUINO UNO / MEGA USB)
// ============================================================================

window.connectSerial = async function(event) {
  if (event && event.preventDefault) event.preventDefault();
  console.log("⚡ [HARDWARE] connectSerial() initiated by user gesture.");

  // Check Web Serial API availability and Secure Context
  if (!('serial' in navigator)) {
    const isHttps = Boolean(typeof window !== 'undefined' && window.isSecureContext);
    let msg = "⚠️ Web Serial API is unavailable in this browser session.\n\n";
    if (!isHttps) {
      msg += "🔒 Cause: The application is running over unencrypted HTTP. Web Serial strictly requires a Secure Context (HTTPS or localhost: http://localhost:3000).\n\n";
    }
    msg += "Supported Browsers:\n";
    msg += "• Google Chrome (v89+) on Windows, Mac, Linux, Android (USB-OTG)\n";
    msg += "• Microsoft Edge (v89+)\n";
    msg += "• Opera & Brave (with Web Serial enabled)\n\n";
    msg += "Unsupported:\n";
    msg += "• Apple Safari (macOS & iOS) and Firefox (due to platform restrictions).\n\n";
    msg += "Tip: Connect your Arduino Uno / Mega via USB (or through the Raspberry Pi 4 Hub) and open http://localhost:3000 in Google Chrome or Microsoft Edge.";
    alert(msg);
    if (typeof logTerminal === 'function') {
      logTerminal("[HARDWARE ERROR] Web Serial is unsupported on this browser or origin. Please use Chrome or Edge on localhost/HTTPS.");
    }
    return;
  }

  // DIRECT CALL TO navigator.serial.requestPort() without any intervening await/promises!
  // This satisfies the browser's strict requirement for a transient user gesture.
  try {
    updateSerialButtonState("requesting");
    if (typeof logTerminal === 'function') {
      logTerminal("[SERIAL] Prompting user for serial device selection...");
    }

    console.log("⚡ [HARDWARE] Requesting serial port from browser picker...");
    const port = await navigator.serial.requestPort();
    console.log("⚡ [HARDWARE] Port successfully selected by user:", port);

    if (typeof logTerminal === 'function') {
      logTerminal("[SERIAL] Device selected. Opening port at 9600 Baud...");
    }

    // Open connection at 9600 Baud
    await port.open({ baudRate: 9600 });
    appState.serialPort = port;
    if (port.writable) {
      appState.serialWriter = port.writable.getWriter();
    }

    // Automatically disengage simulation mode when real hardware is connected
    if (appState.simulationMode && typeof toggleSimulationMode === 'function') {
      toggleSimulationMode();
    }

    setConnectionState(true, 'serial');
    updateSerialButtonState("connected");

    if (typeof logTerminal === 'function') {
      logTerminal("[SERIAL] Arduino Uno / Mega Connected at 9600 Baud via Web Serial!");
    }
    if (typeof showToast === 'function') {
      showToast("Arduino Controller Connected via Web Serial!", "success");
    }

    // Start listening to the serial stream
    readSerialStream(port);
  } catch (err) {
    console.warn("⚡ [HARDWARE] Serial connection aborted or failed:", err);
    updateSerialButtonState("disconnected");

    if (err.name === 'NotFoundError') {
      // User clicked "Cancel" on the browser device picker dialog
      if (typeof logTerminal === 'function') {
        logTerminal("[SERIAL] Port selection cancelled by user.");
      }
    } else if (err.name === 'SecurityError') {
      alert("Security Error: Device picker was not triggered by a direct user gesture.");
      if (typeof logTerminal === 'function') {
        logTerminal(`[SERIAL SECURITY ERROR] ${err.message}`);
      }
    } else {
      if (typeof logTerminal === 'function') {
        logTerminal(`[SERIAL ERROR] ${err.name || 'Error'}: ${err.message}`);
      }
      alert(`Could not connect to serial device: ${err.message}`);
    }
  }
};

async function readSerialStream(port) {
  if (!port || !port.readable) return;
  const textDecoder = new TextDecoderStream();
  port.readable.pipeTo(textDecoder.writable);
  const reader = textDecoder.readable.getReader();
  appState.serialReader = reader;

  let buffer = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (value) {
        buffer += value;
        const lines = buffer.split('\n');
        buffer = lines.pop();
        lines.forEach(line => handleIncomingTelemetry(line.trim()));
      }
    }
  } catch (e) {
    if (typeof logTerminal === 'function') {
      logTerminal(`[SERIAL READ ERROR] ${e.message}`);
    }
  } finally {
    setConnectionState(false, 'simulation');
    updateSerialButtonState("disconnected");
  }
}

// ============================================================================
// 2. WEBSOCKET NETWORK CONNECTION (RASPBERRY PI 4 GATEWAY)
// ============================================================================

window.openWifiModal = function() {
  const modal = document.getElementById('modal-wifi');
  if (modal) modal.classList.remove('hidden');
};

window.closeWifiModal = function() {
  const modal = document.getElementById('modal-wifi');
  if (modal) modal.classList.add('hidden');
};

window.confirmWifiConnect = function() {
  const ipInput = document.getElementById('input-esp-ip');
  const ip = ipInput ? ipInput.value.trim() : '192.168.4.1';
  window.closeWifiModal();
  connectWebSocket(ip);
};

function connectWebSocket(ip) {
  try {
    if (typeof window !== "undefined" && window.location.protocol === "https:" && !ip.startsWith("wss://")) {
      if (typeof logTerminal === 'function') {
        logTerminal(`[WS ADVISORY] Connecting from secure HTTPS to local ws://${ip}/ws. Modern browsers restrict mixed-content WebSockets unless insecure content is allowed in browser site settings. Recommended for field: connect via USB Web Serial.`);
      }
    }
    if (typeof logTerminal === 'function') {
      logTerminal(`[WS] Connecting to ws://${ip}/ws ...`);
    }
    const ws = new WebSocket(`ws://${ip}/ws`);
    ws.onopen = () => {
      appState.webSocket = ws;
      if (appState.simulationMode && typeof toggleSimulationMode === 'function') {
        toggleSimulationMode();
      }
      setConnectionState(true, 'websocket');
      updateSerialButtonState("connected");
      if (typeof logTerminal === 'function') {
        logTerminal(`[WS] Connected to Raspberry Pi 4 Gateway WebSocket at ${ip}!`);
      }
      if (typeof showToast === 'function') {
        showToast(`Connected to Raspberry Pi 4 Gateway at ${ip}`, "success");
      }
    };
    ws.onmessage = (event) => handleIncomingTelemetry(event.data.trim());
    ws.onclose = () => {
      if (typeof logTerminal === 'function') {
        logTerminal("[WS] WebSocket closed.");
      }
      setConnectionState(false, 'simulation');
      updateSerialButtonState("disconnected");
    };
    ws.onerror = (err) => {
      if (typeof logTerminal === 'function') {
        logTerminal(`[WS ERROR] Could not connect to ${ip}.`);
      }
    };
  } catch (e) {
    if (typeof logTerminal === 'function') {
      logTerminal(`[WS ERROR] ${e.message}`);
    }
  }
}

// ============================================================================
// 3. UI STATE & HARDWARE STATUS SYNCHRONISATION
// ============================================================================

function updateSerialButtonState(status) {
  const buttons = [
    document.getElementById('btn-connect-serial'),
    document.getElementById('btn-serial-connect')
  ].filter(Boolean);

  const hubStatus = document.getElementById('hub-conn-status');
  const alertBanner = document.getElementById('hardware-offline-alert');

  buttons.forEach(btn => {
    if (status === "requesting") {
      btn.className = "px-3.5 py-1.5 rounded-xl text-xs font-bold bg-amber-500 text-black animate-pulse flex items-center gap-1.5 shadow-md";
      btn.innerHTML = `<span>⏳</span><span>Selecting Port...</span>`;
    } else if (status === "connected") {
      btn.className = "px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-400 text-black flex items-center gap-1.5 shadow-md shadow-emerald-500/30";
      btn.innerHTML = `<span>✓</span><span>Arduino Connected (USB)</span>`;
      if (hubStatus) {
        hubStatus.textContent = "CONNECTED (USB SERIAL)";
        hubStatus.className = "font-mono text-emerald-400 font-bold";
      }
      if (alertBanner) alertBanner.classList.add('hidden');
    } else {
      btn.className = "px-3.5 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-500 to-teal-500 text-black hover:from-emerald-400 hover:to-teal-400 transition-all shadow-md shadow-emerald-500/20 active:scale-95 flex items-center gap-1.5";
      btn.innerHTML = `<span>⚡</span><span id="btn-connect-serial-text">Connect Arduino (USB)</span>`;
      if (hubStatus) {
        hubStatus.textContent = (typeof appState !== 'undefined' && appState.simulationMode) ? "SIMULATION MODE" : "HARDWARE OFFLINE";
        hubStatus.className = (typeof appState !== 'undefined' && appState.simulationMode) ? "font-mono text-purple-400 font-bold" : "font-mono text-rose-400 font-bold";
      }
      if (alertBanner && typeof appState !== 'undefined' && !appState.simulationMode) {
        alertBanner.classList.remove('hidden');
      }
    }
  });
}

function setConnectionState(connected, type) {
  if (typeof appState !== 'undefined') {
    appState.connected = connected;
    appState.connType = type;
  }
  const hubStatus = document.getElementById('hub-conn-status');
  if (connected) {
    updateSerialButtonState("connected");
  } else {
    updateSerialButtonState("disconnected");
  }
}

// ============================================================================
// 4. TELEMETRY PACKET PARSING & ACTUATOR COMMANDS
// ============================================================================

function handleIncomingTelemetry(line) {
  if (!line) return;
  if (typeof logTerminal === 'function') {
    logTerminal(line);
  }

  // Protocol Packet: DATA,moisture,temp,ph,n,p,k,tankLow,flowMl,rain
  if (line.startsWith("DATA,")) {
    const parts = line.split(',');
    if (parts.length >= 8 && typeof appState !== 'undefined') {
      appState.telemetry.moisture = parseFloat(parts[1]) || appState.telemetry.moisture;
      appState.telemetry.temp     = parseFloat(parts[2]) || appState.telemetry.temp;
      appState.telemetry.ph       = parseFloat(parts[3]) || appState.telemetry.ph;
      appState.telemetry.n        = parseInt(parts[4])   || appState.telemetry.n;
      appState.telemetry.p        = parseInt(parts[5])   || appState.telemetry.p;
      appState.telemetry.k        = parseInt(parts[6])   || appState.telemetry.k;
      appState.telemetry.tankLow  = (parts[7] === '1');
      if (parts[8]) appState.telemetry.flowMl = parseFloat(parts[8]) || appState.telemetry.flowMl;
      if (parts[9]) {
        const rainVal = parseInt(parts[9]) || 0;
        appState.telemetry.rain = rainVal;
        updateRainSensorUI(rainVal);
      }

      if (typeof updateDashboardUI === 'function') updateDashboardUI();
      if (typeof evaluateAgronomicDecision === 'function') evaluateAgronomicDecision();
    }
  }
}

function updateRainSensorUI(rain) {
  if (typeof appState !== 'undefined') {
    appState.telemetry.rain = rain;
  }
  const badge = document.getElementById('badge-rain-intensity');
  const icon = document.getElementById('icon-rain-anim');
  const statusTxt = document.getElementById('txt-rain-status');
  const intensityTxt = document.getElementById('txt-rain-intensity');
  const subTxt = document.getElementById('txt-rain-sub');
  const card = document.getElementById('card-rain-sensor');
  const rainAlertBadge = document.getElementById('rain-alert-badge');

  if (!badge || !icon || !statusTxt) return;

  if (rain <= 0) {
    badge.textContent = "DRY";
    badge.className = "text-xs font-mono font-bold text-slate-400";
    icon.textContent = "☀️";
    icon.className = "text-2xl";
    statusTxt.textContent = "No Rain";
    if (intensityTxt) intensityTxt.textContent = "0% Precipitation";
    if (subTxt) {
      subTxt.textContent = "Irrigation Permitted";
      subTxt.className = "text-xs text-emerald-400 font-semibold";
    }
    if (card) card.className = "glass-card glass-card-hover rounded-2xl p-4 flex flex-col justify-between";
    if (rainAlertBadge) rainAlertBadge.classList.add('hidden');
  } else if (rain <= 30) {
    badge.textContent = "DRIZZLE";
    badge.className = "text-xs font-mono font-bold text-cyan-400";
    icon.textContent = "🌦️";
    icon.className = "text-2xl";
    statusTxt.textContent = "Light Drizzle";
    if (intensityTxt) intensityTxt.textContent = `${rain}% Precipitation`;
    if (subTxt) {
      subTxt.textContent = "Rain Interlock Active";
      subTxt.className = "text-xs text-cyan-400 font-semibold";
    }
    if (card) card.className = "glass-card rounded-2xl p-4 flex flex-col justify-between border border-cyan-500/50 glow-blue";
    if (rainAlertBadge) rainAlertBadge.classList.remove('hidden');
  } else if (rain <= 70) {
    badge.textContent = "RAIN";
    badge.className = "text-xs font-mono font-bold text-blue-400";
    icon.textContent = "🌧️";
    icon.className = "text-2xl rain-drop";
    statusTxt.textContent = "Moderate Rain";
    if (intensityTxt) intensityTxt.textContent = `${rain}% Precipitation`;
    if (subTxt) {
      subTxt.textContent = "Watering Suspended";
      subTxt.className = "text-xs text-blue-400 font-semibold";
    }
    if (card) card.className = "glass-card rounded-2xl p-4 flex flex-col justify-between border border-blue-500/60 bg-blue-950/25 glow-blue";
    if (rainAlertBadge) rainAlertBadge.classList.remove('hidden');
  } else {
    badge.textContent = "STORM";
    badge.className = "text-xs font-mono font-bold text-indigo-400";
    icon.textContent = "⛈️";
    icon.className = "text-2xl rain-drop";
    statusTxt.textContent = "Heavy Downpour";
    if (intensityTxt) intensityTxt.textContent = `${rain}% Precipitation`;
    if (subTxt) {
      subTxt.textContent = "Natural Irrigation Active";
      subTxt.className = "text-xs text-indigo-400 font-bold";
    }
    if (card) card.className = "glass-card rounded-2xl p-4 flex flex-col justify-between border border-indigo-500/80 bg-indigo-950/35 glow-blue";
    if (rainAlertBadge) rainAlertBadge.classList.remove('hidden');
  }
}

// Send command to serial writer
window.sendSerialCommand = async function(cmd) {
  const inputEl = document.getElementById('input-serial-cmd');
  const commandToSend = cmd || (inputEl ? inputEl.value.trim() : "");
  if (!commandToSend) return;

  if (typeof appState !== 'undefined' && appState.connected && appState.serialWriter) {
    try {
      const data = new TextEncoder().encode(commandToSend + "\n");
      await appState.serialWriter.write(data);
      if (typeof logTerminal === 'function') {
        logTerminal(`[TX -> SERIAL] ${commandToSend}`);
      }
    } catch (e) {
      if (typeof logTerminal === 'function') {
        logTerminal(`[TX ERROR] ${e.message}`);
      }
    }
  } else {
    if (typeof logTerminal === 'function') {
      logTerminal(`[SIMULATED TX] ${commandToSend} (Hardware disconnected)`);
    }
  }

  if (inputEl) inputEl.value = "";
};

// ============================================================================
// 5. DOM INITIALIZATION & EVENT LISTENER BINDINGS
// ============================================================================

function initESP32Hardware() {
  // Bind listeners to any button with id btn-connect-serial or btn-serial-connect
  const serialBtns = [
    document.getElementById('btn-connect-serial'),
    document.getElementById('btn-serial-connect')
  ].filter(Boolean);

  serialBtns.forEach(btn => {
    btn.onclick = window.connectSerial;
  });

  const wifiBtns = [
    document.getElementById('btn-connect-wifi'),
    document.getElementById('btn-ws-connect')
  ].filter(Boolean);

  wifiBtns.forEach(btn => {
    btn.onclick = window.openWifiModal;
  });

  const btnClose = document.getElementById('btn-close-modal');
  if (btnClose) btnClose.onclick = window.closeWifiModal;

  const btnCancel = document.getElementById('btn-cancel-wifi');
  if (btnCancel) btnCancel.onclick = window.closeWifiModal;

  const btnConfirm = document.getElementById('btn-confirm-wifi');
  if (btnConfirm) btnConfirm.onclick = window.confirmWifiConnect;

  console.log("⚡ [HARDWARE] Raspberry Pi 4 & Arduino Web Serial listeners successfully bound.");
}

// Attach immediately or on DOMContentLoaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initESP32Hardware);
} else {
  initESP32Hardware();
}

window.initESP32Hardware = initESP32Hardware;
window.handleIncomingTelemetry = handleIncomingTelemetry;
window.updateRainSensorUI = updateRainSensorUI;
